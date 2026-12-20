"""
Turns the rendered PNG frames into the web image sequence and switches the site over to it.

  python3 tools/cinematic/encode.py

Reads tools/cinematic/render/f0001.png ..., writes
  public/cinematic/desktop/f000.webp ...   (the render's own size, at most 1600 wide)
  public/cinematic/mobile/f000.webp  ...   (square crop around the module; the player fades its top and bottom edges)
and sets journey.frames.count in src/content/site.ts. Needs Pillow with WebP support.
"""
import glob
import os
import re

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FOCUS_X = 0.66   # where the module sits across the frame; matches journey.frames.focusX

frames = sorted(glob.glob(os.path.join(HERE, "render", "f[0-9]*.png")))
if not frames:
    raise SystemExit("No frames found in tools/cinematic/render. Run scene.py first.")

for name in ("desktop", "mobile"):
    os.makedirs(os.path.join(ROOT, "public", "cinematic", name), exist_ok=True)

total = 0
for i, path in enumerate(frames):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    d = os.path.join(ROOT, "public", "cinematic", "desktop", f"f{i:03d}.webp")
    dw = min(1600, w)   # never enlarge the render
    im.resize((dw, round(dw * h / w)), Image.LANCZOS).save(d, "WEBP", quality=84, method=6)
    # Square crop centred on the module, so the whole module fits a phone's width
    cw = h
    left = min(max(0, round(w * FOCUS_X - cw / 2)), w - cw)
    m = os.path.join(ROOT, "public", "cinematic", "mobile", f"f{i:03d}.webp")
    ms = min(900, h)
    im.crop((left, 0, left + cw, h)).resize((ms, ms), Image.LANCZOS).save(m, "WEBP", quality=80, method=6)
    total += os.path.getsize(d)

site = os.path.join(ROOT, "src", "content", "site.ts")
src = open(site).read()
src, n = re.subn(r"frames: \{ count: \d+,", f"frames: {{ count: {len(frames)},", src)
if n != 1:
    raise SystemExit("Could not find journey.frames.count in src/content/site.ts")
open(site, "w").write(src)
print(f"{len(frames)} frames encoded. Desktop set is {total / 1e6:.1f} MB. Site now plays the film.")
