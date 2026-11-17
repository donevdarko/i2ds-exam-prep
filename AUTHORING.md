# Authoring guide for topic pages

The site is a static, build-free study site for the course *Introduction to Data Science* (FINKI).
Its purpose is **exam preparation**: a student who works through a page and its questions must be
able to answer any exam question on that lecture or exercise.

Every topic consists of exactly two files:

| File | What it holds |
| --- | --- |
| `lectures/<id>.html`, `auditory/<id>.html` or `labs/<id>.html` | The study page: explanations, examples, interactive widgets |
| `assets/data/<id>.js` | Section list, question bank, flashcards, glossary, cheat-sheet blocks |

Shared files (`assets/app.js`, `assets/tools.js`, `assets/style.css`, `assets/manifest.js`, the
root `*.html` pages) provide the chrome, the quiz engine and the practice tools. **Do not edit shared
files.** Topic ids, titles and paths are fixed in `assets/manifest.js`.

A complete, working reference of every component is in `tools/example/page.html` and
`tools/example/data.js`. Read both before writing.

## 1. Page skeleton

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>L3 · Exploratory analysis, statistics and inference — I2DS exam prep</title>
<link rel="stylesheet" href="../assets/style.css">
</head>
<body data-page="l3">
<main class="page">
  <header class="page-head">
    <p class="eyebrow">Lecture 3</p>
    <h1>…</h1>
    <p class="lede">…</p>
  </header>
  <div class="callout key">…what you must know for the exam…</div>

  <section id="s1"><h2>…</h2> … <div class="quiz" data-section="s1"></div></section>
  <section id="s2"><h2>…</h2> … <div class="quiz" data-section="s2"></div></section>
</main>
<script src="../assets/manifest.js"></script>
<script src="../assets/app.js"></script>
<script> VNP.onReady(function () { /* widgets */ }); </script>
</body>
</html>
```

Rules:

- `<body data-page="…">` is the topic id. Sections are **direct children** of `<main class="page">`,
  with ids `s1`, `s2`, … and one `<h2>` each (plain text, no numbering; numbers are added automatically).
  Use `<h3>`/`<h4>` inside a section.
- The runtime adds the top bar, sidebar, table of contents, section numbers, "mark as done" buttons,
  the practice call-to-action and previous/next links. Do not write any of those.
- Every section ends with `<div class="quiz" data-section="sN"></div>`; it renders the questions of
  that section from the data file.
- No external resources (no CDN links, no images from the web, no fonts). Figures are inline SVG.
  The page must work when opened from `file://`.
- Write in English, in a clear teaching voice. Explain *why*, not just *what*.

## 2. Components (all styled already)

| Component | Markup |
| --- | --- |
| Callout | `<div class="callout key|def|example|warn|tip|exam"><strong class="callout-title">Title</strong><p>…</p></div>` |
| Slide reference | `<a class="sref" data-p="12"></a>` or `data-p="12-14"` (PDF page number of the topic's slide deck; leave the element empty). Not available on lab pages. |
| Display formula | `<div class="formula">\[ … \]<span class="cap">what it means</span></div>` |
| Inline math | `\( … \)` (KaTeX). Never use `$…$`. Currency is written as plain `$` or `EUR`. |
| Code | `<pre class="code" data-title="optional title"><code>…</code></pre>`; escape `<`, `>`, `&` as entities. Python is highlighted automatically. For other text add `data-lang="text"` (or `html`, `json`, `sh`). |
| Code output | `<pre class="output">…</pre>` immediately after a code block. |
| Table | `<table class="tbl">` with `<thead>`/`<tbody>`; add class `num` to numeric cells or the table; `compact` for dense tables; cell classes `hi`, `good`, `bad` for highlights. |
| Cards | `<div class="grid2|grid3|grid4"><div class="card"><h4>…</h4>…</div>…</div>` |
| Numbered steps | `<ol class="steps"><li>…</li></ol>` |
| Tabs | `<div class="tabs"><div class="tab" data-tab="Label">…</div>…</div>` |
| Self-check | `<details class="reveal"><summary>Question</summary>…answer…</details>` |
| Exam-style task | `<details class="reveal task"><summary>Task statement</summary>…worked solution…</details>` |
| Figure | `<figure class="fig"><svg viewBox="…" width="…">…</svg><figcaption>…</figcaption></figure>` |
| Chips | `<span class="chip">…</span>` (`good`, `bad` variants) |

SVG figures must use the CSS variables so they work in light and dark mode: text is coloured
automatically; use `var(--c1)` … `var(--c6)` for data colours, `var(--accent)`, `var(--good)`,
`var(--bad)`, `var(--warn)`, `var(--ink)`, `var(--ink-2)`, `var(--ink-3)`, `var(--line)`,
`var(--surface)`, `var(--surface-2)` and the soft backgrounds `var(--accent-soft)`,
`var(--good-soft)`, `var(--bad-soft)`, `var(--warn-soft)`. Never hard-code black, white or hex colours.

## 3. Interactive widgets

A widget is a small in-browser experiment that makes one concept tangible. Use them where moving a
slider teaches more than a paragraph (a threshold, a sample size, a regularisation strength, a
value of k, a temperature …). Markup:

```html
<div class="widget" id="w-clt">
  <div class="widget-title">Central limit theorem: means of samples</div>
  <div class="widget-body">
    <div class="controls">
      <label>Sample size n <input type="range" name="n" min="1" max="100" value="30"> <output data-for="n"></output></label>
      <label>Population <select name="pop"><option value="skew">skewed</option><option value="unif">uniform</option></select></label>
      <label><input type="checkbox" name="normal" checked> overlay the normal curve</label>
      <button class="btn small" type="button" data-action="resample">Resample</button>
    </div>
    <div class="plot-host"></div>
    <div class="readout">
      <div class="stat"><b data-out="se"></b><span>standard error</span></div>
    </div>
    <p class="note">One sentence telling the student what to try and what to notice.</p>
  </div>
</div>
```

JavaScript API (all on the global `VNP`; put the code in one `<script>` at the end of the page,
inside `VNP.onReady(function () { … })`):

```js
// Controls → render. `v` holds the value of every [name] input (numbers for range/number, booleans
// for checkboxes, strings otherwise). `action` is 'init' on first run, the data-action of a clicked
// button, or null on ordinary input. <output data-for="name"> is kept in sync automatically.
VNP.widget('#w-clt', function (v, el, action) { … });

// Fill readouts: every [data-out="key"] inside el. Third argument = decimals.
VNP.out(el, { se: 1.234, verdict: 'reject H0' }, 2);

// SVG plot in data coordinates. Create it ONCE outside the render function, then clear and redraw.
const plot = VNP.plot(el.querySelector('.plot-host'), {
  w: 640, h: 320, x: [0, 10], y: [0, 5], xlabel: 'x', ylabel: 'y',
  xticks: 6, yticks: 5,            // a count, or an explicit array of tick values
  xfmt: v => v + '%', yfmt: …,     // optional tick formatters
  grid: true, axes: true });
plot.clear();                                   // remove all drawn marks
plot.domain({ x: [0, 20], y: [0, 1] });         // change the axes (then redraw the marks)
plot.line([[x, y], …], { color: 'var(--c1)', width: 2, dash: '5 4', opacity: 1 });
plot.fn(x => Math.sin(x), { from: 0, to: 10, n: 240, color: 'var(--c2)' });
plot.dots([[x, y], …], { r: 3.5, color: 'var(--c1)' | (p, i) => colour, opacity: .85, stroke: … });
plot.bars([[x0, x1, height], …], { color: … | (bar, i) => colour, gap: 1, base: 0 });
plot.area([[x, y], …], { color: 'var(--c1)', opacity: .22, base: 0 });   // fill between curve and base
plot.rect(x0, y0, x1, y1, { color, opacity, stroke });
plot.seg(x0, y0, x1, y1, { color, width, dash });
plot.vline(x, { color, label: 'mean' });   plot.hline(y, { color, label });
plot.text(x, y, 'label', { anchor: 'start|middle|end', dx, dy, size, color, weight });
plot.on('click' | 'move' | 'drag', (x, y, event) => { … });   // pointer position in data coordinates
plot.X(v), plot.Y(v), plot.invX(px), plot.invY(px), plot.svg   // low-level access

// Statistics helpers: VNP.stats
sum mean variance(a, ddof=1) sd(a, ddof=1) median quantile(a, p) min max cov corr
linreg(x, y) → {intercept, slope, rss, tss, r2, mse}     linspace(a, b, n)   range(a, b, step)
histogram(a, bins, [lo, hi]) → [[x0, x1, count], …]     (feed straight into plot.bars)
rng(seed) → () => uniform[0,1)     randn(rng)     shuffle(a, rng)     sample(a, n, rng, replace)
normalPdf(x, mu, sd)  normalCdf(x, mu, sd)  normalInv(p)  tPdf(t, df)  tCdf(t, df)  tInv(p, df)
chi2Pdf(x, k)  chi2Cdf(x, k)  erf  lgamma  betaInc  gammaInc

VNP.fmt(number, decimals)   VNP.h(tag, attrs, ...children)   VNP.$(sel, root)   VNP.$$(sel, root)
```

Widget rules:

- Widget ids start with `w-` and are unique. Colours come from the CSS variables (`var(--c1)` …).
- Use a seeded generator (`VNP.stats.rng(7)`) so the first view is reproducible; a "Resample"
  button may draw a new seed.
- A widget may also be plain DOM (a calculator with inputs and a readout, a clickable confusion
  matrix, a step-through of an algorithm, a "classify this case" mini-game). It does not have to
  contain a plot.
- A widget must never throw. Guard divisions by zero and empty arrays. The smoke test drags every
  slider to its minimum and maximum and clicks every button.
- Keep each widget focused on one idea, and say in the `.note` what to try and what to observe.

## 4. Data file

See `tools/example/data.js` for the exact shape. **Write every string with ``String.raw`…` ``** so
that LaTeX backslashes survive (a normal string turns `\frac` into a form feed + `rac`). Inside a
`String.raw` template do not use a backtick or `${`; write code that needs them differently.

```js
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.<id> = {
  sections:  [{ id: 's1', title: 'Same text as the <h2>' }, …],     // same ids and order as the page
  questions: [ … ],
  flashcards: [{ section: 's1', front: String.raw`…`, back: String.raw`…` }, …],
  glossary:  [{ term: 'Standard error', section: 's4', def: String.raw`…` }, …],
  cheats:    [{ title: 'Confidence interval', html: String.raw`…` }, …]
};
```

Question fields common to all types: `id` (`<topic>-q01`, unique, zero-padded), `section`,
`type`, `difficulty` (1 = recall, 2 = understanding, 3 = application / calculation / code reading),
`q` (HTML), optional `code` (shown as a highlighted block; plain text, **not** HTML-escaped), `explain`
(HTML; required except for `open`).

| type | extra fields | notes |
| --- | --- | --- |
| `mc` | `options: [html, …]`, `answer: index` | 4 options normally; options are shuffled on display, so never write "both of the above" or refer to option letters. `keepOrder: true` keeps the order. |
| `multi` | `options`, `answer: [indexes]` | "select all that apply" |
| `tf` | `answer: true|false` | |
| `num` | `answer: number`, `tol` (absolute), `unit` | State the required rounding in the question. Default tolerance is 1%. |
| `fill` | `answers: ['a', 'alt']` or `blanks: [['a','alt'], ['b']]` | Compared case-insensitively with whitespace and a trailing `()` removed. In `code`, mark the blank with `____`. List every acceptable spelling. |
| `order` | `items: [html, …]` in the **correct** order | shuffled on display |
| `match` | `pairs: [[leftHtml, 'right plain text'], …]` | right-hand sides are plain text (they go into a dropdown): no HTML, no math |
| `open` | `model: html` | free-text question with a model answer; the student self-grades. Use for "explain why…" exam questions. |

## 5. Quality bar

Coverage and depth:

- **Cover the whole source.** Every slide (or notebook cell group) must be reflected in the page.
  Do not skip the "small" slides: definitions, tables, examples, numbers, named laws and rules are
  exactly what exams ask. When you finish, walk through the source once more and list what is missing.
- **Be faithful.** Use the lecture's own definitions, notation, running examples and numbers. Do
  not introduce material that contradicts the source. Where you add an explanation the slides only
  hint at, make sure it is standard, correct textbook knowledge.
- **Teach.** For each idea give the intuition, the precise definition or formula, a worked example
  with the lecture's numbers, and the typical mistake. Bullet dumps of the slides are not acceptable.
- Show the important figures of the source as inline SVG or, better, as a widget.
- Verify every number, every "what does this print" answer and every code snippet by actually
  running Python: `/home/darko/Finki/VNP/code/I2DS-26-27/.venv/bin/python` has pandas, numpy,
  scipy, scikit-learn, matplotlib, requests, bs4 (the exact course environment). Never guess an output.

Targets per topic (lectures; auditory and lab pages may be somewhat smaller where the source is smaller):

- 6–9 sections following the structure of the source, the last of which may be a summary /
  exam checklist with mixed exam-style tasks.
- 4–7 widgets on a lecture page, 3–5 on an auditory page, 1–3 on a lab page.
- **45–60 questions**, at least 4 per section, using at least 6 of the 8 types, roughly
  30% difficulty 1, 45% difficulty 2, 25% difficulty 3. Include calculation questions wherever the
  topic has formulas, and code questions (`fill` with a `code` blank, "what does this print",
  "which line leaks") wherever the topic has code. 3–6 `open` questions phrased like written-exam
  questions.
- 30–40 flashcards (one fact each: a definition, a formula, a "when to use", a pitfall).
- Every key term of the source in the glossary (typically 25–45).
- 8–14 cheat-sheet blocks: compact, scannable reference cards (formulas, decision rules, API calls
  with one-line comments). A cheat block may contain `<ul>`, a small `<table class="tbl compact">`,
  `\[ … \]` math and `<pre class="code">`.

Question quality:

- One clearly correct answer; distractors are plausible misconceptions, not jokes.
- The explanation says why the answer is right **and** why the tempting wrong option is wrong.
- No "all of the above / none of the above". Do not test trivia such as slide numbers or author names.
- Ask about understanding and application, not only recall: interpret this output, pick the right
  test, spot the leak, compute the metric, predict what changes when a parameter moves.

## 6. Writing large files

A full page is 60–120 kB. Do not try to emit it in one tool call. Write the skeleton with the first
section, then append the remaining sections one or two at a time with `Edit` (insert before
`</main>`); do the same for the question bank (insert before the closing `]` of `questions`). Keep a
single tool call under about 25 kB of content.

## 7. Verification (required before you report)

```sh
cd /home/darko/Finki/VNP/site
node tools/validate.js <id>            # must print ✓ with no ERROR lines; fix the warnings that apply
/home/darko/Finki/VNP/code/I2DS-26-27/.venv/bin/python tools/smoke.py <dir>/<id>.html --shot <your scratch dir>
```

The smoke test must print `[ok]`, with `emptyWidgets: []`, `katexErrors: []`, `rawMath: 0` and
`overflow: False`. Then **look at the screenshot** (Read the PNG; crop it with Pillow if it is too
tall to read) and fix anything that is cut off, overlapping or unreadable. If KaTeX cannot be loaded
(no network), `katex` will be 0 and `rawMath` large; in that case only check that the math
delimiters are balanced.
