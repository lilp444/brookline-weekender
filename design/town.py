"""Builds town.js: Brookline's boundary, the radiating lines and the letters that get stretched to fill it.
Run only when the boundary or the fonts change:  python3 design/town.py ArchivoBlack.ttf Anton.ttf
Needs fonttools, shapely, scipy. Boundary: US Census Bureau (public domain). Fonts: SIL Open Font License."""
import json, math, pathlib, sys
import numpy as np
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from scipy.ndimage import gaussian_filter1d
from shapely import affinity
from shapely.geometry import LineString, Polygon

ROOT = pathlib.Path(__file__).resolve().parent.parent
RISE = 44            # the town leans this far, so the letters do too
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&'.-$"

ring = json.loads((ROOT / 'design/brookline-boundary.json').read_text())['features'][0]['geometry']['coordinates'][0]
k = math.cos(math.radians(42.325))
P = Polygon([(x * k, -y) for x, y in ring])
a, b, c, d = P.bounds
s = 1000 / (d - b)
P = affinity.scale(affinity.translate(P, -a, -b), s, s, origin=(0, 0))
fmt = lambda pts: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + 'Z'

# the two long sides, measured in a frame where the town lies flat
S = P.buffer(10).buffer(-20).buffer(10)
o = P.centroid
Q = affinity.rotate(S, RISE, origin=o)
x0, y0, x1, y1 = Q.bounds
xs = np.linspace(x0 + .5, x1 - .5, 900)
top, bot = zip(*[(lambda g: (g[1], g[3]))(Q.intersection(LineString([(x, y0 - 9), (x, y1 + 9)])).bounds) for x in xs])
h = np.array(bot) - np.array(top)
ok = np.where(h > h.max() * .42)[0]
use = np.linspace(xs[ok[0]], xs[ok[-1]], 160)
top = np.interp(use, xs, gaussian_filter1d(top, 6))
bot = np.interp(use, xs, gaussian_filter1d(bot, 6))

def glyphs(path):
    f = TTFont(path); gs = f.getGlyphSet(); cm = f.getBestCmap(); u = 1000 / f['head'].unitsPerEm; out = {}
    for ch in CHARS:
        n = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[n].draw(pen); segs = []
        r = lambda p: [round(p[0] * u), round(p[1] * u)]
        for op, pts in pen.value:
            if op == 'moveTo': segs.append([0, *r(pts[0])])
            elif op == 'lineTo': segs.append([1, *r(pts[0])])
            elif op == 'qCurveTo':
                off, end = pts[:-1], pts[-1]
                for i, p in enumerate(off):
                    e = end if i == len(off) - 1 else ((p[0] + off[i + 1][0]) / 2, (p[1] + off[i + 1][1]) / 2)
                    segs.append([2, *r(p), *r(e)])
        out[ch] = [round(f['hmtx'][n][0] * u), segs]
    return out

lines, dist, step = [], 0, 30
for i in range(23):
    dist += step * 1.05 ** i
    lines.append(fmt(list(P.simplify(1.5).buffer(dist, quad_segs=48).simplify(.6).exterior.coords)[:-1]))

data = {'outline': fmt(list(P.simplify(.5).exterior.coords)[:-1]), 'c': [round(o.x, 1), round(o.y, 1)], 'rise': RISE,
        'x': [round(float(use[0]), 1), round(float(use[-1]), 1)], 'top': [round(float(v), 1) for v in top], 'bot': [round(float(v), 1) for v in bot],
        'lines': lines, 'wide': glyphs(sys.argv[1]), 'tall': glyphs(sys.argv[2])}
code = (ROOT / 'design/town-core.js').read_text()
(ROOT / 'town.js').write_text('/* Made by design/town.py from design/town-core.js. Do not edit by hand. */\n' + code.replace('__DATA__', json.dumps(data, separators=(',', ':'))))
print(len((ROOT / 'town.js').read_text()) // 1024, 'KB')
