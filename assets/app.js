/* I2DS exam-prep site — core runtime.
   Builds the page chrome, loads the topic data files, and provides the quiz engine,
   code highlighting, math typesetting and the widget helpers (VNP.plot, VNP.stats, VNP.widget). */
(function () {
  'use strict';

  const script = document.currentScript;
  const ROOT = script.src.replace(/assets\/app\.js(\?.*)?$/, '');
  const M = window.VNP_MANIFEST;
  const VNP = window.VNP = window.VNP || {};
  VNP.root = ROOT;
  VNP.manifest = M;
  VNP.data = window.VNP_DATA = window.VNP_DATA || {};
  VNP.pages = VNP.pages || {};

  /* GTA VI theme layer: fonts, theme stylesheet and the decoration / radio script (assets/gta6.*). */
  (function loadTheme() {
    const head = document.head;
    const add = (tag, attrs) => { const el = document.createElement(tag); Object.assign(el, attrs); head.append(el); return el; };
    add('link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' });
    add('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Inter:wght@400;600;700&display=swap' });
    add('link', { rel: 'stylesheet', href: ROOT + 'assets/gta6.css' });
    add('script', { src: ROOT + 'assets/gta6.js', defer: true });
  })();

  document.body.classList.add('booting');

  /* ------------------------------------------------------------------ helpers */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function shuffle(a, rnd) {
    a = a.slice(); rnd = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const fmt = (x, d) => {
    if (typeof x !== 'number' || !isFinite(x)) return String(x);
    if (d == null) d = Math.abs(x) >= 100 ? 1 : Math.abs(x) >= 10 ? 2 : 3;
    let t = x.toFixed(d);
    if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, '');
    return t === '-0' ? '0' : t;
  };
  VNP.h = h; VNP.$ = $; VNP.$$ = $$; VNP.esc = esc; VNP.shuffle = shuffle; VNP.fmt = fmt;

  const topicById = id => M.topics.find(t => t.id === id);
  const topicTag = t => t.kind === 'lab' ? 'Lab' + t.n : M.kinds[t.kind].short + t.n + (t.part ? '·' + t.part : '');
  const topicLabel = t => M.kinds[t.kind].label + ' ' + t.n + (t.part ? ' · part ' + t.part : '');
  VNP.topic = topicById; VNP.topicTag = topicTag; VNP.topicLabel = topicLabel;
  VNP.url = p => ROOT + encodeURI(p);

  /* ------------------------------------------------------------------ state */
  const KEY = 'vnp.v1';
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { state = {}; }
  state = Object.assign({ sections: {}, q: {}, cards: {}, exams: [], last: null, theme: null }, state);
  VNP.state = state;
  VNP.save = function () { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } };
  VNP.record = function (id, correct) {
    const r = state.q[id] || (state.q[id] = { c: 0, w: 0 });
    if (correct) r.c++; else r.w++;
    r.last = correct ? 1 : 0; r.t = Date.now();
    VNP.save();
  };
  VNP.sectionKey = (topic, sec) => topic + '#' + sec;
  VNP.topicProgress = function (id) {
    const d = VNP.data[id]; const secs = (d && d.sections) || [];
    const done = secs.filter(s => state.sections[VNP.sectionKey(id, s.id)]).length;
    const qs = (d && d.questions) || [];
    let seen = 0, right = 0, attempts = 0, correct = 0;
    qs.forEach(q => { const r = state.q[q.id]; if (r) { seen++; if (r.last) right++; attempts += r.c + r.w; correct += r.c; } });
    return { sections: secs.length, done, pct: secs.length ? Math.round(100 * done / secs.length) : 0,
      questions: qs.length, seen, right, attempts, correct, acc: attempts ? correct / attempts : null };
  };

  /* ------------------------------------------------------------------ theme */
  function applyTheme(t) {
    const dark = t ? t === 'dark' : window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }
  applyTheme(state.theme);

  /* ------------------------------------------------------------------ data loading */
  function loadScript(src) {
    return new Promise(res => {
      const s = document.createElement('script');
      s.src = src; s.onload = () => res(true); s.onerror = () => res(false);
      document.head.append(s);
    });
  }
  function loadAllData() {
    return Promise.all(M.topics.map(t => VNP.data[t.id] ? true : loadScript(ROOT + 'assets/data/' + t.id + '.js'))).then(() => {
      M.topics.forEach(t => {
        const d = VNP.data[t.id]; if (!d) return;
        (d.questions || []).forEach((q, i) => { q._topic = t.id; if (!q.id) q.id = t.id + '-q' + (i + 1); });
        (d.flashcards || []).forEach((c, i) => { c._topic = t.id; if (!c.id) c.id = t.id + '-f' + (i + 1); });
        (d.glossary || []).forEach(g => { g._topic = t.id; });
        (d.cheats || []).forEach(c => { c._topic = t.id; });
      });
    });
  }
  VNP.allQuestions = () => M.topics.flatMap(t => (VNP.data[t.id] && VNP.data[t.id].questions) || []);
  VNP.allCards = () => M.topics.flatMap(t => (VNP.data[t.id] && VNP.data[t.id].flashcards) || []);
  VNP.sectionTitle = (tid, sid) => {
    const d = VNP.data[tid]; const s = d && (d.sections || []).find(x => x.id === sid);
    return s ? s.title : '';
  };

  /* ------------------------------------------------------------------ math (KaTeX) */
  let katexReady = null; const mathQueue = [];
  function loadKatex() {
    if (katexReady) return katexReady;
    const local = ROOT + 'assets/vendor/katex/';
    const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/';
    const tryBase = base => new Promise(res => {
      const css = h('link', { rel: 'stylesheet', href: base + 'katex.min.css' });
      document.head.append(css);
      loadScript(base + 'katex.min.js').then(ok => {
        if (!ok || !window.katex) { css.remove(); return res(false); }
        loadScript(base + 'contrib/auto-render.min.js').then(ok2 => res(ok2 && !!window.renderMathInElement));
      });
    });
    katexReady = tryBase(local).then(ok => ok || tryBase(cdn)).then(ok => {
      if (ok) mathQueue.splice(0).forEach(typesetNow);
      else document.documentElement.classList.add('no-katex');
      return ok;
    });
    return katexReady;
  }
  function typesetNow(el) {
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '\\[', right: '\\]', display: true }, { left: '$$', right: '$$', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false, strict: false
      });
    } catch (e) { console.warn('math', e); }
  }
  VNP.typeset = function (el) {
    el = el || document.body;
    if (window.renderMathInElement) typesetNow(el); else { mathQueue.push(el); loadKatex(); }
  };

  /* ------------------------------------------------------------------ code highlighting */
  const PY = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|\b[rfbuRFBU]{0,2}"(?:\\.|[^"\\\n])*"|\b[rfbuRFBU]{0,2}'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(_{3,})|\b(\d+(?:_\d+)*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b|\b(def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|with|lambda|None|True|False|try|except|finally|raise|pass|break|continue|is|yield|assert|del|global|nonlocal|async|await)\b|\b([A-Za-z_]\w*)(?=\s*\()/g;
  function highlightPy(src) {
    let out = '', last = 0, m; PY.lastIndex = 0;
    while ((m = PY.exec(src))) {
      out += esc(src.slice(last, m.index));
      const cls = m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'blank' : m[4] ? 'num' : m[5] ? 'kw' : 'fn';
      out += '<span class="tk-' + cls + '">' + esc(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    return out + esc(src.slice(last));
  }
  function enhanceCode(root) {
    $$('pre.code', root).forEach(pre => {
      if (pre.dataset.done) return; pre.dataset.done = '1';
      let code = pre.querySelector('code');
      if (!code) { code = h('code'); code.innerHTML = pre.innerHTML; pre.innerHTML = ''; pre.append(code); }
      const lang = pre.dataset.lang || 'python';
      const raw = code.textContent.replace(/^\n+|\s+$/g, '');
      if (!code.children.length) {
        if (lang === 'python') code.innerHTML = highlightPy(raw); else code.textContent = raw;
      }
      if (pre.closest('.codebox')) return;
      const box = h('div', { class: 'codebox' });
      const btn = h('button', { class: 'copy', type: 'button', text: 'Copy', onclick: () => {
        const done = () => { btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = 'Copy'), 1200); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(raw).then(done, done);
        else { const ta = h('textarea', { text: raw }); document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
      } });
      box.append(h('div', { class: 'code-head' }, h('span', { class: 't', text: pre.dataset.title || lang }), btn));
      pre.replaceWith(box); box.append(pre);
      const nxt = box.nextElementSibling;
      if (nxt && nxt.matches('pre.output')) box.append(nxt);
    });
  }
  VNP.highlight = highlightPy;

  /* ------------------------------------------------------------------ generic enhancers */
  function enhanceStatic(root) {
    $$('table.tbl', root).forEach(t => { if (!t.parentElement.classList.contains('table-wrap')) { const w = h('div', { class: 'table-wrap' }); t.replaceWith(w); w.append(t); } });
    $$('details.reveal', root).forEach(d => {
      if ($(':scope > .reveal-body', d)) return;
      const body = h('div', { class: 'reveal-body' });
      Array.from(d.childNodes).forEach(n => { if (!(n.nodeType === 1 && n.tagName === 'SUMMARY')) body.append(n); });
      d.append(body);
    });
    $$('.tabs', root).forEach(tabs => {
      if ($(':scope > .tab-bar', tabs)) return;
      const panes = $$(':scope > .tab', tabs); const bar = h('div', { class: 'tab-bar', role: 'tablist' });
      panes.forEach((p, i) => {
        const b = h('button', { type: 'button', role: 'tab', 'aria-selected': i === 0 ? 'true' : 'false', text: p.dataset.tab || 'Tab ' + (i + 1), onclick: () => {
          panes.forEach(x => x.classList.toggle('active', x === p));
          $$('button', bar).forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
          window.dispatchEvent(new Event('resize'));
        } });
        bar.append(b); p.classList.toggle('active', i === 0);
      });
      tabs.prepend(bar);
    });
    enhanceCode(root);
  }
  VNP.enhance = function (root) { enhanceStatic(root); VNP.typeset(root); };

  /* ------------------------------------------------------------------ quiz engine */
  const TYPE_LABEL = { mc: 'Single choice', multi: 'Multiple choice', tf: 'True / false', num: 'Numeric', fill: 'Fill in', order: 'Ordering', match: 'Matching', open: 'Open question' };
  const normText = (s, q) => {
    s = String(s).trim().replace(/\s+/g, '').replace(/'/g, '"').replace(/\(\)$/, '').replace(/[.;]$/, '');
    return q && q.caseSensitive ? s : s.toLowerCase();
  };
  let uid = 0;

  function codeBox(code, lang) {
    const pre = h('pre', { class: 'code', 'data-lang': lang || 'python' }, h('code', { text: code }));
    const wrap = h('div', null, pre); enhanceCode(wrap); return wrap.firstElementChild;
  }

  const builders = {
    mc(q, body) {
      const name = 'q' + (++uid);
      const idx = q.options.map((_, i) => i); const order = q.keepOrder ? idx : shuffle(idx);
      const list = h('div', { class: 'opts' });
      const labels = {};
      order.forEach(i => {
        const inp = h('input', { type: 'radio', name, value: i });
        const lab = h('label', { class: 'opt' }, inp, h('span', { html: q.options[i] }));
        inp.addEventListener('change', () => { $$('.opt', list).forEach(o => o.classList.toggle('sel', o === lab)); });
        labels[i] = lab; list.append(lab);
      });
      body.append(list);
      const sel = () => { const c = $('input:checked', list); return c ? +c.value : null; };
      return {
        answered: () => sel() !== null,
        correct: () => sel() === q.answer,
        mark() { const s = sel(); labels[q.answer].classList.add('is-correct'); if (s !== null && s !== q.answer) labels[s].classList.add('is-wrong'); },
        lock() { $$('input', list).forEach(i => (i.disabled = true)); },
        solution: () => null
      };
    },
    multi(q, body) {
      const idx = q.options.map((_, i) => i); const order = q.keepOrder ? idx : shuffle(idx);
      const list = h('div', { class: 'opts' }); const labels = {};
      order.forEach(i => {
        const inp = h('input', { type: 'checkbox', value: i });
        const lab = h('label', { class: 'opt' }, inp, h('span', { html: q.options[i] }));
        inp.addEventListener('change', () => lab.classList.toggle('sel', inp.checked));
        labels[i] = lab; list.append(lab);
      });
      body.append(h('p', { class: 'small muted', text: 'Select all that apply.' }), list);
      const sel = () => $$('input:checked', list).map(c => +c.value).sort((a, b) => a - b);
      const ans = q.answer.slice().sort((a, b) => a - b);
      return {
        answered: () => sel().length > 0,
        correct: () => JSON.stringify(sel()) === JSON.stringify(ans),
        mark() { const s = sel(); idx.forEach(i => { if (ans.includes(i)) labels[i].classList.add('is-correct'); else if (s.includes(i)) labels[i].classList.add('is-wrong'); }); },
        lock() { $$('input', list).forEach(i => (i.disabled = true)); },
        solution: () => null
      };
    },
    tf(q, body) {
      const name = 'q' + (++uid); const list = h('div', { class: 'tf' }); const labels = {};
      [true, false].forEach(v => {
        const inp = h('input', { type: 'radio', name, value: v ? '1' : '0' });
        const lab = h('label', { class: 'opt' }, inp, h('span', { text: v ? 'True' : 'False' }));
        inp.addEventListener('change', () => { $$('.opt', list).forEach(o => o.classList.toggle('sel', o === lab)); });
        labels[v] = lab; list.append(lab);
      });
      body.append(list);
      const sel = () => { const c = $('input:checked', list); return c ? c.value === '1' : null; };
      return {
        answered: () => sel() !== null,
        correct: () => sel() === !!q.answer,
        mark() { const s = sel(); labels[!!q.answer].classList.add('is-correct'); if (s !== null && s !== !!q.answer) labels[s].classList.add('is-wrong'); },
        lock() { $$('input', list).forEach(i => (i.disabled = true)); },
        solution: () => null
      };
    },
    num(q, body) {
      const inp = h('input', { class: 'ans', type: 'text', inputmode: 'decimal', placeholder: 'Your answer' + (q.unit ? ' (' + q.unit + ')' : ''), autocomplete: 'off' });
      body.append(inp);
      const tol = q.tol != null ? q.tol : Math.max(Math.abs(q.answer) * 0.01, 1e-9);
      const val = () => { const s = inp.value.trim().replace(',', '.').replace(/[^0-9eE+.\-]/g, ''); return s === '' ? NaN : parseFloat(s); };
      return {
        answered: () => inp.value.trim() !== '',
        correct: () => Math.abs(val() - q.answer) <= tol + 1e-12,
        mark() { inp.classList.add(this.correct() ? 'is-correct' : 'is-wrong'); },
        lock() { inp.disabled = true; },
        solution: () => 'Answer: <b>' + q.answer + (q.unit ? ' ' + esc(q.unit) : '') + '</b>' + (q.tol ? ' (±' + q.tol + ')' : '')
      };
    },
    fill(q, body) {
      const blanks = q.blanks || [q.answers]; const inputs = [];
      blanks.forEach((alts, i) => {
        const inp = h('input', { class: 'ans', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: blanks.length > 1 ? 'Blank ' + (i + 1) : 'Your answer' });
        inputs.push(inp);
        body.append(blanks.length > 1 ? h('div', { class: 'blank-row' }, h('span', { class: 'lab', text: '(' + (i + 1) + ')' }), inp) : inp);
      });
      const ok = i => blanks[i].some(a => normText(a, q) === normText(inputs[i].value, q));
      return {
        answered: () => inputs.some(i => i.value.trim() !== ''),
        correct: () => inputs.every((_, i) => ok(i)),
        mark() { inputs.forEach((inp, i) => inp.classList.add(ok(i) ? 'is-correct' : 'is-wrong')); },
        lock() { inputs.forEach(i => (i.disabled = true)); },
        solution: () => 'Answer: ' + blanks.map((a, i) => (blanks.length > 1 ? '(' + (i + 1) + ') ' : '') + '<code>' + esc(a[0]) + '</code>').join(' &nbsp; ')
      };
    },
    order(q, body) {
      let cur = q.items.map((_, i) => i);
      if (cur.length > 1) { do { cur = shuffle(cur); } while (cur.every((v, i) => v === i)); }
      const list = h('div', { class: 'order-list' }); let locked = false;
      const draw = () => {
        list.innerHTML = '';
        cur.forEach((it, pos) => {
          const mv = d => () => { if (locked) return; const j = pos + d; if (j < 0 || j >= cur.length) return; [cur[pos], cur[j]] = [cur[j], cur[pos]]; draw(); VNP.typeset(list); };
          list.append(h('div', { class: 'order-item', 'data-i': it },
            h('span', { class: 'idx', text: pos + 1 + '.' }), h('span', { class: 'txt', html: q.items[it] }),
            h('button', { type: 'button', title: 'Move up', text: '▲', onclick: mv(-1) }),
            h('button', { type: 'button', title: 'Move down', text: '▼', onclick: mv(1) })));
        });
      };
      draw(); body.append(h('p', { class: 'small muted', text: 'Put the items in the correct order using the arrows.' }), list);
      return {
        answered: () => true,
        correct: () => cur.every((v, i) => v === i),
        mark() { $$('.order-item', list).forEach((el, pos) => el.classList.add(cur[pos] === pos ? 'is-correct' : 'is-wrong')); },
        lock() { locked = true; $$('button', list).forEach(b => (b.disabled = true)); },
        solution: () => 'Correct order:<ol>' + q.items.map(x => '<li>' + x + '</li>').join('') + '</ol>'
      };
    },
    match(q, body) {
      const rights = shuffle(Array.from(new Set(q.pairs.map(p => p[1]))));
      const rows = shuffle(q.pairs.map((p, i) => i)); const sels = {};
      const wrap = h('div');
      rows.forEach(i => {
        const s = h('select', { class: 'ans' }, h('option', { value: '', text: '— choose —' }), rights.map(r => h('option', { value: r, text: r })));
        sels[i] = s; wrap.append(h('div', { class: 'match-row' }, h('div', { class: 'left', html: q.pairs[i][0] }), s));
      });
      body.append(wrap);
      return {
        answered: () => rows.some(i => sels[i].value !== ''),
        correct: () => rows.every(i => sels[i].value === q.pairs[i][1]),
        mark() { rows.forEach(i => sels[i].classList.add(sels[i].value === q.pairs[i][1] ? 'is-correct' : 'is-wrong')); },
        lock() { rows.forEach(i => (sels[i].disabled = true)); },
        solution: () => '<ul>' + q.pairs.map(p => '<li>' + p[0] + ' → <b>' + esc(p[1]) + '</b></li>').join('') + '</ul>'
      };
    },
    open(q, body) {
      const ta = h('textarea', { class: 'ans', placeholder: 'Write your answer first (optional), then compare with the model answer.' });
      body.append(ta);
      return {
        open: true,
        answered: () => true, correct: () => false, mark() {}, lock() { ta.disabled = true; },
        solution: () => '<div class="sol"><b>Model answer.</b> ' + q.model + '</div>'
      };
    }
  };

  /* Creates one question card. opts: {n, exam, onResult(correct, api)} */
  function makeQuestion(q, opts) {
    opts = opts || {};
    const t = topicById(q._topic);
    const el = h('div', { class: 'q', 'data-id': q.id });
    const meta = h('div', { class: 'q-meta' });
    if (opts.n != null) meta.append(h('span', { class: 'n', text: 'Q' + opts.n }));
    if (t && opts.showTopic !== false) meta.append(h('span', { class: 'chip ' + t.kind, text: topicTag(t) + (q.section ? ' · ' + (VNP.sectionTitle(t.id, q.section) || q.section) : '') }));
    if (q.difficulty) meta.append(h('span', { class: 'diff', title: 'Difficulty ' + q.difficulty + '/3', text: '●'.repeat(q.difficulty) + '○'.repeat(3 - q.difficulty) }));
    meta.append(h('span', { class: 'type', text: TYPE_LABEL[q.type] || q.type }));
    const body = h('div', { class: 'q-body' });
    const fb = h('div', { class: 'q-feedback', hidden: true });
    el.append(meta, h('div', { class: 'q-text', html: q.q }));
    if (q.code) el.append(codeBox(q.code, q.lang));
    el.append(body);
    const b = (builders[q.type] || builders.open)(q, body);
    const api = { el, q, result: null, isOpen: !!b.open, answered: () => b.answered() };

    function finish(correct, record) {
      api.result = correct; b.lock(); if (!b.open) b.mark();
      el.classList.add('done', correct ? 'correct' : 'wrong');
      if (record !== false) VNP.record(q.id, correct);
      if (opts.onResult) opts.onResult(correct, api);
    }
    function showFeedback(correct, unanswered) {
      fb.hidden = false; fb.innerHTML = '';
      if (!b.open) fb.append(h('span', { class: 'verdict', text: unanswered ? 'Not answered' : correct ? 'Correct' : 'Not quite' }));
      const sol = b.solution(); if (sol) fb.append(h('div', { class: 'sol', html: sol }));
      if (q.explain) fb.append(h('div', { html: q.explain }));
      enhanceStatic(fb); VNP.typeset(fb);
    }
    api.grade = function (record) {           // used by exam mode
      if (api.result !== null) return api.result;
      const answered = b.answered(); const correct = !b.open && answered && b.correct();
      finish(correct, record); showFeedback(correct, !answered && !b.open);
      return correct;
    };

    if (!opts.exam) {
      const actions = h('div', { class: 'q-actions' }); el.append(actions);
      if (b.open) {
        const show = h('button', { class: 'btn primary', type: 'button', text: 'Show model answer', onclick: () => {
          show.remove(); b.lock(); showFeedback(false);
          const sg = h('div', { class: 'selfgrade' },
            h('span', { class: 'small muted', text: 'Grade yourself:' }),
            h('button', { class: 'btn small', type: 'button', text: '✓ I had it', onclick: () => { sg.remove(); finish(true); } }),
            h('button', { class: 'btn small', type: 'button', text: '✗ Not yet', onclick: () => { sg.remove(); finish(false); } }));
          fb.append(sg);
        } });
        actions.append(show);
      } else {
        const check = h('button', { class: 'btn primary', type: 'button', text: 'Check', onclick: () => {
          if (!b.answered()) { check.textContent = 'Pick an answer first'; setTimeout(() => (check.textContent = 'Check'), 1200); return; }
          const c = b.correct(); finish(c); showFeedback(c);
          actions.innerHTML = '';
          actions.append(h('button', { class: 'btn ghost small', type: 'button', text: '↻ Try again', onclick: () => {
            const fresh = makeQuestion(q, opts); el.replaceWith(fresh.el); VNP.typeset(fresh.el);
          } }));
        } });
        actions.append(check);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input.ans')) check.click(); });
      }
    }
    el.append(fb);
    enhanceStatic(el);
    return api;
  }
  VNP.makeQuestion = makeQuestion;

  function initInlineQuizzes(topicId) {
    const d = VNP.data[topicId];
    $$('.quiz').forEach(box => {
      if (box.dataset.done) return; box.dataset.done = '1';
      const tid = box.dataset.topic || topicId; const dd = VNP.data[tid] || d;
      let qs = (dd && dd.questions) || [];
      if (box.dataset.ids) { const ids = box.dataset.ids.split(',').map(s => s.trim()); qs = ids.map(id => qs.find(q => q.id === id)).filter(Boolean); }
      else if (box.dataset.section) qs = qs.filter(q => q.section === box.dataset.section);
      if (box.dataset.limit) qs = qs.slice(0, +box.dataset.limit);
      if (!qs.length) { box.remove(); return; }
      let right = 0, done = 0;
      const score = h('span', { class: 'score', text: '0 / ' + qs.length });
      box.append(h('div', { class: 'quiz-head' }, h('h3', { text: box.dataset.title || 'Check yourself' }), score));
      qs.forEach((q, i) => {
        const api = makeQuestion(q, { n: i + 1, showTopic: false, onResult: c => { done++; if (c) right++; score.textContent = right + ' / ' + qs.length + ' correct'; } });
        box.append(api.el);
      });
      VNP.typeset(box);
    });
  }

  /* ------------------------------------------------------------------ chrome */
  function buildChrome() {
    const pageId = document.body.dataset.page || '';
    const main = $('main.page') || document.body.appendChild(h('main', { class: 'page' }));
    const topbar = h('header', { class: 'topbar' },
      h('button', { class: 'icon-btn menu-btn', type: 'button', 'aria-label': 'Menu', text: '☰', onclick: () => document.body.classList.toggle('nav-open') }),
      h('a', { class: 'brand', href: ROOT + 'index.html' }, h('span', { class: 'logo', text: 'DS' }), h('span', null, M.short + ' ', h('small', { text: 'exam prep' }))),
      h('div', { class: 'spacer' }),
      buildSearch(),
      h('button', { class: 'icon-btn', type: 'button', title: 'Toggle light / dark theme', 'aria-label': 'Toggle theme', text: '◐', onclick: () => {
        state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(state.theme); VNP.save();
        window.dispatchEvent(new Event('vnp:theme'));
      } }));
    const side = h('nav', { class: 'sidebar', 'aria-label': 'Site' });
    const link = (href, tagCls, tag, label, pct, cur) => h('a', { class: 'nav' + (cur ? ' current' : ''), href: ROOT + href },
      h('span', { class: 'tag ' + tagCls, text: tag }), h('span', { class: 'lbl', text: label }),
      pct != null ? h('span', { class: 'pct' + (pct === 100 ? ' done' : ''), text: pct === 100 ? '✓' : pct ? pct + '%' : '' }) : null);
    side.append(link('index.html', 'tool', '⌂', 'Dashboard', null, pageId === 'home'));
    ['lecture', 'auditory', 'lab'].forEach(kind => {
      side.append(h('h4', { text: M.kinds[kind].plural }));
      M.topics.filter(t => t.kind === kind).forEach(t => side.append(link(t.href, kind, topicTag(t), t.title, VNP.topicProgress(t.id).pct, pageId === t.id)));
    });
    side.append(h('h4', { text: 'Practice' }));
    M.tools.forEach(t => side.append(link(t.href, 'tool', t.icon, t.title, null, pageId === t.id)));
    const shell = h('div', { class: 'shell' });
    document.body.prepend(h('div', { class: 'readbar' }), topbar, shell);
    shell.append(side, main);
    side.addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('nav-open'); });
    main.addEventListener('click', () => document.body.classList.remove('nav-open'));
    return { main, shell, side };
  }
  VNP.refreshSidebar = function () {
    $$('.sidebar a.nav').forEach(a => {
      const t = M.topics.find(x => a.getAttribute('href') === ROOT + x.href); if (!t) return;
      const pct = VNP.topicProgress(t.id).pct; const p = $('.pct', a); if (!p) return;
      p.className = 'pct' + (pct === 100 ? ' done' : ''); p.textContent = pct === 100 ? '✓' : pct ? pct + '%' : '';
    });
  };

  function buildSearch() {
    const input = h('input', { type: 'search', placeholder: 'Search topics, sections, terms…  ( / )', 'aria-label': 'Search' });
    const results = h('div', { class: 'search-results' });
    const wrap = h('div', { class: 'search' }, input, results);
    let index = null, active = -1;
    function build() {
      index = [];
      M.topics.forEach(t => {
        index.push({ text: t.title + ' ' + t.sub, title: t.title, sub: topicLabel(t), href: ROOT + t.href, w: 3 });
        const d = VNP.data[t.id]; if (!d) return;
        (d.sections || []).forEach(s => index.push({ text: s.title, title: s.title, sub: topicLabel(t) + ' — section', href: ROOT + t.href + '#' + s.id, w: 2 }));
        (d.glossary || []).forEach(g => index.push({ text: g.term + ' ' + g.def.replace(/<[^>]+>/g, ' '), title: g.term, sub: g.def.replace(/<[^>]+>/g, '').slice(0, 110), href: ROOT + t.href + (g.section ? '#' + g.section : ''), w: 1, term: g.term }));
      });
      M.tools.forEach(t => index.push({ text: t.title + ' ' + t.sub, title: t.title, sub: t.sub, href: ROOT + t.href, w: 2 }));
    }
    function run() {
      if (!index) build();
      const q = input.value.trim().toLowerCase(); results.innerHTML = ''; active = -1;
      if (q.length < 2) { results.classList.remove('open'); return; }
      const words = q.split(/\s+/);
      const hits = index.map(e => {
        const txt = e.text.toLowerCase(); const ttl = e.title.toLowerCase();
        if (!words.every(w => txt.includes(w))) return null;
        return { e, score: e.w + (ttl.startsWith(q) ? 6 : ttl.includes(q) ? 3 : 0) };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
      if (!hits.length) results.append(h('div', { class: 'empty', text: 'No matches.' }));
      hits.forEach(x => results.append(h('a', { href: x.e.href }, x.e.title, h('small', { text: x.e.sub }))));
      results.classList.add('open');
    }
    input.addEventListener('input', run);
    input.addEventListener('focus', run);
    input.addEventListener('keydown', e => {
      const items = $$('a', results);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((a, i) => a.classList.toggle('active', i === active)); }
      else if (e.key === 'Enter' && items.length) { location.href = items[Math.max(active, 0)].href; }
      else if (e.key === 'Escape') { input.blur(); results.classList.remove('open'); }
    });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) results.classList.remove('open'); });
    document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); } });
    return wrap;
  }

  /* ------------------------------------------------------------------ topic pages */
  function initTopicPage(topic, chrome) {
    const main = chrome.main; const d = VNP.data[topic.id] || {};
    if (!document.body.dataset.kind) document.body.dataset.kind = topic.kind;
    const sections = $$(':scope > section[id]', main);

    // header chips
    const head = $('.page-head', main);
    if (head) {
      const meta = h('div', { class: 'head-meta' });
      if (topic.pdf) meta.append(h('a', { class: 'chip', href: VNP.url(topic.pdf), target: '_blank', rel: 'noopener', text: '▤ Open the slides (PDF)' }));
      if ((d.questions || []).length) meta.append(h('a', { class: 'chip', href: ROOT + 'exam.html?topics=' + topic.id, text: '✎ ' + d.questions.length + ' practice questions' }));
      if ((d.flashcards || []).length) meta.append(h('a', { class: 'chip', href: ROOT + 'flashcards.html?topics=' + topic.id, text: '▣ ' + d.flashcards.length + ' flashcards' }));
      if ((d.cheats || []).length) meta.append(h('a', { class: 'chip', href: ROOT + 'cheatsheet.html#' + topic.id, text: '∑ Cheat sheet' }));
      head.append(meta);
    }

    // slide references
    $$('a.sref', main).forEach(a => {
      const p = a.dataset.p || ''; const first = parseInt(p, 10);
      if (!a.textContent.trim()) a.textContent = (/[-–,]/.test(p) ? 'slides ' : 'slide ') + p.replace('-', '–');
      if (topic.pdf && first) { a.href = VNP.url(topic.pdf) + '#page=' + first; a.target = '_blank'; a.rel = 'noopener'; }
      a.title = 'Open the source slides at this page';
    });

    // sections: numbering, anchors, done toggles
    const toc = h('aside', { class: 'toc', 'aria-label': 'On this page' }, h('h4', { text: 'On this page' }));
    const tocLinks = {};
    sections.forEach((sec, i) => {
      const h2 = $(':scope > h2', sec); const title = h2 ? h2.textContent.trim() : sec.id;
      if (h2) { h2.prepend(h('span', { class: 'num', text: String(i + 1).padStart(2, '0') })); h2.append(h('a', { class: 'anchor', href: '#' + sec.id, text: '#', 'aria-label': 'Link to section' })); }
      const key = VNP.sectionKey(topic.id, sec.id);
      const a = h('a', { href: '#' + sec.id }, h('span', { text: title }), h('span', { class: 'tick', text: '✓' }));
      tocLinks[sec.id] = a; toc.append(a);
      const box = h('div', { class: 'section-done' });
      const btn = h('button', { class: 'btn small', type: 'button' });
      const lbl = h('span');
      const paint = () => {
        const done = !!state.sections[key];
        box.classList.toggle('is-done', done); a.classList.toggle('done', done);
        lbl.textContent = done ? 'Section completed — nice.' : 'Finished this section? Mark it to track your progress.';
        btn.textContent = done ? 'Undo' : '✓ Mark as done';
      };
      btn.addEventListener('click', () => { if (state.sections[key]) delete state.sections[key]; else state.sections[key] = Date.now(); VNP.save(); paint(); VNP.refreshSidebar(); });
      box.append(lbl, btn); sec.append(box); paint();
    });
    if (sections.length) { chrome.shell.classList.add('has-toc'); chrome.shell.append(toc); }

    // practice CTA and prev / next
    const idx = M.topics.indexOf(topic); const prev = M.topics[idx - 1], next = M.topics[idx + 1];
    if ((d.questions || []).length) {
      main.append(h('div', { class: 'practice-cta' },
        h('div', null, h('h3', { text: 'Ready to test this topic?' }), h('p', { text: 'Run a mixed quiz from all ' + d.questions.length + ' questions of this page, or drill the flashcards.' })),
        h('a', { class: 'btn primary', href: ROOT + 'exam.html?topics=' + topic.id, text: 'Start a quiz' }),
        (d.flashcards || []).length ? h('a', { class: 'btn', href: ROOT + 'flashcards.html?topics=' + topic.id, text: 'Flashcards' }) : null));
    }
    main.append(h('nav', { class: 'page-nav' },
      prev ? h('a', { class: 'prev', href: ROOT + prev.href }, h('small', { text: '← ' + topicLabel(prev) }), prev.title) : h('span'),
      next ? h('a', { class: 'next', href: ROOT + next.href }, h('small', { text: topicLabel(next) + ' →' }), next.title) : h('span')));

    initInlineQuizzes(topic.id);

    // scroll spy + reading bar
    const bar = $('.readbar');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, 100 * scrollY / max) : 0) + '%';
      let cur = null;
      for (const s of sections) { if (s.getBoundingClientRect().top <= 120) cur = s.id; }
      for (const id in tocLinks) tocLinks[id].classList.toggle('active', id === cur);
      if (cur && (!state.last || state.last.id !== topic.id || state.last.sec !== cur)) { state.last = { id: topic.id, sec: cur, t: Date.now() }; VNP.save(); }
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (!state.last || state.last.id !== topic.id) { state.last = { id: topic.id, sec: null, t: Date.now() }; VNP.save(); }
  }

  /* ------------------------------------------------------------------ plotting helper */
  const NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    if (parent) parent.append(el);
    return el;
  }
  function niceTicks(lo, hi, n) {
    const span = hi - lo; if (!(span > 0)) return [lo];
    const step0 = span / Math.max(1, n); const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const norm = step0 / mag; const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag;
    const out = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toPrecision(12));
    return out;
  }
  let plotId = 0;
  /* VNP.plot(target, {w,h,x:[lo,hi],y:[lo,hi],xlabel,ylabel,xticks,yticks,xfmt,yfmt,grid,axes,margin}) */
  VNP.plot = function (target, o) {
    const host = typeof target === 'string' ? $(target) : target;
    o = Object.assign({ w: 640, h: 340, x: [0, 1], y: [0, 1], xticks: 6, yticks: 5, grid: true, axes: true }, o || {});
    const m = Object.assign({ t: 14, r: 16, b: o.xlabel ? 46 : 30, l: o.ylabel ? 56 : 42 }, o.margin || {});
    const old = $(':scope > svg.plot', host); if (old) old.remove();
    const svg = s('svg', { class: 'plot', viewBox: '0 0 ' + o.w + ' ' + o.h, role: 'img' }, host);
    const id = 'plotclip' + (++plotId);
    const clip = s('clipPath', { id }, s('defs', {}, svg));
    s('rect', { x: m.l, y: m.t, width: o.w - m.l - m.r, height: o.h - m.t - m.b }, clip);
    const gAxes = s('g', { class: 'axis' }, svg);
    const gData = s('g', { 'clip-path': 'url(#' + id + ')' }, svg);
    const gTop = s('g', {}, svg);
    const P = { svg, host, opts: o, margin: m };
    P.X = v => m.l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (o.w - m.l - m.r);
    P.Y = v => o.h - m.b - (v - o.y[0]) / (o.y[1] - o.y[0]) * (o.h - m.t - m.b);
    P.invX = px => o.x[0] + (px - m.l) / (o.w - m.l - m.r) * (o.x[1] - o.x[0]);
    P.invY = px => o.y[0] + (o.h - m.b - px) / (o.h - m.t - m.b) * (o.y[1] - o.y[0]);
    function drawAxes() {
      gAxes.innerHTML = '';
      if (!o.axes) return;
      const xt = Array.isArray(o.xticks) ? o.xticks : niceTicks(o.x[0], o.x[1], o.xticks);
      const yt = Array.isArray(o.yticks) ? o.yticks : niceTicks(o.y[0], o.y[1], o.yticks);
      const xf = o.xfmt || (v => fmt(v)); const yf = o.yfmt || (v => fmt(v));
      xt.forEach(v => {
        const x = P.X(v);
        if (o.grid) s('line', { class: 'gridline', x1: x, x2: x, y1: m.t, y2: o.h - m.b }, gAxes);
        s('text', { x, y: o.h - m.b + 16, 'text-anchor': 'middle', 'font-size': 11.5 }, gAxes).textContent = xf(v);
      });
      yt.forEach(v => {
        const y = P.Y(v);
        if (o.grid) s('line', { class: 'gridline', x1: m.l, x2: o.w - m.r, y1: y, y2: y }, gAxes);
        s('text', { x: m.l - 7, y: y + 4, 'text-anchor': 'end', 'font-size': 11.5 }, gAxes).textContent = yf(v);
      });
      s('line', { x1: m.l, x2: o.w - m.r, y1: o.h - m.b, y2: o.h - m.b }, gAxes);
      s('line', { x1: m.l, x2: m.l, y1: m.t, y2: o.h - m.b }, gAxes);
      if (o.xlabel) s('text', { x: (m.l + o.w - m.r) / 2, y: o.h - 8, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600 }, gAxes).textContent = o.xlabel;
      if (o.ylabel) s('text', { x: 14, y: (m.t + o.h - m.b) / 2, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600, transform: 'rotate(-90 14 ' + (m.t + o.h - m.b) / 2 + ')' }, gAxes).textContent = o.ylabel;
    }
    drawAxes();
    P.domain = function (dm) { if (dm.x) o.x = dm.x; if (dm.y) o.y = dm.y; drawAxes(); return P; };
    P.clear = function () { gData.innerHTML = ''; gTop.innerHTML = ''; return P; };
    const path = pts => pts.filter(p => isFinite(p[0]) && isFinite(p[1])).map((p, i) => (i ? 'L' : 'M') + P.X(p[0]).toFixed(2) + ' ' + P.Y(p[1]).toFixed(2)).join('');
    P.line = (pts, a) => { a = a || {}; return s('path', { d: path(pts), fill: 'none', stroke: a.color || 'var(--c1)', 'stroke-width': a.width || 2, 'stroke-dasharray': a.dash, opacity: a.opacity, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, gData); };
    P.fn = (f, a) => { a = a || {}; const n = a.n || 240, lo = a.from != null ? a.from : o.x[0], hi = a.to != null ? a.to : o.x[1]; const pts = []; for (let i = 0; i <= n; i++) { const x = lo + (hi - lo) * i / n; pts.push([x, f(x)]); } return P.line(pts, a); };
    P.area = (pts, a) => { a = a || {}; const base = a.base != null ? a.base : Math.max(o.y[0], 0); if (!pts.length) return null; const d = path(pts) + 'L' + P.X(pts[pts.length - 1][0]).toFixed(2) + ' ' + P.Y(base).toFixed(2) + 'L' + P.X(pts[0][0]).toFixed(2) + ' ' + P.Y(base).toFixed(2) + 'Z'; return s('path', { d, fill: a.color || 'var(--c1)', opacity: a.opacity != null ? a.opacity : 0.22, stroke: 'none' }, gData); };
    P.dots = (pts, a) => { a = a || {}; const g = s('g', {}, gData); pts.forEach((p, i) => s('circle', { cx: P.X(p[0]), cy: P.Y(p[1]), r: a.r || 3.5, fill: typeof a.color === 'function' ? a.color(p, i) : a.color || 'var(--c1)', opacity: a.opacity != null ? a.opacity : 0.85, stroke: a.stroke, 'stroke-width': a.strokeWidth }, g)); return g; };
    P.bars = (items, a) => { a = a || {}; const g = s('g', {}, gData); const base = a.base != null ? a.base : Math.max(o.y[0], 0); const gap = a.gap != null ? a.gap : 1; items.forEach((it, i) => { const x0 = P.X(it[0]), x1 = P.X(it[1]), y0 = P.Y(base), y1 = P.Y(it[2]); s('rect', { x: Math.min(x0, x1) + gap / 2, y: Math.min(y0, y1), width: Math.max(0, Math.abs(x1 - x0) - gap), height: Math.abs(y1 - y0), fill: typeof a.color === 'function' ? a.color(it, i) : a.color || 'var(--c1)', opacity: a.opacity != null ? a.opacity : 0.8, rx: 1.5 }, g); }); return g; };
    P.rect = (x0, y0, x1, y1, a) => { a = a || {}; return s('rect', { x: Math.min(P.X(x0), P.X(x1)), y: Math.min(P.Y(y0), P.Y(y1)), width: Math.abs(P.X(x1) - P.X(x0)), height: Math.abs(P.Y(y1) - P.Y(y0)), fill: a.color || 'var(--c1)', opacity: a.opacity != null ? a.opacity : 0.15, stroke: a.stroke, 'stroke-width': a.strokeWidth }, gData); };
    P.seg = (x0, y0, x1, y1, a) => { a = a || {}; return s('line', { x1: P.X(x0), y1: P.Y(y0), x2: P.X(x1), y2: P.Y(y1), stroke: a.color || 'var(--c6)', 'stroke-width': a.width || 1.5, 'stroke-dasharray': a.dash, opacity: a.opacity }, gData); };
    P.text = (x, y, str, a) => { a = a || {}; const t = s('text', { x: P.X(x) + (a.dx || 0), y: P.Y(y) + (a.dy || 0), 'text-anchor': a.anchor || 'start', 'font-size': a.size || 12, 'font-weight': a.weight || 600 }, gTop); if (a.color) t.style.fill = a.color; t.textContent = str; return t; };
    P.vline = (x, a) => { a = a || {}; const l = P.seg(x, o.y[0], x, o.y[1], Object.assign({ dash: '5 4' }, a)); if (a.label) P.text(x, o.y[1], a.label, { dx: 5, dy: 12, color: a.color, size: 11.5 }); return l; };
    P.hline = (y, a) => { a = a || {}; const l = P.seg(o.x[0], y, o.x[1], y, Object.assign({ dash: '5 4' }, a)); if (a.label) P.text(o.x[1], y, a.label, { dx: -4, dy: -5, anchor: 'end', color: a.color, size: 11.5 }); return l; };
    /* pointer events in data coordinates: P.on('click'|'move'|'drag', (x, y, evt) => …) */
    P.on = function (type, cb) {
      const toData = e => { const r = svg.getBoundingClientRect(); return [P.invX((e.clientX - r.left) / r.width * o.w), P.invY((e.clientY - r.top) / r.height * o.h)]; };
      if (type === 'click') svg.addEventListener('click', e => cb(...toData(e), e));
      else if (type === 'move') svg.addEventListener('pointermove', e => cb(...toData(e), e));
      else if (type === 'drag') {
        let down = false;
        svg.addEventListener('pointerdown', e => { down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} cb(...toData(e), e); });
        svg.addEventListener('pointermove', e => { if (down) cb(...toData(e), e); });
        const up = () => { down = false; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
        svg.style.cursor = 'crosshair';
      }
      return P;
    };
    return P;
  };

  /* VNP.widget(target, render): calls render(values, el, action) on every input change.
     values are read from [name] inputs; <output data-for="name"> mirrors a value; button[data-action] passes its action. */
  VNP.widget = function (target, render) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) { console.warn('VNP.widget: no element', target); return null; }
    const read = () => {
      const v = {};
      $$('input[name], select[name]', el).forEach(inp => {
        if (inp.type === 'checkbox') v[inp.name] = inp.checked;
        else if (inp.type === 'radio') { if (inp.checked) v[inp.name] = inp.value; }
        else if (inp.type === 'range' || inp.type === 'number') v[inp.name] = inp.value === '' ? NaN : +inp.value;
        else v[inp.name] = inp.value;
      });
      return v;
    };
    const update = action => {
      const v = read();
      $$('output[data-for]', el).forEach(o => { const x = v[o.dataset.for]; o.textContent = typeof x === 'number' ? fmt(x, o.dataset.d != null ? +o.dataset.d : undefined) : x; });
      try { render(v, el, action || null); } catch (e) { console.error('widget', el.id, e); }
    };
    el.addEventListener('input', () => update(null));
    el.addEventListener('click', e => { const b = e.target.closest('button[data-action]'); if (b && el.contains(b)) update(b.dataset.action); });
    update('init');
    return { el, update, values: read };
  };
  /* VNP.out(el, {key: value}) fills every [data-out="key"] inside el. */
  VNP.out = function (el, obj, d) { for (const k in obj) $$('[data-out="' + k + '"]', el).forEach(n => { const x = obj[k]; n.textContent = typeof x === 'number' ? fmt(x, d) : x; }); };

  /* ------------------------------------------------------------------ statistics helpers */
  const S = VNP.stats = {};
  S.sum = a => a.reduce((x, y) => x + y, 0);
  S.mean = a => S.sum(a) / a.length;
  S.variance = (a, ddof) => { const m = S.mean(a); return a.reduce((x, y) => x + (y - m) * (y - m), 0) / (a.length - (ddof == null ? 1 : ddof)); };
  S.sd = (a, ddof) => Math.sqrt(S.variance(a, ddof));
  S.quantile = (a, p) => { const b = a.slice().sort((x, y) => x - y); const i = (b.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return b[lo] + (b[hi] - b[lo]) * (i - lo); };
  S.median = a => S.quantile(a, 0.5);
  S.min = a => Math.min.apply(null, a); S.max = a => Math.max.apply(null, a);
  S.cov = (x, y) => { const mx = S.mean(x), my = S.mean(y); return x.reduce((t, _, i) => t + (x[i] - mx) * (y[i] - my), 0) / (x.length - 1); };
  S.corr = (x, y) => S.cov(x, y) / (S.sd(x) * S.sd(y));
  S.linreg = (x, y) => { const b1 = S.cov(x, y) / S.variance(x), b0 = S.mean(y) - b1 * S.mean(x); const my = S.mean(y); let rss = 0, tss = 0; x.forEach((_, i) => { rss += Math.pow(y[i] - b0 - b1 * x[i], 2); tss += Math.pow(y[i] - my, 2); }); return { intercept: b0, slope: b1, rss, tss, r2: 1 - rss / tss, mse: rss / x.length }; };
  S.linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  S.range = (a, b, step) => { const out = []; step = step || 1; for (let v = a; v < b - 1e-12; v += step) out.push(v); return out; };
  S.histogram = (a, bins, dom) => { const lo = dom ? dom[0] : S.min(a), hi = dom ? dom[1] : S.max(a); const w = (hi - lo) / bins; const out = Array.from({ length: bins }, (_, i) => [lo + i * w, lo + (i + 1) * w, 0]); a.forEach(v => { if (v < lo || v > hi) return; out[Math.min(bins - 1, Math.floor((v - lo) / w))][2]++; }); return out; };
  S.rng = seed => { let t = (seed == null ? Math.floor(Math.random() * 2 ** 31) : seed) >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
  S.randn = rnd => { rnd = rnd || Math.random; let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  S.shuffle = shuffle;
  S.sample = (a, n, rnd, replace) => { rnd = rnd || Math.random; if (replace) return Array.from({ length: n }, () => a[Math.floor(rnd() * a.length)]); return shuffle(a, rnd).slice(0, n); };
  S.normalPdf = (x, mu, sd) => { mu = mu || 0; sd = sd == null ? 1 : sd; const z = (x - mu) / sd; return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI)); };
  S.erf = x => { const sgn = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return sgn * y; };
  S.normalCdf = (x, mu, sd) => { mu = mu || 0; sd = sd == null ? 1 : sd; return 0.5 * (1 + S.erf((x - mu) / (sd * Math.SQRT2))); };
  S.normalInv = p => {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425; let q, r;
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };
  S.lgamma = x => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp); let ser = 1.000000000190015; for (let j = 0; j < 6; j++) ser += g[j] / ++y; return -tmp + Math.log(2.5066282746310005 * ser / x); };
  function betacf(a, b, x) { const FP = 1e-30; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < FP) d = FP; d = 1 / d; let hh = d; for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; hh *= d * c; aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; hh *= del; if (Math.abs(del - 1) < 3e-12) break; } return hh; }
  S.betaInc = (a, b, x) => { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(S.lgamma(a + b) - S.lgamma(a) - S.lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; };
  S.tCdf = (t, df) => { const x = df / (df + t * t); const p = 0.5 * S.betaInc(df / 2, 0.5, x); return t >= 0 ? 1 - p : p; };
  S.tPdf = (t, df) => Math.exp(S.lgamma((df + 1) / 2) - S.lgamma(df / 2)) / Math.sqrt(df * Math.PI) * Math.pow(1 + t * t / df, -(df + 1) / 2);
  S.tInv = (p, df) => { let lo = -200, hi = 200; for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (S.tCdf(mid, df) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; };
  S.gammaInc = (a, x) => { if (x <= 0) return 0; if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 300; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 3e-12) break; } return sum * Math.exp(-x + a * Math.log(x) - S.lgamma(a)); } const FP = 1e-30; let b = x + 1 - a, c = 1 / FP, d = 1 / b, hh = d; for (let i = 1; i <= 300; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < FP) d = FP; c = b + an / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; hh *= del; if (Math.abs(del - 1) < 3e-12) break; } return 1 - Math.exp(-x + a * Math.log(x) - S.lgamma(a)) * hh; };
  S.chi2Cdf = (x, k) => S.gammaInc(k / 2, x / 2);
  S.chi2Pdf = (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - S.lgamma(k / 2));

  /* ------------------------------------------------------------------ boot */
  function boot() {
    const pageId = document.body.dataset.page || '';
    loadAllData().then(() => {
      const chrome = buildChrome();
      const topic = topicById(pageId);
      enhanceStatic(chrome.main);
      if (topic) initTopicPage(topic, chrome);
      else if (VNP.pages[pageId]) { chrome.main.classList.add('wide'); VNP.pages[pageId](chrome.main); enhanceStatic(chrome.main); }
      VNP.typeset(chrome.main);
      document.body.classList.remove('booting');
      VNP.ready = true;
      (VNP._onReady || []).forEach(f => { try { f(); } catch (e) { console.error(e); } });
      if (location.hash) { const tgt = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (tgt) setTimeout(() => tgt.scrollIntoView(), 60); }
    });
  }
  /* VNP.onReady(fn): run page scripts (widgets) after the chrome is built. */
  VNP.onReady = function (f) { if (VNP.ready) f(); else (VNP._onReady = VNP._onReady || []).push(f); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
