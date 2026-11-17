/* I2DS exam-prep site — dashboard, exam simulator, flashcards, cheat sheet and glossary pages. */
(function () {
  'use strict';
  const VNP = window.VNP, M = VNP.manifest, h = VNP.h, $ = VNP.$, $$ = VNP.$$, state = VNP.state;
  const R = VNP.root;
  const params = new URLSearchParams(location.search);
  const dataOf = id => VNP.data[id] || {};
  const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const bar = (p, cls) => h('div', { class: 'bar ' + (cls || '') }, h('i', { style: { width: p + '%' } }));

  /* ================================================================== dashboard */
  VNP.pages.home = function (main) {
    main.innerHTML = '';
    let secT = 0, secD = 0, qT = 0, qSeen = 0, att = 0, cor = 0;
    M.topics.forEach(t => { const p = VNP.topicProgress(t.id); secT += p.sections; secD += p.done; qT += p.questions; qSeen += p.seen; att += p.attempts; cor += p.correct; });
    const cards = VNP.allCards(); const mastered = cards.filter(c => (state.cards[c.id] || {}).box >= 3).length;
    const last = state.last && VNP.topic(state.last.id);

    const intro = h('div', { class: 'intro' },
      h('p', { class: 'eyebrow', text: 'Exam preparation' }),
      h('h1', { text: M.course }),
      h('p', { class: 'lede', text: 'Study notes for every lecture, code walkthroughs for every auditory exercise and lab, interactive demos, a question bank with explanations, flashcards and a mock-exam simulator. Your progress is saved in this browser.' }),
      h('div', { class: 'btn-row' },
        last ? h('a', { class: 'btn primary', href: R + last.href + (state.last.sec ? '#' + state.last.sec : '') , text: '▶ Continue: ' + VNP.topicTag(last) + ' — ' + last.title }) : h('a', { class: 'btn primary', href: R + M.topics[0].href, text: '▶ Start with Lecture 1' }),
        h('a', { class: 'btn', href: R + 'exam.html', text: '✎ Take a mock exam' })));
    const stats = h('div', { class: 'stats' },
      h('div', { class: 'stat-tile' }, h('b', { text: secD + ' / ' + secT }), h('span', { text: 'sections completed' }), bar(pct(secD, secT))),
      h('div', { class: 'stat-tile' }, h('b', { text: qSeen + ' / ' + qT }), h('span', { text: 'questions attempted' }), bar(pct(qSeen, qT))),
      h('div', { class: 'stat-tile' }, h('b', { text: att ? pct(cor, att) + '%' : '—' }), h('span', { text: 'answer accuracy' }), bar(att ? pct(cor, att) : 0, 'good')),
      h('div', { class: 'stat-tile' }, h('b', { text: mastered + ' / ' + cards.length }), h('span', { text: 'flashcards mastered' }), bar(pct(mastered, cards.length), 'good')));
    main.append(h('div', { class: 'hero' }, intro, stats));

    const kindsBlurb = { lecture: 'Theory: read the notes, play with the demos, answer the section quizzes.', auditory: 'Code: every notebook explained step by step, with the APIs you must know.', lab: 'Graded-style tasks with worked solutions.' };
    ['lecture', 'auditory', 'lab'].forEach(kind => {
      main.append(h('div', { class: 'section-title' }, h('h2', { text: M.kinds[kind].plural }), h('span', { text: kindsBlurb[kind] })));
      const grid = h('div', { class: 'topic-grid' });
      M.topics.filter(t => t.kind === kind).forEach(t => {
        const p = VNP.topicProgress(t.id);
        grid.append(h('a', { class: 'topic-card ' + kind, href: R + t.href },
          h('span', { class: 'k', text: VNP.topicLabel(t) }), h('h3', { text: t.title }), h('p', { text: t.sub }),
          bar(p.pct, p.pct === 100 ? 'good' : ''),
          h('div', { class: 'meta' }, h('span', { text: p.done + '/' + p.sections + ' sections' }), h('span', { text: p.questions ? p.seen + '/' + p.questions + ' questions' + (p.acc != null ? ' · ' + Math.round(p.acc * 100) + '%' : '') : '' }))));
      });
      main.append(grid);
    });

    main.append(h('div', { class: 'section-title' }, h('h2', { text: 'Practice tools' }), h('span', { text: 'Everything below draws on all topics at once.' })));
    const tg = h('div', { class: 'topic-grid' });
    M.tools.forEach(t => tg.append(h('a', { class: 'topic-card tool', href: R + t.href }, h('span', { class: 'ico', text: t.icon }), h('h3', { text: t.title }), h('p', { text: t.sub }))));
    main.append(tg);

    // study map
    main.append(h('div', { class: 'section-title' }, h('h2', { text: 'Study map' }), h('span', { text: 'Which exercise practises which lecture.' })));
    const map = [
      ['l1', [], 'Concepts and rules only — no code. Know the definitions, the six process steps and the AI rules.'],
      ['l2', ['a1', 'a3', 'lab2'], 'Gathering data (A1, first half), then preparing it (A3, Lab 2).'],
      ['l3', ['a1', 'a2', 'lab1'], 'Describing data (A1, second half), then inference and tests (A2, Lab 1).'],
      ['l4', ['a4'], 'Regression end to end: baseline, metrics, cross-validation, regularisation.'],
      ['l5', ['a5a', 'a5b'], 'Classifiers and pipelines (A5 part I), then evaluation and thresholds (A5 part II).']
    ];
    const link = id => { const t = VNP.topic(id); return h('a', { class: 'chip ' + t.kind, href: R + t.href, text: VNP.topicTag(t) + ' ' + t.title }); };
    const tb = h('tbody');
    map.forEach(r => tb.append(h('tr', null, h('td', null, link(r[0])), h('td', null, r[1].length ? h('div', { class: 'btn-row' }, r[1].map(link)) : h('span', { class: 'muted', text: '—' })), h('td', { text: r[2] }))));
    main.append(h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', { text: 'Lecture' }), h('th', { text: 'Practised in' }), h('th', { text: 'What to focus on' }))), tb));

    // weak spots
    main.append(h('div', { class: 'section-title' }, h('h2', { text: 'Weak spots' }), h('span', { text: 'Sections where your answers were least accurate.' })));
    const agg = {};
    VNP.allQuestions().forEach(q => { const r = state.q[q.id]; if (!r) return; const k = q._topic + '#' + (q.section || ''); const a = agg[k] || (agg[k] = { topic: q._topic, sec: q.section, c: 0, n: 0 }); a.c += r.c; a.n += r.c + r.w; });
    const weak = Object.values(agg).filter(a => a.n >= 2 && a.c / a.n < 0.8).sort((a, b) => a.c / a.n - b.c / b.n).slice(0, 6);
    if (!weak.length) main.append(h('div', { class: 'empty-note', text: att ? 'No weak spots right now — every section you practised is at 80% or better.' : 'Answer some questions and the sections you struggle with will show up here.' }));
    else {
      const wl = h('div', { class: 'weak-list' });
      weak.forEach(a => { const t = VNP.topic(a.topic); const p = pct(a.c, a.n);
        wl.append(h('a', { href: R + t.href + (a.sec ? '#' + a.sec : '') }, h('span', { class: 'acc', text: p + '%' }), bar(p), h('span', { class: 'chip ' + t.kind, text: VNP.topicTag(t) }), h('span', { text: VNP.sectionTitle(a.topic, a.sec) || t.title }), h('span', { class: 'muted small', style: { marginLeft: 'auto' }, text: a.c + '/' + a.n + ' correct' }))); });
      main.append(wl);
    }

    // exam history
    main.append(h('div', { class: 'section-title' }, h('h2', { text: 'Mock exam history' }), h('span', { text: 'Your last attempts.' })));
    const ex = (state.exams || []).slice(-6).reverse();
    if (!ex.length) main.append(h('div', { class: 'empty-note', text: 'No mock exams yet. A 20-question mixed exam takes about 15 minutes.' }));
    else {
      const eb = h('tbody');
      ex.forEach(e => eb.append(h('tr', null, h('td', { text: new Date(e.t).toLocaleString() }), h('td', { text: e.mode === 'exam' ? 'Exam' : 'Practice' }), h('td', { text: (e.topics || []).map(id => { const t = VNP.topic(id); return t ? VNP.topicTag(t) : id; }).join(', ') }), h('td', { class: 'num', text: e.score + ' / ' + e.total }), h('td', { class: 'num', text: pct(e.score, e.total) + '%' }), h('td', { class: 'num', text: mmss(e.secs || 0) }))));
      main.append(h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['Date', 'Mode', 'Topics', 'Score', '%', 'Time'].map(x => h('th', { text: x })))), eb));
    }
    main.append(h('p', { class: 'small muted', style: { marginTop: '34px' } },
      'Progress is stored only in this browser (localStorage). ',
      h('button', { class: 'btn ghost small', type: 'button', text: 'Reset all progress', onclick: () => { if (confirm('Delete all saved progress, quiz results and flashcard boxes?')) { const th = state.theme; Object.keys(state).forEach(k => delete state[k]); Object.assign(state, { sections: {}, q: {}, cards: {}, exams: [], last: null, theme: th }); VNP.save(); location.reload(); } } })));
  };

  /* ================================================================== exam simulator */
  VNP.pages.exam = function (main) {
    const pre = (params.get('topics') || '').split(',').filter(Boolean);
    const gradable = q => q.type !== 'open';

    function setup() {
      main.innerHTML = '';
      main.append(h('header', { class: 'page-head' }, h('p', { class: 'eyebrow', text: 'Practice' }), h('h1', { text: 'Exam simulator' }),
        h('p', { class: 'lede', text: 'Build a mock exam from the question bank. Exam mode hides the answers until you finish; practice mode explains each answer immediately.' })));
      const form = h('form', { class: 'exam-setup' });
      const fsT = h('fieldset', null, h('legend', { text: 'Topics' }));
      ['lecture', 'auditory', 'lab'].forEach(kind => {
        const boxes = [];
        const grid = h('div', { class: 'check-grid' });
        M.topics.filter(t => t.kind === kind).forEach(t => {
          const n = (dataOf(t.id).questions || []).length; if (!n) return;
          const cb = h('input', { type: 'checkbox', name: 'topic', value: t.id, checked: pre.length ? pre.includes(t.id) : true }); boxes.push(cb);
          grid.append(h('label', null, cb, h('span', null, h('b', { text: VNP.topicTag(t) + ' ' }), t.title, ' ', h('small', { text: '(' + n + ')' }))));
        });
        if (!boxes.length) return;
        fsT.append(h('p', { class: 'small', style: { margin: '8px 0 4px' } }, h('b', { text: M.kinds[kind].plural + ' ' }),
          h('button', { class: 'btn ghost small', type: 'button', text: 'all', onclick: () => { boxes.forEach(b => (b.checked = true)); count(); } }),
          h('button', { class: 'btn ghost small', type: 'button', text: 'none', onclick: () => { boxes.forEach(b => (b.checked = false)); count(); } })), grid);
      });
      const radios = (name, opts, def) => h('div', { class: 'radio-row' }, opts.map(o => h('label', null, h('input', { type: 'radio', name, value: o[0], checked: o[0] === def }), o[1])));
      form.append(fsT,
        h('fieldset', null, h('legend', { text: 'Mode' }), radios('mode', [['exam', 'Exam — answers revealed at the end'], ['practice', 'Practice — feedback after every question (includes open questions)']], pre.length ? 'practice' : 'exam')),
        h('fieldset', null, h('legend', { text: 'Number of questions' }), radios('n', [['10', '10'], ['20', '20'], ['30', '30'], ['40', '40'], ['0', 'All available']], '20')),
        h('fieldset', null, h('legend', { text: 'Time limit' }), radios('time', [['0', 'No limit'], ['15', '15 min'], ['30', '30 min'], ['45', '45 min'], ['60', '60 min']], '0')),
        h('fieldset', null, h('legend', { text: 'Question pool' }), radios('pool', [['all', 'All questions'], ['new', 'Only questions I have not seen'], ['wrong', 'Only questions I last got wrong']], 'all')),
        h('fieldset', null, h('legend', { text: 'Difficulty' }), h('div', { class: 'radio-row' }, [1, 2, 3].map(d => h('label', null, h('input', { type: 'checkbox', name: 'diff', value: d, checked: true }), ['Recall', 'Understanding', 'Application'][d - 1] + ' ' + '●'.repeat(d))))));
      const info = h('span', { class: 'muted' });
      const go = h('button', { class: 'btn primary', type: 'submit', text: 'Start' });
      form.append(h('div', { class: 'btn-row' }, go, info));
      function pool() {
        const fd = new FormData(form); const topics = fd.getAll('topic'); const diffs = fd.getAll('diff').map(Number); const mode = fd.get('mode'); const pl = fd.get('pool');
        let qs = VNP.allQuestions().filter(q => topics.includes(q._topic) && diffs.includes(q.difficulty || 2));
        if (mode === 'exam') qs = qs.filter(gradable);
        if (pl === 'new') qs = qs.filter(q => !state.q[q.id]);
        if (pl === 'wrong') qs = qs.filter(q => state.q[q.id] && !state.q[q.id].last);
        return { qs, topics, mode, n: +fd.get('n'), time: +fd.get('time') };
      }
      function count() { const p = pool(); info.textContent = p.qs.length + ' questions match'; go.disabled = !p.qs.length; }
      form.addEventListener('change', count); count();
      form.addEventListener('submit', e => {
        e.preventDefault(); const p = pool(); if (!p.qs.length) return;
        // round-robin over topics so that every selected topic is represented
        const by = {}; VNP.shuffle(p.qs).forEach(q => (by[q._topic] = by[q._topic] || []).push(q));
        const lists = VNP.shuffle(Object.values(by)); const picked = []; const want = p.n ? Math.min(p.n, p.qs.length) : p.qs.length;
        while (picked.length < want) lists.forEach(l => { if (l.length && picked.length < want) picked.push(l.pop()); });
        run(VNP.shuffle(picked), p);
      });
      main.append(form);
    }

    function run(qs, cfg) {
      main.innerHTML = '';
      const exam = cfg.mode === 'exam'; const start = Date.now(); let cur = 0, finished = false, timerId = null;
      const flagged = new Set();
      const apis = qs.map((q, i) => VNP.makeQuestion(q, { n: i + 1, exam, showTopic: !exam, onResult: () => paint() }));
      const timer = h('span', { class: 'timer', text: cfg.time ? mmss(cfg.time * 60) : '0:00' });
      const prog = h('span', { class: 'small muted' });
      const pbar = bar(0);
      const finishBtn = h('button', { class: 'btn primary small', type: 'button', text: 'Finish', onclick: () => { const left = apis.filter(a => !isAnswered(a)).length; if (!left || confirm(left + ' question(s) are still unanswered. Finish anyway?')) finish(); } });
      main.append(h('div', { class: 'exam-bar' }, timer, prog, pbar, finishBtn));
      const palette = h('div', { class: 'palette' });
      const stage = h('div');
      const prevB = h('button', { class: 'btn', type: 'button', text: '← Previous', onclick: () => show(cur - 1) });
      const nextB = h('button', { class: 'btn primary', type: 'button', text: 'Next →', onclick: () => show(cur + 1) });
      const flagB = h('button', { class: 'btn ghost', type: 'button', text: '⚑ Flag', onclick: () => { flagged.has(cur) ? flagged.delete(cur) : flagged.add(cur); paint(); } });
      const nav = h('div', { class: 'btn-row', style: { justifyContent: 'space-between' } }, prevB, flagB, nextB);
      main.append(palette, stage, nav);
      apis.forEach((a, i) => palette.append(h('button', { type: 'button', text: i + 1, onclick: () => show(i) })));
      const isAnswered = a => (exam ? (a.q.type === 'order' ? a._touched : a.answered()) : a.result !== null);
      apis.forEach(a => a.el.addEventListener('click', () => { a._touched = true; setTimeout(paint, 0); }));
      apis.forEach(a => a.el.addEventListener('input', () => setTimeout(paint, 0)));
      function paint() {
        const done = apis.filter(isAnswered).length;
        prog.textContent = 'Question ' + (cur + 1) + ' of ' + apis.length + ' · ' + done + ' answered';
        pbar.firstChild.style.width = pct(done, apis.length) + '%';
        $$('button', palette).forEach((b, i) => { b.className = (i === cur ? 'current ' : '') + (flagged.has(i) ? 'flagged ' : '') + (apis[i].result === true ? 'ok' : apis[i].result === false ? 'no' : isAnswered(apis[i]) ? 'answered' : ''); });
        prevB.disabled = cur === 0; nextB.disabled = cur === apis.length - 1;
        flagB.textContent = flagged.has(cur) ? '⚑ Flagged' : '⚑ Flag';
      }
      function show(i) { if (i < 0 || i >= apis.length) return; cur = i; stage.innerHTML = ''; stage.append(apis[i].el); VNP.typeset(apis[i].el); paint(); scrollTo({ top: 0 }); }
      function tick() {
        const el = (Date.now() - start) / 1000;
        if (cfg.time) { const left = cfg.time * 60 - el; timer.textContent = mmss(Math.max(0, left)); timer.classList.toggle('low', left < 60); if (left <= 0) finish(); }
        else timer.textContent = mmss(el);
      }
      timerId = setInterval(tick, 500);
      function finish() {
        if (finished) return; finished = true; clearInterval(timerId);
        const secs = Math.round((Date.now() - start) / 1000);
        apis.forEach(a => { if (a.result === null && !a.isOpen) a.grade(isAnswered(a)); });
        const scored = apis.filter(a => a.result !== null); const score = scored.filter(a => a.result).length; const total = scored.length;
        state.exams.push({ t: Date.now(), score, total, topics: cfg.topics, mode: cfg.mode, secs }); if (state.exams.length > 40) state.exams.shift(); VNP.save();
        results(apis, score, total, secs, cfg);
      }
      show(0);
    }

    function results(apis, score, total, secs, cfg) {
      main.innerHTML = '';
      const p = pct(score, total);
      const verdict = p >= 90 ? 'Excellent — you are exam ready on these topics.' : p >= 75 ? 'Good. Review the misses below and you are there.' : p >= 50 ? 'A pass, but with gaps. Revisit the weakest topics below.' : 'Not there yet. Go back to the notes for the topics below, then try again.';
      main.append(h('div', { class: 'result-hero' }, h('div', { class: 'ring', style: { '--p': p } }, h('span', { text: p + '%' })),
        h('div', null, h('h2', { text: score + ' of ' + total + ' correct' }), h('p', { text: verdict }), h('p', { class: 'small muted', text: 'Time used: ' + mmss(secs) + (cfg.time ? ' of ' + cfg.time + ':00' : '') + ' · mode: ' + cfg.mode }),
          h('div', { class: 'btn-row' },
            h('button', { class: 'btn primary', type: 'button', text: 'New exam', onclick: setup }),
            apis.some(a => a.result === false) ? h('button', { class: 'btn', type: 'button', text: 'Retry the ones I missed', onclick: () => run(VNP.shuffle(apis.filter(a => a.result === false).map(a => a.q)), cfg) }) : null,
            h('a', { class: 'btn ghost', href: R + 'index.html', text: 'Dashboard' })))));
      const by = {};
      apis.forEach(a => { if (a.result === null) return; const b = by[a.q._topic] || (by[a.q._topic] = { c: 0, n: 0 }); b.n++; if (a.result) b.c++; });
      const bd = h('div', { class: 'breakdown' });
      M.topics.forEach(t => { const b = by[t.id]; if (!b) return; const pp = pct(b.c, b.n);
        bd.append(h('div', { class: 'row' }, h('a', { href: R + t.href, text: VNP.topicTag(t) + ' — ' + t.title }), bar(pp, pp >= 75 ? 'good' : ''), h('span', { class: 'v', text: b.c + '/' + b.n }))); });
      main.append(h('h3', { text: 'By topic' }), bd);
      const only = h('input', { type: 'checkbox' });
      main.append(h('div', { class: 'btn-row' }, h('h3', { style: { margin: '0', flex: '1' }, text: 'Review' }), h('label', { class: 'small' }, only, ' show only missed')));
      const list = h('div');
      apis.forEach(a => { if (a.result === null) return; a.el.dataset.ok = a.result ? '1' : '0'; list.append(a.el); });
      only.addEventListener('change', () => $$('.q', list).forEach(el => (el.style.display = only.checked && el.dataset.ok === '1' ? 'none' : '')));
      main.append(list); VNP.typeset(list); scrollTo({ top: 0 });
    }
    setup();
  };

  /* ================================================================== flashcards */
  VNP.pages.flashcards = function (main) {
    const DAY = 86400000; const INTERVAL = [0, 1, 3, 7, 14];
    const BOX = ['New / again', '1 day', '3 days', '1 week', 'Mastered'];
    let selected = new Set((params.get('topics') || '').split(',').filter(Boolean));
    const topicsWith = M.topics.filter(t => (dataOf(t.id).flashcards || []).length);
    if (!selected.size) topicsWith.forEach(t => selected.add(t.id));
    let queue = [], pos = 0, flipped = false, reviewed = 0;

    main.innerHTML = '';
    main.append(h('header', { class: 'page-head' }, h('p', { class: 'eyebrow', text: 'Practice' }), h('h1', { text: 'Flashcards' }),
      h('p', { class: 'lede', text: 'Recall the answer before you flip. Cards you know move to a later box and come back after a longer interval; cards you miss return to box one.' })));
    const filters = h('div', { class: 'filter-row' });
    topicsWith.forEach(t => {
      const c = h('span', { class: 'chip' + (selected.has(t.id) ? ' on' : ''), text: VNP.topicTag(t) + ' · ' + dataOf(t.id).flashcards.length, title: t.title, onclick: () => { selected.has(t.id) ? selected.delete(t.id) : selected.add(t.id); c.classList.toggle('on'); build(false); } });
      filters.append(c);
    });
    filters.append(h('button', { class: 'btn ghost small', type: 'button', text: 'all', onclick: () => { topicsWith.forEach(t => selected.add(t.id)); $$('.chip', filters).forEach(c => c.classList.add('on')); build(false); } }),
      h('button', { class: 'btn ghost small', type: 'button', text: 'none', onclick: () => { selected.clear(); $$('.chip', filters).forEach(c => c.classList.remove('on')); build(false); } }));
    const boxes = h('div', { class: 'boxes' });
    const stage = h('div');
    main.append(filters, boxes, stage);

    const deck = () => VNP.allCards().filter(c => selected.has(c._topic));
    const rec = c => state.cards[c.id] || { box: 0, due: 0 };
    function paintBoxes() {
      const counts = [0, 0, 0, 0, 0]; deck().forEach(c => counts[Math.min(4, rec(c).box)]++);
      boxes.innerHTML = ''; counts.forEach((n, i) => boxes.append(h('div', { class: 'box' }, h('b', { text: n }), BOX[i])));
    }
    function build(all) {
      const d = deck(); const now = Date.now();
      let due = d.filter(c => rec(c).due <= now);
      if (all) due = d;
      queue = VNP.shuffle(due).sort((a, b) => rec(a).box - rec(b).box).slice(0, 40);
      pos = 0; reviewed = 0; paintBoxes(); show();
    }
    function show() {
      stage.innerHTML = ''; flipped = false;
      const d = deck();
      if (!d.length) { stage.append(h('div', { class: 'empty-note', text: 'Select at least one topic above.' })); return; }
      if (pos >= queue.length) {
        stage.append(h('div', { class: 'empty-note center' }, h('p', null, h('b', { text: reviewed ? 'Session done — ' + reviewed + ' cards reviewed.' : 'Nothing is due right now.' })),
          h('p', { text: 'Cards return automatically when their interval has passed.' }),
          h('div', { class: 'btn-row', style: { justifyContent: 'center' } }, h('button', { class: 'btn primary', type: 'button', text: 'Study all selected cards anyway', onclick: () => build(true) }), d.some(c => rec(c).due <= Date.now()) ? h('button', { class: 'btn', type: 'button', text: 'Next due batch', onclick: () => build(false) }) : null)));
        return;
      }
      const c = queue[pos]; const t = VNP.topic(c._topic);
      const where = h('a', { class: 'chip where ' + t.kind, href: R + t.href + (c.section ? '#' + c.section : ''), text: VNP.topicTag(t), title: 'Open the notes', onclick: e => e.stopPropagation() });
      const card = h('div', { class: 'fc-card', tabindex: 0 },
        h('div', { class: 'fc-face front' }, h('span', { class: 'side', text: 'Question' }), where, h('div', { class: 'content', html: c.front })),
        h('div', { class: 'fc-face back' }, h('span', { class: 'side', text: 'Answer' }), h('div', { class: 'content', html: c.back })));
      const rate = h('div', { class: 'fc-controls' });
      const flip = () => { flipped = !flipped; card.classList.toggle('flipped', flipped); paintRate(); };
      card.addEventListener('click', flip);
      function paintRate() {
        rate.innerHTML = '';
        if (!flipped) rate.append(h('button', { class: 'btn primary', type: 'button', text: 'Flip  (Space)', onclick: flip }));
        else rate.append(h('button', { class: 'btn again', type: 'button', text: '1 · Again', onclick: () => grade(0) }), h('button', { class: 'btn good', type: 'button', text: '2 · Good', onclick: () => grade(1) }), h('button', { class: 'btn', type: 'button', text: '3 · Easy', onclick: () => grade(2) }));
      }
      stage.append(h('p', { class: 'center small muted', text: 'Card ' + (pos + 1) + ' of ' + queue.length + ' · currently in box “' + BOX[Math.min(4, rec(c).box)] + '”' }), h('div', { class: 'fc-stage' }, card), rate);
      paintRate(); VNP.enhance(card);
      VNP.pages.flashcards._flip = flip; VNP.pages.flashcards._grade = g => { if (flipped) grade(g); };
    }
    function grade(g) {
      const c = queue[pos]; const r = rec(c);
      const box = g === 0 ? 0 : Math.min(4, r.box + g);
      state.cards[c.id] = { box, due: Date.now() + INTERVAL[box] * DAY }; VNP.save();
      if (g === 0) queue.push(c);
      pos++; reviewed++; paintBoxes(); show();
    }
    document.addEventListener('keydown', e => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      const f = VNP.pages.flashcards;
      if (e.key === ' ') { e.preventDefault(); f._flip && f._flip(); }
      else if (e.key === '1') f._grade && f._grade(0); else if (e.key === '2') f._grade && f._grade(1); else if (e.key === '3') f._grade && f._grade(2);
    });
    build(false);
  };

  /* ================================================================== cheat sheet */
  VNP.pages.cheatsheet = function (main) {
    main.innerHTML = '';
    main.append(h('header', { class: 'page-head' }, h('p', { class: 'eyebrow', text: 'Reference' }), h('h1', { text: 'Cheat sheet' }),
      h('p', { class: 'lede', text: 'The formulas, rules of thumb and API calls of the whole course, grouped by topic. Use the filter to narrow it down, or print it.' })));
    const search = h('input', { type: 'search', placeholder: 'Filter… e.g. "confidence", "Pipeline", "R²"' });
    const filters = h('div', { class: 'filter-row' }, search);
    const active = new Set();
    const groups = [];
    const body = h('div');
    M.topics.forEach(t => {
      const cs = dataOf(t.id).cheats || []; if (!cs.length) return;
      const chip = h('span', { class: 'chip', text: VNP.topicTag(t), title: t.title, onclick: () => { active.has(t.id) ? active.delete(t.id) : active.add(t.id); chip.classList.toggle('on'); apply(); } });
      filters.append(chip);
      const head = h('div', { class: 'cheat-topic', id: t.id }, h('span', { class: 'chip ' + t.kind, text: VNP.topicLabel(t) }), h('h2', null, h('a', { href: R + t.href, text: t.title, style: { color: 'inherit', textDecoration: 'none' } })));
      const grid = h('div', { class: 'cheat-grid' });
      const cards = cs.map(c => { const el = h('div', { class: 'cheat' }, h('h4', { text: c.title }), h('div', { html: c.html })); el._text = (c.title + ' ' + el.textContent).toLowerCase(); grid.append(el); return el; });
      groups.push({ id: t.id, head, grid, cards }); body.append(head, grid);
    });
    filters.append(h('button', { class: 'btn small no-print', type: 'button', text: '⎙ Print', onclick: () => print() }));
    function apply() {
      const q = search.value.trim().toLowerCase();
      groups.forEach(g => {
        const on = !active.size || active.has(g.id); let any = false;
        g.cards.forEach(c => { const vis = on && (!q || c._text.includes(q)); c.style.display = vis ? '' : 'none'; if (vis) any = true; });
        g.head.style.display = g.grid.style.display = any ? '' : 'none';
      });
    }
    search.addEventListener('input', apply);
    main.append(filters, body);
    if (!groups.length) body.append(h('div', { class: 'empty-note', text: 'No cheat-sheet entries are available yet.' }));
  };

  /* ================================================================== glossary */
  VNP.pages.glossary = function (main) {
    main.innerHTML = '';
    main.classList.remove('wide');
    const all = M.topics.flatMap(t => (dataOf(t.id).glossary || []));
    all.sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
    main.append(h('header', { class: 'page-head' }, h('p', { class: 'eyebrow', text: 'Reference' }), h('h1', { text: 'Glossary' }),
      h('p', { class: 'lede', text: all.length + ' terms from the lectures and exercises. Each one links back to the place where it is explained.' })));
    const search = h('input', { type: 'search', placeholder: 'Search a term or a definition…' });
    main.append(h('div', { class: 'filter-row' }, search));
    const list = h('dl', { class: 'gloss' }); main.append(list);
    const strip = s => s.replace(/<[^>]+>/g, ' ');
    function draw() {
      const q = search.value.trim().toLowerCase(); list.innerHTML = ''; let letter = '';
      const items = all.filter(g => !q || (g.term + ' ' + strip(g.def)).toLowerCase().includes(q));
      if (!items.length) list.append(h('div', { class: 'empty-note', text: 'No terms match.' }));
      items.forEach(g => {
        const L = (g.term[0] || '#').toUpperCase(); const key = /[A-Z]/.test(L) ? L : '#';
        if (key !== letter) { letter = key; list.append(h('div', { class: 'letter', text: key })); }
        const t = VNP.topic(g._topic);
        list.append(h('div', { class: 'entry' }, h('dt', { html: g.term }), h('dd', { html: g.def }), h('a', { class: 'chip ' + t.kind, href: R + t.href + (g.section ? '#' + g.section : ''), text: VNP.topicTag(t) })));
      });
      VNP.enhance(list);
    }
    search.addEventListener('input', draw); draw();
  };
})();
