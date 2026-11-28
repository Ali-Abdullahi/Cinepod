# Turns the source logo (design/CinepodLogo.jpeg) into web assets: removes the flat dark background
# (glows become soft transparency), crops to the logo, and exports logo-full.png + square icon PNGs.
# Usage: python3 -I design/make-logo-assets.py design/CinepodLogo.jpeg <out_dir>
import sys, numpy as np
from PIL import Image
src, outdir = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
bg = np.median(np.concatenate([a[:40, :40].reshape(-1, 3), a[:40, -40:].reshape(-1, 3), a[-40:, :40].reshape(-1, 3), a[-40:, -40:].reshape(-1, 3)]), axis=0)
up = np.where(a >= bg, (a - bg) / (1 - bg), 0).max(axis=2)        # how much light sits on top of the bg
alpha = np.where(up < 0.06, 0, np.clip(up, 0, 1))                  # ignore JPEG noise in the flat bg
safe = np.maximum(alpha, 1e-4)[..., None]
rgb = (a - bg * (1 - safe)) / safe                                  # un-blend the bg so glows stay true color
rgba = np.dstack([np.clip(rgb, 0, 1), alpha])
img = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA')

ys, xs = np.where(alpha > 0.1)
pad = 30
box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, a.shape[1]), min(ys.max() + pad, a.shape[0]))
print('bg', (bg * 255).round(), 'box', box)
full = img.crop(box)
h = 240
full.resize((round(full.width * h / full.height), h), Image.LANCZOS).save(f'{outdir}/logo-full.png', optimize=True)

# Icon only: the circle on the left; find its right edge as the first empty column gap after it.
cols = (alpha[box[1]:box[3], box[0]:box[2]] > 0.1).any(axis=0)
x = int(np.argmax(cols)); 
while x < len(cols) and cols[x]: x += 1
icon = full.crop((0, 0, x + pad, full.height)) if False else img.crop((box[0], box[1], box[0] + x + pad, box[3]))
s = max(icon.size); sq = Image.new('RGBA', (s, s)); sq.paste(icon, ((s - icon.width) // 2, (s - icon.height) // 2))
for n in (64, 180): sq.resize((n, n), Image.LANCZOS).save(f'{outdir}/icon-{n}.png', optimize=True)
