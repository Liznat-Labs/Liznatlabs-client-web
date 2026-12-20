"""
Turns five high-resolution stills into the pictures used outside the opening film:
the inner page headers and the five process cards on the homepage.

  blender -b -P tools/cinematic/scene.py -- --out tools/cinematic/render/stills \
      --stills 0,0.3,0.48,0.82,1 --width 2160 --height 1215
  python3 tools/cinematic/stills.py

Writes public/cinematic/still-1.webp ... still-5.webp (whole frame) and
public/process/step-1.webp ... step-5.webp (3:2 crop around the part worth seeing).
Other source images can be given as arguments, in order.
"""
import glob
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

# Per step: centre of the crop (x, y) and its width, all as fractions of the frame
CROPS = [(0.66, 0.52, 0.60), (0.66, 0.50, 0.66), (0.665, 0.42, 0.40), (0.66, 0.56, 0.64), (0.67, 0.44, 0.44)]

src = sys.argv[1:] or sorted(glob.glob(os.path.join(HERE, "render", "stills", "preview_*.png")))
if len(src) != len(CROPS):
    raise SystemExit(f"Need {len(CROPS)} stills, found {len(src)}.")

for name in ("cinematic", "process"):
    os.makedirs(os.path.join(ROOT, "public", name), exist_ok=True)

for i, (path, (cx, cy, cw)) in enumerate(zip(src, CROPS), start=1):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    fw = min(1800, w)
    im.resize((fw, round(fw * h / w)), Image.LANCZOS).save(os.path.join(ROOT, "public", "cinematic", f"still-{i}.webp"), "WEBP", quality=84, method=6)
    pw = round(w * cw)
    ph = round(pw * 2 / 3)
    left = min(max(0, round(w * cx - pw / 2)), w - pw)
    top = min(max(0, round(h * cy - ph / 2)), h - ph)
    ow = min(1080, pw)
    im.crop((left, top, left + pw, top + ph)).resize((ow, round(ow * 2 / 3)), Image.LANCZOS).save(os.path.join(ROOT, "public", "process", f"step-{i}.webp"), "WEBP", quality=84, method=6)
print("Stills written to public/cinematic and public/process.")
