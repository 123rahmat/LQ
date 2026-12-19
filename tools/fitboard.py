"""Board pictures (2D layouts and 3D views): a filled 16:10 version for cards (fit) and the whole
board at its own shape for project windows (full=True).

The empty canvas around the board is trimmed, the board is enlarged and centred, and any
space left keeps the picture's own canvas colour, so the board fills its frame.
Results are cached next to the source as <stem>-fit-<hash>.webp."""
import hashlib, io
from PIL import Image, ImageChops, ImageDraw, ImageFilter

VERSION = '9'
W, H = 1100, 688
NAVY = (5, 13, 31)          # background of the 3D board views


def _lift_canvas(rgb, tol=40):
    """Make the plain drawing canvas around a 2D layout see-through (only canvas joined to the picture's edge)."""
    w, h = rgb.size
    col = sorted((rgb.getpixel(p) for p in ((1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2))), key=sum)[1]
    near = ImageChops.difference(rgb, Image.new('RGB', rgb.size, col)).convert('L').point(lambda v: 255 if v <= tol else 0)
    seeds = [(x, y) for x in range(0, w, 25) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 25) for x in (0, w - 1)]
    for p in seeds:
        if near.getpixel(p) == 255:
            ImageDraw.floodfill(near, p, 128)
    alpha = near.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MaxFilter(3))
    out = rgb.convert('RGBA')
    out.putalpha(alpha)
    return out, col


def _content_box(im):
    if im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 250:
        return im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
    rgb = im.convert('RGB')
    w, h = rgb.size
    mask = None
    for c in {rgb.getpixel(p) for p in ((1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2))}:
        d = ImageChops.difference(rgb, Image.new('RGB', rgb.size, c)).convert('L').point(lambda v: 255 if v > 40 else 0)
        mask = d if mask is None else ImageChops.darker(mask, d)
    mask = mask.filter(ImageFilter.MinFilter(5))       # ignore thin grid lines and specks
    return mask.getbbox()


SENT = (255, 0, 254)


def _lift(rgb, tol):
    """Make the canvas joined to the picture's edge see-through, whatever its colour (several canvases allowed)."""
    w, h = rgb.size
    work = rgb.copy()
    seeds = [(x, y) for x in range(0, w, 12) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 12) for x in (0, w - 1)]
    for p in seeds:
        if work.getpixel(p) != SENT:
            ImageDraw.floodfill(work, p, SENT, thresh=tol)
    m = ImageChops.difference(work, Image.new('RGB', work.size, SENT)).convert('L').point(lambda v: 0 if v == 0 else 255)
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))   # clean, soft edge
    out = rgb.convert('RGBA')
    out.putalpha(m)
    return out


def _backdrop(w, h):
    """One studio backdrop for every board: deep site navy with soft light in the middle."""
    bg = Image.new('RGB', (w, h), (7, 17, 38))
    glow = Image.new('L', (w, h), 0)
    ImageDraw.Draw(glow).ellipse((w * .08, h * .04, w * .92, h * .96), fill=255)
    bg.paste(Image.new('RGB', (w, h), (30, 62, 118)), (0, 0), glow.filter(ImageFilter.GaussianBlur(min(w, h) * .2)))
    return bg


def _place(bg, board, fw, fh):
    w, h = bg.size
    s = min(w * fw / board.width, h * fh / board.height)
    fg = board.resize((round(board.width * s), round(board.height * s)), Image.LANCZOS)
    if s > 1:
        fg = fg.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
    x, y = (w - fg.width) // 2, (h - fg.height) // 2
    a = fg.getchannel('A')
    shadow = Image.new('L', (w, h), 0)
    shadow.paste(a, (x, y + round(h * .025)))
    bg.paste(Image.new('RGB', (w, h), (0, 4, 12)), (0, 0), shadow.filter(ImageFilter.GaussianBlur(h * .03)).point(lambda v: v * 3 // 4))
    bg.paste(fg, (x, y), a)
    return bg


def fit(pub, url, full=False):
    path = pub / url.lstrip('/')
    raw = path.read_bytes()
    tag = 'full' if full else 'fit'
    out = path.with_name('%s-%s-%s.webp' % (path.stem.rsplit('-', 1)[0], tag, hashlib.sha1(raw + VERSION.encode()).hexdigest()[:8]))
    if not out.exists():
        for old in path.parent.glob('%s-%s-*.webp' % (path.stem.rsplit('-', 1)[0], tag)):
            old.unlink()
        im = Image.open(io.BytesIO(raw))
        im = im.convert('RGB')
        if '2d' in path.stem:                     # drop light screenshot strips (rulers, toolbars) at the edges
            g = im.convert('L')
            def light(box):
                return sum(g.crop(box).getdata()) / max(1, (box[2] - box[0]) * (box[3] - box[1])) > 120
            t, b, l, r = 0, im.height, 0, im.width
            while t < b // 4 and light((0, t, im.width, t + 1)): t += 1
            while b > im.height * 3 // 4 and light((0, b - 1, im.width, b)): b -= 1
            while l < r // 4 and light((l, 0, l + 1, im.height)): l += 1
            while r > im.width * 3 // 4 and light((r - 1, 0, r, im.height)): r -= 1
            if t: t += 3
            im = im.crop((l, t, r, b))
        im = _lift(im, 26 if '2d' in path.stem else 14)
        board = im.crop(im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox() or (0, 0) + im.size)
        if board.width / board.height < .8:       # a tall board is turned sideways to match the wide frame
            board = board.transpose(Image.ROTATE_90)
        if full:                                  # project window: whole board at its own shape, same backdrop
            pw, ph = round(board.width * 1.12), round(board.height * 1.14)
            sc = 1400 / max(pw, ph)
            pw, ph = round(pw * sc), round(ph * sc)
            _place(_backdrop(pw, ph), board, 1 / 1.12, 1 / 1.14).save(out, 'WEBP', quality=88)
        else:
            _place(_backdrop(W, H), board, .86, .82).save(out, 'WEBP', quality=88)
    return '/' + str(out.relative_to(pub))
