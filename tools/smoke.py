"""Opens site pages in headless Chromium and reports JavaScript errors.

Usage (from anywhere):
    /home/darko/Finki/VNP/code/I2DS-26-27/.venv/bin/python /home/darko/Finki/VNP/site/tools/smoke.py lectures/l3.html [more pages] [--shot DIR] [--dark] [--jobs N]

For every page it prints console errors, uncaught exceptions, the number of sections, widgets and
rendered questions, whether every widget contains a drawn plot, and (with --shot) saves a full-page PNG.
Pages are checked N at a time (default 4) and reported in the order given.
It also drags every range slider and clicks every widget button once to catch errors in handlers.
"""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

SITE = Path(__file__).resolve().parent.parent


async def check(ctx, rel: str, shot_dir, dark: bool) -> tuple[bool, list[str]]:
    """Checks one page; returns whether it passed and the lines to print."""
    lines = []
    page = await ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(f"uncaught: {e}"))
    page.on(
        "console",
        lambda m: errors.append(f"console.{m.type}: {m.text}")
        if m.type == "error" and "ERR_INTERNET_DISCONNECTED" not in m.text and "net::" not in m.text
        else None,
    )
    await page.goto((SITE / rel).as_uri())
    try:
        await page.wait_for_function("window.VNP && window.VNP.ready", timeout=15000)
    except Exception:
        errors.append("VNP.ready never became true (boot failed)")
    await page.wait_for_timeout(1200)
    info = await page.evaluate(
        """() => {
          const ws = [...document.querySelectorAll('.widget')];
          return {
            sections: document.querySelectorAll('main.page > section[id]').length,
            widgets: ws.length,
            emptyWidgets: ws.filter(w => !w.querySelector('svg, canvas, table, .readout, output')).map(w => w.id || '(no id)'),
            questions: document.querySelectorAll('.q').length,
            katex: document.querySelectorAll('.katex').length,
            katexErrors: [...document.querySelectorAll('.katex-error')].slice(0, 8).map(e => e.textContent.slice(0, 80)),
            rawMath: (document.querySelector('main.page').innerText.match(/\\\\\\(|\\\\\\[|\\\\frac|\\\\hat/g) || []).length,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
            wide: [...document.querySelectorAll('main.page *')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 4 && !e.closest('.table-wrap, pre, .katex, .katex-display, .formula, svg')).slice(0, 5).map(e => e.tagName + '.' + e.className),
          };
        }"""
    )
    # exercise the widgets
    await page.evaluate(
        """() => {
          document.querySelectorAll('.widget input[type=range]').forEach(r => {
            for (const f of [0, 1, 0.5]) { r.value = +r.min + f * (+r.max - +r.min); r.dispatchEvent(new Event('input', {bubbles: true})); }
          });
          document.querySelectorAll('.widget select').forEach(s => { [...s.options].forEach((o, i) => { s.selectedIndex = i; s.dispatchEvent(new Event('input', {bubbles: true})); }); s.selectedIndex = 0; s.dispatchEvent(new Event('input', {bubbles: true})); });
          document.querySelectorAll('.widget input[type=checkbox]').forEach(c => { c.click(); c.click(); });
          document.querySelectorAll('.widget button').forEach(b => { try { b.click(); } catch (e) {} });
        }"""
    )
    await page.wait_for_timeout(400)
    status = "FAIL" if errors or info["katexErrors"] else "ok"
    lines.append(f"[{status}] {rel}: {info}")
    for e in errors[:15]:
        lines.append("    " + e)
    if shot_dir:
        out = shot_dir / (rel.replace("/", "_").replace(".html", "") + ("-dark" if dark else "") + ".png")
        try:
            await page.screenshot(path=str(out), full_page=True, timeout=60000)
        except Exception as e:  # very tall pages can exceed the renderer limit
            await page.screenshot(path=str(out))
            lines.append(f"    full-page screenshot failed ({type(e).__name__}); saved the viewport only")
        lines.append(f"    screenshot: {out}")
    await page.close()
    return status == "ok", lines


async def main() -> int:
    args = sys.argv[1:]
    shot_dir = None
    dark = "--dark" in args
    if "--shot" in args:
        i = args.index("--shot")
        shot_dir = Path(args[i + 1])
        shot_dir.mkdir(parents=True, exist_ok=True)
        del args[i : i + 2]
    jobs = 4
    if "--jobs" in args:
        i = args.index("--jobs")
        jobs = max(1, int(args[i + 1]))
        del args[i : i + 2]
    pages = [a for a in args if not a.startswith("--")]
    bad = 0
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1400, "height": 900}, color_scheme="dark" if dark else "light")
        slots = asyncio.Semaphore(jobs)

        async def limited(rel):
            async with slots:
                return await check(ctx, rel, shot_dir, dark)

        for task in [asyncio.create_task(limited(rel)) for rel in pages]:
            ok, lines = await task
            bad += not ok
            print("\n".join(lines), flush=True)
        await browser.close()
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
