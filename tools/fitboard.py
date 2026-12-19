"""Board pictures (2D layouts and 3D views): a filled 16:10 version for cards (fit) and the whole
board at its own shape for project windows (full=True).

The empty canvas around the board is trimmed, the board is enlarged and centred, and any
space left keeps the picture's own canvas colour, so the board fills its frame.
Results are cached next to the source as <stem>-fit-<hash>.webp."""
import hashlib, io
from PIL import Image, ImageChops, ImageDraw, ImageFilter

VERSION = '7'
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


def fit(pub, url, full=False):
    path = pub / url.lstrip('/')
    raw = path.read_bytes()
    tag = 'full' if full else 'fit'
    out = path.with_name('%s-%s-%s.webp' % (path.stem.rsplit('-', 1)[0], tag, hashlib.sha1(raw + VERSION.encode()).hexdigest()[:8]))
    if not out.exists():
        for old in path.parent.glob('%s-%s-*.webp' % (path.stem.rsplit('-', 1)[0], tag)):
            old.unlink()
        im = Image.open(io.BytesIO(raw))
        im = im.convert('RGBA') if 'A' in im.getbands() else im.convert('RGB')
        canvas = NAVY
        if im.mode == 'RGB' and '2d' in path.stem:   # 2D layouts only: their plain drawing canvas
            im, canvas = _lift_canvas(im)
        elif im.mode == 'RGB':
            canvas = sorted((im.getpixel(p) for p in ((1, 1), (im.width - 2, 1), (1, im.height - 2), (im.width - 2, im.height - 2))), key=sum)[1]
        box = _content_box(im) or (0, 0) + im.size
        pad = int(max(box[2] - box[0], box[3] - box[1]) * .01)
        box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
        board = im.crop(box)
        if board.width / board.height < .8:       # a tall layout is turned sideways to match the wide frame
            board = board.transpose(Image.ROTATE_90)
        if board.mode == 'RGBA':
            flat = Image.new('RGB', board.size, NAVY)
            flat.paste(board, mask=board.getchannel('A'))
        else:
            flat = board
        if full:                                  # whole board at its own shape, for the project window
            if board.mode == 'RGBA':
                flat = Image.new('RGB', board.size, canvas)
                flat.paste(board, mask=board.getchannel('A'))
                board = flat
            board.save(out, 'WEBP', quality=88)
            return '/' + str(out.relative_to(pub))
        # background colour: the picture's own canvas (black for 2D layouts, navy for 3D views)
        col = canvas
        ratio = board.width / board.height
        if abs(ratio / (W / H) - 1) <= .1:
            # nearly the frame's shape: the board covers the whole frame, edges trimmed evenly
            s = max(W / board.width, H / board.height)
            fg = board.resize((round(board.width * s), round(board.height * s)), Image.LANCZOS)
            x, y = (fg.width - W) // 2, (fg.height - H) // 2
            fg = fg.crop((x, y, x + W, y + H))
            bg = Image.new('RGB', (W, H), col)
            bg.paste(fg, (0, 0), fg.getchannel('A') if fg.mode == 'RGBA' else None)
        else:
            # another shape: the whole board, large, on a softly lit backdrop of its own colour with a shadow
            lit = tuple(min(255, c + 34) for c in col)
            bg = Image.new('RGB', (W, H), col)
            glow = Image.new('L', (W, H), 0)
            ImageDraw.Draw(glow).ellipse((W * .05, H * .02, W * .95, H * .98), fill=255)
            bg.paste(Image.new('RGB', (W, H), lit), (0, 0), glow.filter(ImageFilter.GaussianBlur(120)))
            s = min(W * .9 / board.width, H * .88 / board.height)
            fg = board.resize((round(board.width * s), round(board.height * s)), Image.LANCZOS)
            if s > 1:
                fg = fg.filter(ImageFilter.UnsharpMask(radius=1.4, percent=90, threshold=2))
            x, y = (W - fg.width) // 2, (H - fg.height) // 2
            shadow = Image.new('L', (W, H), 0)
            sm = fg.getchannel('A') if fg.mode == 'RGBA' else Image.new('L', fg.size, 255)
            shadow.paste(sm, (x, y + 14))
            bg.paste(Image.new('RGB', (W, H), (0, 0, 0)), (0, 0), shadow.filter(ImageFilter.GaussianBlur(18)).point(lambda v: v * 7 // 10))
            bg.paste(fg, (x, y), fg.getchannel('A') if fg.mode == 'RGBA' else None)
        bg.save(out, 'WEBP', quality=88)
    return '/' + str(out.relative_to(pub))
