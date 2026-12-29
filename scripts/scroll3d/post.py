"""Finish rendered frames: bloom on bright areas, soft vignette, WebP encode.
usage: post.py SRC_DIR DST_DIR [--width W] [--quality Q] [--bloom S] [--vignette V] [--silver S]"""
import argparse, glob, os
import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("dst")
ap.add_argument("--width", type=int, default=0)
ap.add_argument("--quality", type=int, default=72)
ap.add_argument("--bloom", type=float, default=0.0)
ap.add_argument("--vignette", type=float, default=0.0)
ap.add_argument("--silver", type=float, default=0.0, help="turn bright blue light into silver, 0..1; the dark navy stays")
ap.add_argument("--only", default="")
a = ap.parse_args()
os.makedirs(a.dst, exist_ok=True)
files = sorted(glob.glob(os.path.join(a.src, "*.png")))
if a.only:
    keep = set(a.only.split(","))
    files = [f for f in files if os.path.basename(f)[:4] in keep]
SILVER_AT = [0, 0.127, 0.3, 0.5, 0.75, 1]
SILVER = np.array([[0, 0, 0], [7, 22, 48], [40, 58, 90], [112, 128, 152], [178, 190, 207], [240, 244, 250]]) / 255
vig = None
total = 0
for f in files:
    out = os.path.join(a.dst, os.path.basename(f)[:-4] + ".webp")
    im = Image.open(f).convert("RGB")
    if a.width and im.width != a.width:
        im = im.resize((a.width, round(im.height * a.width / im.width)), Image.LANCZOS)
    if a.bloom or a.vignette or a.silver:
        x = np.asarray(im).astype(np.float32) / 255.0
        if a.silver:
            # blues and cyans go onto one navy-to-silver scale; greens and warm colours stay
            v = 0.45 * x.max(axis=2) + 0.55 * (x @ np.array([0.21, 0.72, 0.07], np.float32))
            ramp = np.stack([np.interp(v, SILVER_AT, c) for c in SILVER.T], axis=2).astype(np.float32)
            blue = np.clip((x[..., 2] - x[..., 0]) / 0.03, 0, 1) * np.clip((x[..., 2] - 0.8 * x[..., 1]) / 0.02, 0, 1)
            k = (a.silver * blue)[..., None]
            x = x * (1 - k) + ramp * k
        if a.bloom:
            lum = x.max(axis=2, keepdims=True)
            bright = np.clip((lum - 0.62) / 0.38, 0, 1) ** 1.5 * x
            b = Image.fromarray((bright * 255).astype(np.uint8))
            small = b.resize((b.width // 4, b.height // 4), Image.BILINEAR)
            g1 = np.asarray(small.filter(ImageFilter.GaussianBlur(im.width / 220)).resize(im.size, Image.BILINEAR)).astype(np.float32) / 255
            g2 = np.asarray(small.filter(ImageFilter.GaussianBlur(im.width / 70)).resize(im.size, Image.BILINEAR)).astype(np.float32) / 255
            glow = g1 * 0.6 + g2 * 0.9
            x = 1 - (1 - x) * (1 - np.clip(glow * a.bloom, 0, 1))  # screen blend
        if a.vignette:
            if vig is None or vig.shape[:2] != x.shape[:2]:
                h, w = x.shape[:2]
                yy, xx = np.mgrid[0:h, 0:w]
                d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
                vig = (1 - a.vignette * np.clip((d - 0.35) / 0.65, 0, 1) ** 1.6)[..., None]
            x = x * vig
        im = Image.fromarray((np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8))
    im.save(out, "WEBP", quality=a.quality, method=6)
    total += os.path.getsize(out)
print(f"{len(files)} frames, {total/1024/1024:.2f} MB, avg {total/max(1,len(files))/1024:.0f} KB")
