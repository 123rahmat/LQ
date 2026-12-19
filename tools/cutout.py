"""Cut the plain background out of a product render, so the product can sit on the site's own background.

cut(path) returns the served path of a transparent .webp next to the original (made once, then reused),
or None when the picture has no plain background (a photo scene, for example).
"""
import hashlib, pathlib
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

VERSION = '7'          # change to remake every cut-out
MAG = (255, 0, 255)
# renders whose background brightens towards the middle need a wider fill
TUNE = {'smta': 72, 'nema23a': 64}


def border(a):
    return np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])


def components(mask, step=2):
    """Label 4-connected regions of a boolean mask (on a half-size grid); returns (labels, sizes)."""
    small = mask[::step, ::step]
    h, w = small.shape
    lab = np.zeros((h, w), np.int32)
    sizes = [0]
    n = 0
    for y0 in range(h):
        row = small[y0]
        for x0 in np.nonzero(row & (lab[y0] == 0))[0]:
            if lab[y0, x0]:
                continue
            n += 1
            q = deque([(y0, x0)])
            lab[y0, x0] = n
            size = 0
            while q:
                y, x = q.popleft()
                size += 1
                for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= yy < h and 0 <= xx < w and small[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n
                        q.append((yy, xx))
            sizes.append(size)
    big = np.kron(lab, np.ones((step, step), np.int32))[:mask.shape[0], :mask.shape[1]]
    return big, np.array(sizes)


def cut(pub, src):
    path = pub / src.lstrip('/')
    raw = path.read_bytes()
    out = path.with_name('%s-cut-%s.webp' % (path.stem.rsplit('-', 1)[0], hashlib.sha1(raw + VERSION.encode()).hexdigest()[:8]))
    served = '/' + str(out.relative_to(pub))
    if out.exists():
        return served
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    edge = border(a)
    lum = edge.mean(axis=1)
    if lum.std() > 22:                      # not a plain background
        return None
    col = edge.mean(axis=0)
    light = col.mean() > 128
    th = TUNE.get(path.stem.rsplit('-', 1)[0], 34 if light else 28)
    # 1. background reachable from the border (follows soft gradients)
    work = im.copy()
    h, w = a.shape[:2]
    for x in list(range(0, w, 16)) + [w - 1]:
        for y in (0, h - 1):
            if work.getpixel((x, y)) != MAG:
                ImageDraw.floodfill(work, (x, y), MAG, thresh=th)
    for y in list(range(0, h, 16)) + [h - 1]:
        for x in (0, w - 1):
            if work.getpixel((x, y)) != MAG:
                ImageDraw.floodfill(work, (x, y), MAG, thresh=th)
    bg = np.all(np.asarray(work) == MAG, axis=2)
    # 2. pockets of background enclosed by the product (between handles, inside frames)
    near = np.abs(a - col).max(axis=2) < 12
    lab, sizes = components(near & ~bg)
    pocket = np.isin(lab, np.nonzero(sizes > h * w * 0.002 / 4)[0][1:]) if len(sizes) > 1 else np.zeros_like(bg)
    bg |= pocket
    # 3. drop specks and stray shadow bits: keep only sizeable pieces of the product
    lab, sizes = components(~bg)
    keep = np.nonzero(sizes > max(sizes[1:].max() * 0.04, h * w * 0.0015 / 4))[0] if len(sizes) > 1 else []
    fg = np.isin(lab, [k for k in keep if k])
    mask = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    rgba = im.convert('RGBA')
    rgba.putalpha(mask)
    box = mask.point(lambda v: 255 if v > 8 else 0).getbbox()
    if box:                                  # trim to the product, with a little air
        pad = int(max(w, h) * 0.015)
        box = (max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(h, box[3] + pad))
        rgba = rgba.crop(box)
    for old in path.parent.glob('%s-cut-*.webp' % path.stem.rsplit('-', 1)[0]):
        old.unlink()
    rgba.save(out, 'WEBP', quality=86, method=6)
    return served
