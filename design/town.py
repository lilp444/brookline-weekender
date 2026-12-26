"""Builds town.js: a drawn-up outline of Brookline, the smooth band the letters sit in, the lines around it and the letterforms.
Run only when the outline or the fonts change:  python3 design/town.py Anton.ttf Archivo62Black.ttf Archivo75Black.ttf ... (narrow to wide)
Needs fonttools, shapely, scipy. Boundary: US Census Bureau (public domain). Fonts: SIL Open Font License."""
import json, math, pathlib, sys
import numpy as np
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from shapely import affinity
from shapely.geometry import LineString, Polygon

ROOT = pathlib.Path(__file__).resolve().parent.parent
RISE = 45                 # the town leans this far, so the letters do too
INSET = 19                # letters keep this distance from the town line
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&'.-$"

ring = json.loads((ROOT / 'design/brookline-boundary.json').read_text())['features'][0]['geometry']['coordinates'][0]
k = math.cos(math.radians(42.325))
P = Polygon([(x * k, -y) for x, y in ring])
a, b, c, d = P.bounds
s = 1000 / (d - b)
P = affinity.scale(affinity.translate(P, -a, -b), s, s, origin=(0, 0))
# drop notches a printer could not hold, keep every real corner
P = P.buffer(11, join_style=2).buffer(-24, join_style=2).buffer(13, join_style=2)
if P.geom_type != 'Polygon': P = max(P.geoms, key=lambda g: g.area)
P = Polygon(P.exterior).simplify(8)
# the last few by hand: three saw-toothed runs of house lots become one clean step each
def tidy(pts, drop, add):
    out = [q for q in pts if not any(math.dist(q, z) < 6 for z in drop)]
    for after, new in add:
        i = min(range(len(out)), key=lambda j: math.dist(out[j], after)); out.insert(i + 1, new)
    return out
pts = tidy(list(P.exterior.coords)[:-1], [(416, 236), (429, 250), (390, 262), (396, 280), (362, 291), (375, 301), (875, 282), (882, 271), (871, 254), (115, 544)],
           [((435, 219), (424, 252)), ((424, 252), (386, 266)), ((386, 266), (375, 300)), ((888, 289), (870, 262))])
P = Polygon(pts)
fmt = lambda pts: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + 'Z'

# the two long sides, measured in a frame where the town lies flat, then one calm curve just inside each
o = P.centroid
Q = affinity.rotate(P.buffer(-INSET, join_style=2), RISE, origin=o)
if Q.geom_type != 'Polygon': Q = max(Q.geoms, key=lambda g: g.area)
x0, y0, x1, y1 = Q.bounds
xs = np.linspace(x0 + .5, x1 - .5, 900)
top, bot = map(np.array, zip(*[(lambda g: (g[1], g[3]))(Q.intersection(LineString([(x, y0 - 9), (x, y1 + 9)])).bounds) for x in xs]))
h = bot - top
i0, i1 = np.where(h > h.max() * .93)[0][0], np.where(h > h.max() * .56)[0][-1]
X, A, B = xs[i0:i1 + 1], top[i0:i1 + 1], bot[i0:i1 + 1]
u = np.linspace(-1, 1, len(X))
def inside(v, side, deg=3):
    """the smoothest cubic that hugs v from the inside: refit, pulling in wherever it would cross the line"""
    from scipy.optimize import linprog
    V = np.vander(u, deg + 1)
    g = side                       # +1: curve must stay below the top edge (larger y); -1: above the bottom edge
    r = linprog((g * V).sum(0), A_ub=-g * V, b_ub=-g * v, bounds=[(None, None)] * (deg + 1))
    return r.x
ct, cb = inside(A, 1), inside(B, -1)
n = 80
U = np.linspace(-1, 1, n)
use, ttop, tbot = np.interp(U, u, X), np.polyval(ct, U), np.polyval(cb, U)

def letter_n(n, hh):
    """two straight stems and one straight diagonal of the same weight: the fonts' own N has ink traps that show at poster size"""
    from scipy.optimize import brentq
    xs_ = [v for q in n for v in q[1::2]]; l, w = min(xs_), max(xs_) - min(xs_)
    hx = sorted({q[1] for q in hh}); H = max(q[2] for q in hh); st = hx[1] - hx[0]; d_ = st * 1.08
    m = brentq(lambda m: (H - (w - 2 * d_) * m) / math.hypot(1, m) - st * .96, 0, H / max(w - 2 * d_, 1))
    y = H - (w - st - d_) * m
    q = [(0, 0), (0, H), (d_, H), (w - st, y), (w - st, H), (w, H), (w, 0), (w - d_, 0), (st, H - y), (st, 0)]
    return [[1 if i else 0, round(l + a_), round(b_)] for i, (a_, b_) in enumerate(q)]

def glyphs(path):
    f = TTFont(path); gs = f.getGlyphSet(); cm = f.getBestCmap(); w = 1000 / f['head'].unitsPerEm; out = {}
    for ch in CHARS:
        pen = DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(pen); segs = []
        r = lambda p: [round(p[0] * w), round(p[1] * w)]
        for op, pts in pen.value:
            if op == 'moveTo': segs.append([0, *r(pts[0])])
            elif op == 'lineTo': segs.append([1, *r(pts[0])])
            elif op == 'qCurveTo':
                off, end = pts[:-1], pts[-1]
                for i, p in enumerate(off):
                    e = end if i == len(off) - 1 else ((p[0] + off[i + 1][0]) / 2, (p[1] + off[i + 1][1]) / 2)
                    segs.append([2, *r(p), *r(e)])
        if ch == 'G' and f['head'].unitsPerEm == 2048 and segs[-4][:2] == [1, 455]:
            segs[-4:] = [[1, 455, 215], [2, 455, -8, 235, -8]]   # Anton's G has a spur that turns into a nick when stretched
        out[ch] = segs
    nx = [v for q in out['N'] for v in q[1::2]]
    if max(nx) - min(nx) > 600: out['N'] = letter_n(out['N'], out['H'])
    return out

lines, dist = [], 0
for i in range(26):
    dist += 26
    lines.append(fmt(list(P.buffer(dist, quad_segs=24).simplify(.6).exterior.coords)[:-1]))
r1 = lambda v: [round(float(x), 1) for x in v]
data = {'outline': fmt(list(P.exterior.coords)[:-1]), 'c': r1([o.x, o.y]), 'rise': RISE, 'x': r1([use[0], use[-1]]), 'top': r1(ttop), 'bot': r1(tbot),
        'lines': lines, 'faces': [glyphs(p) for p in sys.argv[1:]]}
code = (ROOT / 'design/town-core.js').read_text()
(ROOT / 'town.js').write_text('/* Made by design/town.py from design/town-core.js. Do not edit by hand. */\n' + code.replace('__DATA__', json.dumps(data, separators=(',', ':'))))
print(len(P.exterior.coords), 'points;', len((ROOT / 'town.js').read_text()) // 1024, 'KB; ends', r1([ttop[0], tbot[0], ttop[-1], tbot[-1]]), 'max h', round(h.max()))
