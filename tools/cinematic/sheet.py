"""Tiles the preview stills into one image for a quick look: python3 tools/cinematic/sheet.py"""
import glob, os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
files = sorted(glob.glob(os.path.join(here, "render", "preview_*.png")))
ims = [Image.open(f).convert("RGB") for f in files]
w, h = ims[0].size
sheet = Image.new("RGB", (w * 2 + 8, h * 2 + 8), "magenta")
for i, im in enumerate(ims[:4]):
    sheet.paste(im, ((i % 2) * (w + 8), (i // 2) * (h + 8)))
sheet.save(os.path.join(here, "render", "sheet.png"))
