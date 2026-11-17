#!/usr/bin/env node
/* Validates one topic (page + data file) or all of them.
   Usage: node tools/validate.js [topicId ...]        (run from the site folder or anywhere) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SITE = path.resolve(__dirname, '..');
const sandbox = { window: {} }; vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(SITE, 'assets/manifest.js'), 'utf8'), sandbox);
const M = sandbox.window.VNP_MANIFEST;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : M.topics.map(t => t.id);
const TYPES = ['mc', 'multi', 'tf', 'num', 'fill', 'order', 'match', 'open'];
let failed = 0;

for (const id of ids) {
  const errs = [], warns = []; var pageStats = {}, dataStats = {};
  const E = m => errs.push(m), W = m => warns.push(m);
  const topic = M.topics.find(t => t.id === id);
  if (!topic) { console.log(`✗ ${id}: not in manifest`); failed++; continue; }
  const htmlPath = path.join(SITE, topic.href), dataPath = path.join(SITE, 'assets/data', id + '.js');
  let html = '', data = null;
  if (!fs.existsSync(htmlPath)) E('missing page ' + topic.href); else html = fs.readFileSync(htmlPath, 'utf8');
  if (!fs.existsSync(dataPath)) E('missing data file assets/data/' + id + '.js');
  else {
    try { const sb = { window: {} }; sb.window.VNP_DATA = {}; vm.createContext(sb); vm.runInContext(fs.readFileSync(dataPath, 'utf8'), sb, { filename: dataPath }); data = sb.window.VNP_DATA[id]; if (!data) E('data file does not define window.VNP_DATA.' + id); }
    catch (e) { E('data file does not run: ' + e.message); }
  }

  // ---------- page checks
  const sectionIds = [];
  if (html) {
    if (!new RegExp(`<body[^>]*data-page="${id}"`).test(html)) E(`<body> must carry data-page="${id}"`);
    if (!/assets\/manifest\.js/.test(html) || !/assets\/app\.js/.test(html)) E('page must include ../assets/manifest.js and ../assets/app.js');
    if (!/assets\/style\.css/.test(html)) E('page must link ../assets/style.css');
    if (!/<main class="page">/.test(html)) E('page needs <main class="page">');
    if (!/class="page-head"/.test(html)) E('page needs a <header class="page-head">');
    const re = /<section\s+id="([^"]+)"/g; let m;
    while ((m = re.exec(html))) sectionIds.push(m[1]);
    if (new Set(sectionIds).size !== sectionIds.length) E('duplicate section ids');
    if (sectionIds.length < 3) W('fewer than 3 sections');
    const allIds = [...html.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]);
    const dup = allIds.filter((x, i) => allIds.indexOf(x) !== i);
    if (dup.length) E('duplicate id attributes: ' + [...new Set(dup)].join(', '));
    // inline scripts must compile
    const sre = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g; let k = 0;
    while ((m = sre.exec(html))) { k++; try { new vm.Script(m[1], { filename: `${id} inline script #${k}` }); } catch (e) { E(`inline script #${k} has a syntax error: ${e.message}`); } }
    // math delimiters: single-dollar math is not rendered
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code[\s\S]*?<\/code>/g, '');
    if (/(^|[^\\$])\$[^$\s][^$\n]{0,80}\\[a-zA-Z]+[^$\n]{0,80}\$(?!\$)/.test(text)) W('looks like $…$ math; use \\( … \\) instead');
    const open = (text.match(/\\\(/g) || []).length, close = (text.match(/\\\)/g) || []).length;
    if (open !== close) E(`unbalanced \\( \\) math delimiters (${open} vs ${close})`);
    const o2 = (text.match(/\\\[/g) || []).length, c2 = (text.match(/\\\]/g) || []).length;
    if (o2 !== c2) E(`unbalanced \\[ \\] math delimiters (${o2} vs ${c2})`);
    // raw < inside pre.code
    for (const pm of html.matchAll(/<pre class="code"[^>]*>([\s\S]*?)<\/pre>/g)) {
      const inner = pm[1].replace(/<\/?(code|mark)[^>]*>/g, '');
      if (/<[a-zA-Z!/]/.test(inner)) { E('unescaped "<" inside a <pre class="code"> block: ' + inner.slice(0, 60).replace(/\n/g, ' ')); break; }
    }
    const quizSecs = [...html.matchAll(/class="quiz"[^>]*data-section="([^"]+)"/g)].map(x => x[1]);
    quizSecs.forEach(s => { if (!sectionIds.includes(s)) E(`quiz block references unknown section "${s}"`); });
    sectionIds.forEach(s => { if (!quizSecs.includes(s)) W(`section "${s}" has no <div class="quiz" data-section="${s}">`); });
    const widgets = (html.match(/class="widget"/g) || []).length;
    if (!widgets) W('page has no interactive widget');
    for (const lm of html.matchAll(/(?:href|src)="(\.\.\/[^"#]+)"/g)) { const f = path.resolve(path.dirname(htmlPath), decodeURI(lm[1])); if (!fs.existsSync(f)) E('broken relative link: ' + lm[1]); }
    pageStats = { sections: sectionIds.length, widgets, kb: Math.round(html.length / 1024) };
  }

  // ---------- data checks
  if (data) {
    const secs = data.sections || [];
    if (!secs.length) E('data.sections is empty');
    const dataSecIds = secs.map(s => s.id);
    secs.forEach(s => { if (!s.id || !s.title) E('every section needs id and title'); });
    if (html) {
      sectionIds.forEach(s => { if (!dataSecIds.includes(s)) E(`section "${s}" is in the page but not in data.sections`); });
      dataSecIds.forEach(s => { if (!sectionIds.includes(s)) E(`section "${s}" is in data.sections but not in the page`); });
      if (JSON.stringify(sectionIds) !== JSON.stringify(dataSecIds)) W('data.sections order differs from the page order');
    }
    const qs = data.questions || []; const seen = new Set(); const perSec = {}; const perType = {};
    qs.forEach((q, i) => {
      const at = `question ${q.id || '#' + (i + 1)}`;
      if (!q.id) E(at + ': missing id'); else { if (seen.has(q.id)) E(at + ': duplicate id'); seen.add(q.id); if (!q.id.startsWith(id + '-')) E(at + `: id must start with "${id}-"`); }
      if (!TYPES.includes(q.type)) return E(at + ': unknown type ' + q.type);
      perType[q.type] = (perType[q.type] || 0) + 1;
      if (!q.q || typeof q.q !== 'string') E(at + ': missing q text');
      if (!q.section || !dataSecIds.includes(q.section)) E(at + `: section "${q.section}" is not in data.sections`); else perSec[q.section] = (perSec[q.section] || 0) + 1;
      if (![1, 2, 3].includes(q.difficulty)) E(at + ': difficulty must be 1, 2 or 3');
      if (q.type !== 'open' && !q.explain) E(at + ': missing explain');
      if (q.type === 'mc') { if (!Array.isArray(q.options) || q.options.length < 3) E(at + ': mc needs ≥3 options'); else if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) E(at + ': mc answer must be an option index'); }
      if (q.type === 'multi') { if (!Array.isArray(q.options) || q.options.length < 3) E(at + ': multi needs ≥3 options'); else if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some(a => !(Number.isInteger(a) && a >= 0 && a < q.options.length))) E(at + ': multi answer must be an array of option indexes'); }
      if (q.type === 'tf' && typeof q.answer !== 'boolean') E(at + ': tf answer must be true or false');
      if (q.type === 'num' && typeof q.answer !== 'number') E(at + ': num answer must be a number');
      if (q.type === 'fill') { const b = q.blanks || (q.answers ? [q.answers] : null); if (!b || !b.every(a => Array.isArray(a) && a.length && a.every(x => typeof x === 'string'))) E(at + ': fill needs answers:[..] or blanks:[[..],[..]]'); }
      if (q.type === 'order' && !(Array.isArray(q.items) && q.items.length >= 3)) E(at + ': order needs ≥3 items');
      if (q.type === 'match') { if (!(Array.isArray(q.pairs) && q.pairs.length >= 3 && q.pairs.every(p => Array.isArray(p) && p.length === 2))) E(at + ': match needs ≥3 [left,right] pairs'); else if (q.pairs.some(p => /[<\\]/.test(p[1]))) E(at + ': match right-hand sides must be plain text (no HTML, no math)'); }
      if (q.type === 'open' && !q.model) E(at + ': open needs a model answer');
      const blob = JSON.stringify(q);
      if (/\x08|\x0c|\t(?=[a-z])/.test([q.q, q.explain, q.model, ...(q.options || [])].join(' '))) E(at + ': contains a control character — a backslash was eaten (use String.raw`…`)');
      const strs = [q.q, q.explain, q.model, ...(q.options || []), ...(q.items || [])].filter(Boolean).join(' ');
      if ((strs.match(/\\\(/g) || []).length !== (strs.match(/\\\)/g) || []).length) E(at + ': unbalanced \\( \\) math');
      if (/(^|\s)\$[A-Za-z\\][^$]{0,40}\$/.test(strs.replace(/<code>[\s\S]*?<\/code>/g, ''))) W(at + ': looks like $…$ math; use \\( … \\)');
      void blob;
    });
    dataSecIds.forEach(s => { if (!perSec[s]) W(`section "${s}" has no questions`); else if (perSec[s] < 3) W(`section "${s}" has only ${perSec[s]} question(s)`); });
    const fc = data.flashcards || []; fc.forEach((c, i) => { if (!c.front || !c.back) E(`flashcard #${i + 1}: needs front and back`); if (c.section && !dataSecIds.includes(c.section)) E(`flashcard #${i + 1}: unknown section ${c.section}`); });
    const gl = data.glossary || []; gl.forEach((g, i) => { if (!g.term || !g.def) E(`glossary #${i + 1}: needs term and def`); if (g.section && !dataSecIds.includes(g.section)) E(`glossary "${g.term}": unknown section ${g.section}`); });
    const ch = data.cheats || []; ch.forEach((c, i) => { if (!c.title || !c.html) E(`cheat #${i + 1}: needs title and html`); });
    if (qs.length < 30) W(`only ${qs.length} questions (target ≥ 40)`);
    if (fc.length < 20) W(`only ${fc.length} flashcards (target ≥ 25)`);
    if (gl.length < 15) W(`only ${gl.length} glossary terms`);
    if (ch.length < 5) W(`only ${ch.length} cheat blocks`);
    if (Object.keys(perType).length < 5) W('question types used: ' + Object.keys(perType).join(', ') + ' — use more variety');
    dataStats = { questions: qs.length, types: perType, flashcards: fc.length, glossary: gl.length, cheats: ch.length };
  }

  console.log(`${errs.length ? '✗' : '✓'} ${id}  ${JSON.stringify(Object.assign({}, pageStats, dataStats))}`);
  errs.forEach(e => console.log('   ERROR  ' + e));
  warns.forEach(w => console.log('   warn   ' + w));
  if (errs.length) failed++;
}
process.exit(failed ? 1 : 0);
