# I2DS exam prep

An interactive study website for the course **Introduction to Data Science** (FINKI). It covers
all five lectures, the five auditory exercises and the two labs, with:

- study notes for every topic, with interactive demos (sliders, simulations, mini-games);
- a quiz after every section (869 questions in total, with explanations);
- an **exam simulator** (timed or practice mode, filter by topic, difficulty, or questions you missed);
- **flashcards** with spaced repetition, a printable **cheat sheet** and a searchable **glossary**;
- a dashboard with your progress and weak spots.

It is a static site: plain HTML, CSS and JavaScript, no build step and no dependencies.
Progress is saved in your browser (localStorage).

## Running it

### Option 1: open the file

Download or clone the repository and open `index.html` in a browser.

```bash
git clone https://github.com/donevdarko/i2ds-exam-prep.git
cd i2ds-exam-prep
xdg-open index.html      # Linux; on macOS use `open index.html`, on Windows `start index.html`
```

### Option 2: a local web server (recommended)

Some browsers restrict pages opened from `file://`. Serving the folder avoids that:

```bash
cd i2ds-exam-prep
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Stop the server with `Ctrl+C`.

### Option 3: GitHub Pages

In the repository settings, go to **Pages**, set the source to the `main` branch and the root folder.
The site will be served at `https://<user>.github.io/i2ds-exam-prep/`.

## Theme and radio

The site wears a GTA VI–inspired theme (`assets/gta6.css`, `assets/gta6.js`, loaded by `app.js`): a sunset / neon
palette for both light and dark mode, a car that drives along the bottom road as you scroll, scroll reveals,
a Three.js "night drive" scene on the dashboard and a "mission passed" banner when you mark a section done.
GSAP, Three.js and the fonts come from public CDNs; without them the site still works, just plainer.
Animations are switched off when the system asks for reduced motion.

The **Neon FM** player (bottom right) plays YouTube embeds. It starts with Rockstar's official GTA VI trailers;
paste any YouTube or YouTube Music playlist link (for example the official soundtrack) into it to switch.
The track and position are remembered, so it carries on when you open another page (if the browser blocks
autoplay, tap "keep the radio playing"). YouTube embeds do not work from `file://`, so serve the folder.

## Notes

- **Formulas** are rendered with KaTeX loaded from a CDN, so they need an internet connection.
  Offline, formulas appear as raw LaTeX; everything else works.
- **Slide links** (the small "slide N" chips) point to the course PDFs, which are not included in
  this repository. They work only if the course material sits next to this folder in the original
  layout (`../lecture/current/` and `../code/I2DS-26-27/`).
- To reset your progress, use "Reset all progress" at the bottom of the dashboard.

## Structure

| Path | Contents |
| --- | --- |
| `index.html` | Dashboard |
| `lectures/`, `auditory/`, `labs/` | Topic pages |
| `exam.html`, `flashcards.html`, `cheatsheet.html`, `glossary.html` | Practice tools |
| `assets/data/<topic>.js` | Questions, flashcards, glossary and cheat-sheet entries per topic |
| `assets/app.js`, `assets/tools.js`, `assets/style.css` | Shared runtime and styles |
| `AUTHORING.md`, `tools/` | Authoring guide, validator (`node tools/validate.js`) and smoke test |
