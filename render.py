# Renders posts/<date>/carousel.json to slide-1.jpg ... slide-N.jpg (1080x1350, JPEG for Instagram).
# Usage: python -I render.py posts/<date>/carousel.json
# Needs: pip install playwright && python -m playwright install chromium
import html, json, pathlib, sys
from playwright.sync_api import sync_playwright

src = pathlib.Path(sys.argv[1]).resolve()
out = src.parent
data = json.loads(src.read_text(encoding="utf-8"))
root = pathlib.Path(__file__).resolve().parent
icon = (root / "assets" / "icon.svg").read_text(encoding="utf-8")
slides = data["slides"]
N = len(slides)
e = lambda s: html.escape(s or "")

# the vein: the logo's motif, a line that wanders and then runs straight into a brass square
VEIN = ('<svg class="vein" viewBox="0 0 1080 240" aria-hidden="true">'
        '<path d="M-10 170 C120 150 190 70 330 96 S520 190 660 120 S820 60 904 60 L986 60" '
        'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
        '<rect x="986" y="51" width="18" height="18" fill="#B08D57"/></svg>')

def slide(i, s):
    k = s.get("kind", "point")
    foot = f'<div class="foot"><span>De Castro &amp; Co.</span><span>{i+1} / {N}</span></div>'
    if k == "cover":
        return (f'<section class="s cover"><div class="top"><span class="px"></span>{e(s.get("kicker"))}</div>'
                f'<div class="fit"><h1>{e(s["title"])}</h1>' + (f'<p>{e(s.get("body"))}</p>' if s.get("body") else "") +
                f'</div>{VEIN}{foot}</section>')
    if k == "end":
        return (f'<section class="s end"><div class="mark">{icon}</div>'
                f'<div class="fit"><h2>{e(s["title"])}</h2>' + (f'<p>{e(s.get("body"))}</p>' if s.get("body") else "") +
                f'<div class="url">stonesbyelias.com</div></div>{foot}</section>')
    return (f'<section class="s point"><div class="n">{e(s.get("n", f"{i:02d}"))}</div>'
            f'<div class="fit"><h2>{e(s["title"])}</h2><p>{e(s.get("body"))}</p></div>{foot}</section>')

CSS = """
:root{--ground:#F2EEE7;--paper:#F8F6F1;--ink:#1C1B19;--muted:#5E5A52;--rule:#D9D2C5;--brass:#B08D57;--brass-ink:#7F6334}
*{box-sizing:border-box;margin:0}
body{background:#333;display:flex;flex-direction:column;gap:30px;padding:30px;font-family:Geist,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1080px;height:1350px;overflow:hidden;background:var(--ground);color:var(--ink);padding:120px 96px 0}
.fit{position:absolute;left:96px;right:96px;bottom:250px;max-height:820px}
h1{font:500 104px/1.0 Geist,sans-serif;letter-spacing:-.045em;text-wrap:balance}
h2{font:500 76px/1.04 Geist,sans-serif;letter-spacing:-.04em;text-wrap:balance}
p{margin-top:34px;font:400 38px/1.42 Geist,sans-serif;color:var(--muted);text-wrap:pretty;max-width:27ch}
.top{display:flex;align-items:center;gap:18px;font:500 26px/1 Geist,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.px{display:inline-block;width:16px;height:16px;background:var(--brass)}
.vein{position:absolute;left:0;top:330px;width:1080px;height:240px;color:var(--ink);opacity:.85}
.foot{position:absolute;left:96px;right:96px;bottom:110px;display:flex;justify-content:space-between;padding-top:26px;border-top:1px solid var(--rule);font:500 24px/1 Geist,sans-serif;letter-spacing:.04em;color:var(--muted)}
.point .n{font:500 150px/1 Geist,sans-serif;letter-spacing:-.05em;color:var(--brass)}
.point .fit{bottom:250px}
.end{background:var(--ink);color:var(--ground)}
.end p{color:#C9C2B6}
.end .foot{border-top-color:#3A3833;color:#9F988C}
.end .mark{width:150px;height:150px;outline:1px solid #3A3833}
.end .mark svg{width:100%;height:100%;display:block}
.url{margin-top:50px;font:500 30px/1 Geist,sans-serif;letter-spacing:.02em;color:var(--brass)}
"""

# shrink a slide's text until it fits (never below 60%)
FIT = """
document.querySelectorAll('.fit').forEach(f=>{let k=1;const els=[...f.querySelectorAll('h1,h2,p')];
 const base=els.map(x=>parseFloat(getComputedStyle(x).fontSize));
 while(f.scrollHeight>820&&k>.6){k-=.04;els.forEach((x,i)=>x.style.fontSize=(base[i]*k)+'px')}
 f.dataset.scale=k.toFixed(2)});
"""

page = ('<!doctype html><html><head><meta charset="utf-8">'
        '<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&display=swap" rel="stylesheet">'
        f'<style>{CSS}</style></head><body>' + "".join(slide(i, s) for i, s in enumerate(slides)) + '</body></html>')
(out / "slides.html").write_text(page, encoding="utf-8")

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 1500}, device_scale_factor=1)
    pg.goto((out / "slides.html").as_uri())
    try:
        pg.wait_for_load_state("networkidle", timeout=15000)
    except Exception:
        pass
    pg.evaluate("document.fonts.ready")
    geist = pg.evaluate("document.fonts.check('500 40px Geist')")
    pg.evaluate(FIT)
    scales = pg.evaluate("[...document.querySelectorAll('.fit')].map(f=>+f.dataset.scale)")
    for i in range(N):
        pg.locator("section.s").nth(i).screenshot(path=str(out / f"slide-{i+1}.jpg"), type="jpeg", quality=92)
    b.close()
print(json.dumps({"slides": N, "geist_font_loaded": geist, "text_scale": scales}))
if not geist:
    print("WARNING: Geist did not load; slides used a fallback font", file=sys.stderr)
