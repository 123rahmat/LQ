"""Board pictures (2D layouts and 3D views): a filled 16:10 version for cards (fit) and the whole
board at its own shape for project windows (full=True).

The empty canvas around the board is trimmed, the board is enlarged and centred, and any
space left keeps the picture's own canvas colour, so the board fills its frame.
Results are cached next to the source as <stem>-fit-<hash>.webp."""
import hashlib, io
from PIL import Image, ImageChops, ImageFilter

VERSION = '4'
W, H = 1100, 688
NAVY = (5, 13, 31)          # background of the 3D board views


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
                flat = Image.new('RGB', board.size, NAVY)
                flat.paste(board, mask=board.getchannel('A'))
                board = flat
            board.save(out, 'WEBP', quality=88)
            return '/' + str(out.relative_to(pub))
        # background: the picture's own canvas colour (black for 2D layouts, navy for 3D views)
        if im.mode == 'RGBA':
            col = NAVY
        else:
            px = sorted((im.getpixel(p) for p in ((1, 1), (im.width - 2, 1), (1, im.height - 2), (im.width - 2, im.height - 2))), key=sum)
            col = px[1]
        bg = Image.new('RGB', (W, H), col)
        # the board covers the whole frame: enlarged until no canvas shows, centred, edges trimmed evenly
        s = max(W / board.width, H / board.height)
        fg = board.resize((round(board.width * s), round(board.height * s)), Image.LANCZOS)
        x, y = (fg.width - W) // 2, (fg.height - H) // 2
        fg = fg.crop((x, y, x + W, y + H))
        if fg.mode == 'RGBA':
            bg.paste(fg, (0, 0), fg.getchannel('A'))
        else:
            bg.paste(fg, (0, 0))
        bg.save(out, 'WEBP', quality=88)
    return '/' + str(out.relative_to(pub))
