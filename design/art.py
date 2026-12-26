"""Draws every Brookline Weekender picture. Run: python3 design/art.py
Writes art/*.svg and refreshes the street scenes between the scene markers in index.html.
Every spot is 480x360; the turkey is one drawing (turkey()) dressed up with props."""
import math, pathlib, random, re
ROOT = pathlib.Path(__file__).resolve().parent.parent

PINK, PEACH, BLUSH = '#ffb3a6', '#ffd9bd', '#ffe9dd'
GREEN, DEEP, LEAF = '#0a7a50', '#0c3b2e', '#4fb286'
RED, YEL, CREAM, SNOW = '#e2372b', '#ffc53a', '#fff4e2', '#ffffff'
BRONZE, UMBER, RUST = '#7b4327', '#43241b', '#b9622f'
SKY, SHADE = '#8fc9dd', '#dbe6f3'

def P(d, fill='none', **k):
    a = ''.join(f' {n.rstrip("_").replace("_","-")}="{v}"' for n, v in k.items())
    return f'<path d="{d}" fill="{fill}"{a}/>'
def L(d, c, w, **k): return P(d, 'none', stroke=c, stroke_width=w, stroke_linecap='round', stroke_linejoin='round', **k)
def R(x, y, w, h, f, r=0, **k):
    a = ''.join(f' {n.replace("_","-")}="{v}"' for n, v in k.items())
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"' + (f' rx="{r}"' if r else '') + a + '/>'
def C(x, y, r, f, **k):
    a = ''.join(f' {n.replace("_","-")}="{v}"' for n, v in k.items())
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"{a}/>'
def E(x, y, a, b, f, rot=0): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}"' + (f' transform="rotate({rot} {x} {y})"' if rot else '') + '/>'
def G(s, x=0, y=0, k=1, rot=0, flip=False, cls=''):
    t = f'translate({x} {y})' + (f' rotate({rot})' if rot else '') + (f' scale({-k if flip else k} {k})' if k != 1 or flip else '')
    return f'<g transform="{t}"><g class="{cls}">{s}</g></g>' if cls else f'<g transform="{t}">{s}</g>'
def T(x, y, s, size, f, anchor='middle', font="'Londrina Solid','Arial Narrow',Impact,sans-serif", w=400, **k):
    a = ''.join(f' {n.replace("_","-")}="{v}"' for n, v in k.items())
    return f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{w}" fill="{f}" text-anchor="{anchor}"{a}>{s}</text>'

_n = 0
def clip(shape, inner):
    global _n; _n += 1
    return f'<clipPath id="k{_n}"><path d="{shape}"/></clipPath><g clip-path="url(#k{_n})">{inner}</g>'

# ---------------------------------------------------------------- the turkey
BODY = 'M-66 -72C-70 -122 -22 -146 22 -136C62 -127 76 -84 52 -52C32 -26 -14 -22 -40 -38C-54 -47 -64 -58 -66 -72Z'
def head(x=0, y=0, rot=0, look=0, lid=True):
    """Head and wattle, drawn around the base of the skull."""
    s = P('M-13 2C-15 -14 -4 -24 10 -21C22 -18 25 -6 19 3C12 13 -11 14 -13 2Z', SKY)
    s += P('M-13 2C-15 -14 -4 -24 10 -21C2 -16 -5 -8 -4 9C-9 9 -12 7 -13 2Z', '#6fb0c8')
    s += P('M18 -9L40 -2L19 5Z', YEL) + P('M19 0L40 -2L19 5Z', '#e59a1c')
    s += P('M14 -17C22 -20 30 -12 29 2C28 14 22 15 22 6C22 -4 20 -10 14 -17Z', RED)
    s += P('M2 9C0 24 6 34 13 30C20 26 18 14 15 5Z', RED)
    s += C(7, -8, 6.4, '#fff') + C(9 + look, -7, 3, '#1c1413')
    if lid: s += P('M0.4 -8.6C1 -16 13 -16 13.6 -8.6Z', '#5a9cb6')
    return G(s, x, y, 1, rot)
def feet(step=0, skates=False):
    s = ''
    for i, (x, dx) in enumerate(((-14, -6 - step), (18, 4 + step))):
        c = '#f08a5d' if i else '#cf6c44'
        lift = -8 if step and i else 0
        s += L(f'M{x} -38L{x+dx*.4:.0f} -20L{x+dx} {lift-2}', c, 6)
        if skates:
            s += P(f'M{x+dx-12} -16h20c2 6 10 7 16 8v8h-36z', SNOW) + L(f'M{x+dx-14} 6h38q6 0 6 -5', '#7c98ad', 4)
        else:
            s += L(f'M{x+dx} {lift-2}l18 1M{x+dx} {lift-2}l13 -6M{x+dx} {lift-2}l-10 1', c, 5)
    return s
def fan(cx=-30, cy=-92, a0=48, a1=214, n=12, r=96):
    s = ''
    for rr, w, c in ((r, 17, CREAM), (r-9, 16, UMBER), (r-22, 15, RUST), (r-44, 13, UMBER), (r-54, 12, BRONZE)):
        for i in range(n):
            a = math.radians(a0 + (a1-a0)*i/(n-1))
            tx, ty = cx+math.cos(a)*(rr-w), cy-math.sin(a)*(rr-w)
            s += L(f'M{cx} {cy}L{tx:.1f} {ty:.1f}', c, 2*w*.86)
    for i in range(n-1):
        a = math.radians(a0 + (a1-a0)*(i+.5)/(n-1))
        s += L(f'M{cx+math.cos(a)*30:.1f} {cy-math.sin(a)*30:.1f}L{cx+math.cos(a)*(r-7):.1f} {cy-math.sin(a)*(r-7):.1f}', UMBER, 1.8, opacity='.55')
    return s
def turkey(tail=True, scarf=None, hat=None, step=0, skates=False, wing='rest', legs=True, look=0, lid=True, neck=0, body=BRONZE):
    """Feet at 0,0, facing right, about 210 tall."""
    s = feet(step, skates) if legs else ''
    if tail: s += fan()
    else:
        s += P('M-46 -96C-84 -98 -116 -84 -132 -62C-104 -54 -72 -54 -48 -60Z', UMBER) + P('M-114 -80C-124 -74 -130 -66 -132 -62C-124 -58 -112 -57 -104 -56Z', CREAM)
    nx, ny = 58 + neck, -176
    s += P(f'M18 -122C34 -132 40 -148 {nx-12} {ny+4}L{nx+8} {ny+8}C{nx+4} -150 66 -126 58 -92Z', RED) + P(f'M18 -122C34 -132 40 -148 {nx-12} {ny+4}L{nx-4} {ny+5}C{nx-14} -146 46 -122 40 -104Z', '#b82a22')
    sc = ''
    for r_ in range(6):
        for q in range(9):
            x, y = -70 + q*17 + (r_ % 2)*8, -134 + r_*18
            sc += L(f'M{x} {y}q8.5 13 17 0', RUST if r_ < 4 else '#935029', 2.6)
    s += P(BODY, body) + clip(BODY, sc + P('M-70 -66C-40 -34 30 -34 72 -72L70 -10H-70Z', UMBER, opacity='.42') + P('M26 -138C64 -128 76 -90 58 -60C62 -96 50 -120 26 -138Z', '#d98645'))
    if wing == 'rest':
        w = 'M22 -98C6 -118 -36 -116 -62 -92C-76 -80 -92 -66 -100 -52C-70 -44 -30 -46 -2 -58C18 -67 30 -84 22 -98Z'
        bars = ''.join(L(f'M{-96+i*15} -40L{-78+i*15} -100', CREAM, 5) for i in range(5))
        s += P(w, UMBER) + clip(w, bars + P('M30 -120H-40C-10 -100 -10 -80 -24 -40H40Z', RUST) + L('M-6 -100q14 12 4 30M6 -98q12 12 2 26', BRONZE, 3))
    elif wing == 'up':
        w = 'M-20 -92C-8 -120 20 -118 44 -112C66 -106 88 -112 104 -126C104 -100 84 -76 54 -72C26 -68 -10 -70 -20 -92Z'
        s += P(w, UMBER) + clip(w, ''.join(L(f'M{52+i*13} -62L{64+i*13} -130', CREAM, 5) for i in range(4)) + P('M-30 -130H40C50 -100 40 -80 30 -60H-30Z', RUST))
    if scarf:
        dk = {'#0a7a50': '#075c3c', '#ffc53a': '#e09f13', '#e2372b': '#b3241a'}.get(scarf, '#00000033')
        s += P('M34 -136C44 -128 62 -130 72 -140L74 -122C62 -110 42 -110 28 -118Z', scarf) + P('M34 -122C20 -112 4 -112 -14 -122L-20 -104C0 -92 24 -96 42 -110Z', dk) + L('M-17 -120l-7 2M-19 -112l-7 2M-20 -105l-6 3', dk, 3)
    s += head(nx, ny, look=look, lid=lid)
    if hat == 'knit':
        s += G(P('M-19 -9C-22 -40 24 -44 24 -12Z', YEL) + P('M-21 -14Q2 -26 26 -16L25 -5Q2 -15 -20 -4Z', '#e09f13') + C(2, -40, 9, SNOW), nx, ny - 2)
    if hat == 'top':
        s += G(P('M-13 -16L-16 -54L20 -58L20 -20Z', '#1c1413') + P('M-15 -30L20 -34L20 -24L-14 -20Z', RED) + P('M-24 -12Q2 -24 32 -20L32 -14Q4 -16 -22 -6Z', '#1c1413'), nx, ny)
    if hat == 'cap':
        s += G(P('M-16 -8C-18 -34 20 -36 21 -12Z', GREEN) + P('M18 -20Q38 -20 42 -10L20 -10Z', DEEP) + C(3, -22, 5, YEL), nx, ny)
    if hat == 'goggles':
        s += G(P('M-16 -6C-20 -32 20 -36 20 -14Z', '#6d3a1e') + L('M-13 -9L18 -12', '#1c1413', 5) + C(9, -9, 9, YEL) + C(9, -9, 6, '#bfe8f2') + C(10, -8, 3, '#1c1413'), nx, ny)
    return s

def flakes(n, w, h, seed=3, c='#fff', top=0):
    rnd = random.Random(seed)
    return ''.join(C(rnd.randint(0, w), rnd.randint(top, h), rnd.choice((2, 2.5, 3.5, 5)), c) for _ in range(n))
def shadow(x, y, w, c='#00000022'): return E(x, y, w, w*.12, c)

# ---------------------------------------------------------------- spots
def spot(bg, floor, inner, line=275):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">{R(0,0,480,360,bg)}{R(0,line,480,360-line,floor) if floor else ""}{inner}</svg>'
def curtain(c, d):
    s = ''
    for side in (0, 1):
        g = P('M0 0H112C108 90 86 170 40 226C50 270 48 320 46 360H0Z', c)
        g += ''.join(P(f'M{18+i*30} 0h13C{30+i*28} 100 {22+i*15} 180 {8+i*13} 230h-8C{12+i*16} 170 {20+i*28} 90 {18+i*30} 0Z', d) for i in range(3)) + L('M2 230Q28 238 42 226', YEL, 8)
        s += G(g, 480 if side else 0, 0, 1, 0, bool(side))
    v = ''.join(P(f'M{i*60} 0h60v26q-30 34 -60 0Z', c if i % 2 else d) for i in range(8))
    return s + v
def book(x, y, k=1, c=GREEN):
    return G(P('M-52 -34Q-26 -48 0 -34Q26 -48 52 -34V10Q26 -2 0 12Q-26 -2 -52 10Z', c) + P('M-46 -36Q-24 -46 0 -33V6Q-24 -6 -46 3Z', CREAM) + P('M46 -36Q24 -46 0 -33V6Q24 -6 46 3Z', '#fff') + L('M10 -24q14 -8 28 -6M10 -13q14 -8 28 -6M-38 -30q14 -2 28 6M-38 -19q14 -2 28 6', '#c9b79d', 3), x, y, k)
def car(x, y, k=1):
    s = P('M-176 -52C-178 -84 -140 -92 -104 -92H-20L6 -128H14L2 -90H96C140 -88 168 -76 170 -44V-30H-176Z', RED)
    s += P('M-176 -44H170V-28H-176Z', '#a92018') + P('M-176 -52C-178 -84 -140 -92 -104 -92H-60V-84C-120 -86 -150 -80 -160 -52Z', '#ff6a55')
    s += L('M4 -90L20 -134', '#1c1413', 5) + P('M20 -132L36 -92H8Z', '#cdeef5', opacity='.75')
    s += P('M-190 -30C-186 -74 -96 -76 -88 -26H-190Z', DEEP) + P('M84 -26C88 -76 178 -74 190 -30Z', DEEP) + R(-92, -32, 180, 10, YEL, 4)
    for wx in (-138, 134):
        s += C(wx, -26, 36, '#1c1413') + C(wx, -26, 26, CREAM) + ''.join(L(f'M{wx} -26L{wx+24*math.cos(a*math.pi/5):.0f} {-26+24*math.sin(a*math.pi/5):.0f}', '#a88a62', 3) for a in range(10)) + C(wx, -26, 7, YEL)
    s += C(172, -66, 14, YEL) + C(175, -66, 9, '#fff6cf') + L('M40 -84V-40M96 -78V-40', '#a92018', 3)
    return G(s, x, y, k)
def snowman(x, y, k=1):
    s = C(0, -42, 46, SNOW) + C(0, -108, 32, SNOW) + P('M-36 -14A46 46 0 0 0 44 -56A50 50 0 0 1 -36 -14Z', SHADE) + P('M-24 -88A32 32 0 0 0 31 -114A36 36 0 0 1 -24 -88Z', SHADE)
    s += C(-10, -114, 4, '#1c1413') + C(12, -114, 4, '#1c1413') + P('M0 -108L-34 -100L0 -98Z', '#ff8a2b') + C(-2, -56, 4, '#1c1413') + C(-2, -36, 4, '#1c1413')
    s += L('M40 -56L78 -86M66 -76L72 -94M-40 -56L-74 -76', UMBER, 5) + P('M-28 -84Q0 -72 28 -86L30 -72Q0 -58 -28 -70Z', RED) + P('M8 -74L26 -76L30 -40L14 -38Z', '#b3241a')
    return G(s, x, y, k)

def spots():
    o = {}
    o['puppet'] = spot('#7a1f3d', '#c98a4b', E(240, 300, 190, 40, '#ffd98a') +
        ''.join(L(d, CREAM, 2.5) for d in ('M196 40L176 150', 'M240 34L252 176', 'M292 40L310 96')) + G(R(-74, -7, 148, 14, '#a8683a', 6) + R(-7, -26, 14, 52, '#8a5230', 5), 244, 34, 1, -4) +
        shadow(238, 306, 70) + G(turkey(scarf=YEL, wing='up', step=10, lid=False), 238, 292, .93) +
        ''.join(C(x, y, 3.5, '#fff') for x, y in ((252, 178), (176, 152))) + curtain(RED, '#b3241a'))
    house = P('M-92 0V-96L0 -176L92 -96V0Z', '#b9713a') + P('M-108 -86L0 -184L108 -86L96 -72L0 -158L-96 -72Z', SNOW) + ''.join(C(-96+i*24, -76 - (4-abs(i-4))*21, 9, (RED, GREEN, YEL)[i % 3]) for i in range(9))
    house += P('M-22 0V-46A22 22 0 0 1 22 -46V0Z', '#6d3a1e') + C(12, -26, 4, YEL) + ''.join(R(x, -84, 32, 32, YEL, 4) + L(f'M{x+16} -84v32M{x} -68h32', SNOW, 5) for x in (-72, 40)) + L('M-92 -8q12 -12 24 0t24 0M44 -8q12 -12 24 0t24 0', SNOW, 7) + R(38, -176, 22, 46, '#8a5230') + R(34, -182, 30, 12, SNOW, 6)
    trees = lambda c, xs, b: ''.join(P(f'M{x-42} {b}L{x} {b-h}L{x+42} {b}Z', c) for x, h in xs)
    o['gingerbread'] = spot('#15574a', SHADE, C(396, 66, 30, '#fff2c4') + trees('#1d6d5b', ((30, 210), (96, 160), (430, 190), (366, 140)), 290) + trees('#0c3b2e', ((-6, 250), (478, 230)), 300) + G(house, 288, 296, 1.05) +
        shadow(128, 312, 50) + G(turkey(tail=False, scarf=RED, look=1.5, lid=False), 132, 310, .7) + shadow(48, 334, 40) + G(turkey(tail=False, hat='knit'), 56, 332, .52) + flakes(34, 480, 270))
    stone = ''.join(R(196 + (i % 2)*14 + j*32, 128 + i*30, 22, 9, '#b9a0c0', 4) for i in range(6) for j in range(3))
    # Rapunzel: only the head leans out, with one very long braid
    tower = E(100, 290, 190, 50, '#7cc9a2') + E(410, 296, 170, 60, '#7cc9a2') + R(180, 96, 116, 222, '#d9c3dc') + R(262, 96, 34, 222, '#b9a0c0') + stone
    tower += P('M160 100L238 4L316 100Z', RED) + P('M238 4L316 100H262Z', '#b3241a') + P('M204 190V146A34 34 0 0 1 272 146V190Z', UMBER)
    tower += clip('M150 60H420V190H150Z', P('M214 200C214 172 226 160 236 148L256 152C254 168 262 180 262 200Z', RED)) + G(head(lid=False), 244, 146, 1.35) + R(196, 186, 84, 12, CREAM, 4)
    tower += P('M226 134C222 112 262 108 268 130C254 124 240 126 226 134Z', YEL)
    braid = [(222, 138), (208, 156), (198, 178), (190, 202), (184, 226), (180, 250), (172, 274), (158, 296), (138, 312), (114, 320), (90, 318)]
    tower += ''.join(E(x, y, 15, 10, YEL if i % 2 else '#e9a81f', 60 + i*7) for i, (x, y) in enumerate(braid)) + P('M96 306L64 304L58 326L92 332Z', '#e9a81f') + R(90, 306, 9, 24, RED, 3)
    o['tower'] = spot('#ffc9b5', LEAF, C(404, 70, 34, '#fff2c4') + tower + shadow(380, 326, 44) + G(turkey(hat='cap', tail=False, lid=False), 392, 324, .62, 0, True), 285)
    seat = lambda x, c: P(f'M{x-46} 360V286C{x-46} 262 {x+46} 262 {x+46} 286V360Z', c) + P(f'M{x-46} 300V286C{x-46} 262 {x+46} 262 {x+46} 286V300C{x+30} 280 {x-30} 280 {x-46} 300Z', '#ff6a55')
    pop = P('M-26 -52H26L20 0H-20Z', SNOW) + ''.join(P(f'M{-24+i*17} -52h9l{-1.5+i*-.6:.1f} 52h-7z', RED) for i in range(3)) + ''.join(C(x, y, 9, c) for x, y, c in ((-20, -56, '#fff2c4'), (-6, -62, CREAM), (9, -58, '#fff2c4'), (21, -55, CREAM), (2, -72, '#ffe49a'), (-12, -70, '#ffe49a'), (15, -68, CREAM)))
    o['movie'] = spot('#0c3b2e', None, P('M480 40L100 20V230L480 74Z', '#fff2c4', opacity='.16') + R(24, 24, 250, 176, CREAM, 4) + P('M24 200V150Q90 110 150 150T274 140V200Z', '#8fc9dd') + C(206, 78, 26, RED) + P('M24 200V176Q80 160 130 180T274 172V200Z', GREEN) +
        G(turkey(legs=False, wing='up', look=-1), 350, 336, 1.02, 0, True) + G(pop, 244, 268, 1.05) + seat(60, RED) + seat(162, RED) + seat(264, RED) + seat(366, RED) + seat(468, RED))
    stack = ''.join(R(-70 + dx, -22*(i+1), 140 - 2*abs(dx), 20, c, 4) + R(-62 + dx, -22*(i+1) + 5, 10, 10, CREAM) for i, (dx, c) in enumerate(((0, GREEN), (8, RED), (-6, '#2f6fae'))))
    shelf = ''
    rnd = random.Random(8)
    for row in range(3):
        x = 4
        while x < 476:
            w, h = rnd.randint(13, 26), rnd.randint(52, 74); shelf += R(x, 84*row + 82 - h, w-2, h, rnd.choice(('#e88f4c', '#c9523a', '#3f8f7a', '#f0b64a', '#8c3b4a', '#f7d9a8', '#5b86a8')), 2); x += w
        shelf += R(0, 84*row + 82, 480, 9, '#8a5230')
    o['book'] = spot('#5c2e22', '#f0b38a', shelf + E(240, 316, 210, 30, '#e2372b') + E(240, 314, 190, 23, '#ff8a6b') + G(stack, 214, 316, 1.1) + G(turkey(scarf=GREEN), 200, 250, .95) + book(306, 202, .95, YEL), 290)
    o['snow'] = spot('#9fd6e6', SNOW, P('M0 290Q120 236 260 280T480 262V360H0Z', SHADE) + ''.join(L(f'M{x} 280V190M{x} 240l-22 -28M{x} 224l20 -28', '#6f93a8', 5) for x in (40, 448)) + shadow(320, 322, 70, '#b9cbe0') + snowman(318, 322, 1.25) + shadow(150, 324, 60, '#b9cbe0') + G(turkey(hat='knit', scarf=GREEN), 150, 322, .98) + flakes(40, 480, 330, 5), 270)
    pad = P('M-60 -20C-54 -40 54 -40 60 -20L70 26C70 44 48 44 38 24H-38C-48 44 -70 44 -70 26Z', '#f3f3f3') + P('M-36 -20v26M-49 -7h26', 'none', stroke='#1c1413', stroke_width=9) + C(30, -14, 6, RED) + C(44, -4, 6, GREEN) + C(18, -2, 6, YEL)
    o['game'] = spot('#2f6fae', '#1d4c80', R(36, 26, 408, 174, '#11283f', 10) + R(50, 40, 380, 146, '#ffb3a6') + R(90, 142, 130, 14, GREEN, 4) + R(262, 112, 130, 14, GREEN, 4) + G(turkey(tail=False), 146, 143, .36) + G(turkey(tail=True, body='#2f6fae'), 330, 113, .34, 0, True) + P('M232 78l8 16 18 2 -13 12 4 18 -17 -9 -17 9 4 -18 -13 -12 18 -2z', YEL) +
        shadow(150, 334, 56) + G(turkey(hat='cap', lid=False), 140, 334, .84) + shadow(346, 334, 56) + G(turkey(scarf=YEL), 352, 334, .84, 0, True) + G(pad, 244, 278, .72), 236)
    o['magic'] = spot('#22315e', '#7a1f3d', P('M240 -10L60 300H420Z', '#fff2c4', opacity='.18') + E(240, 306, 200, 34, '#a02c52') + shadow(160, 316, 64) + G(turkey(hat='top', wing='up', lid=False), 156, 314, 1.0) + L('M256 192L306 160', '#1c1413', 7) + L('M296 166L306 160', SNOW, 7) +
        G(P('M-44 0L-52 -78H52L44 0Z', '#1c1413') + E(0, -78, 72, 14, '#1c1413') + E(0, -80, 50, 8, '#43241b') + P('M-50 -58H50L48 -40H-48Z', RED), 350, 316) + ''.join(G(P('M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z', c), x, y, k) for x, y, k, c in ((322, 142, 1.5, YEL), (362, 116, 1, SNOW), (396, 168, 1.3, YEL), (346, 186, .9, PINK), (422, 118, .8, YEL), (300, 100, .8, SNOW))) +
        G(P('M-14 -4C-32 -20 -28 -40 -14 -30L0 -14L14 -30C28 -40 32 -20 14 -4Z', RED) + C(0, -8, 7, '#b3241a'), 352, 226), 268)
    gtr = P('M-34 -26C-62 -26 -66 26 -34 28C-22 28 -16 18 -2 20C22 24 30 8 28 0C30 -10 20 -24 -2 -20C-16 -18 -22 -26 -34 -26Z', YEL) + C(-12, 0, 11, UMBER) + R(24, -6, 92, 12, '#8a5230') + R(112, -11, 26, 22, UMBER, 4) + L('M-36 -3H118M-36 3H118', CREAM, 1.6) + R(-44, -12, 7, 24, UMBER, 2)
    o['music'] = spot('#ff8a5c', '#7a2c1f', C(240, 170, 150, '#ffb07f') + C(240, 170, 104, '#ffcf9f') + shadow(210, 318, 74) + G(turkey(scarf=RED, lid=False, look=1), 206, 316, 1.12) + G(gtr, 226, 232, 1.15, -18) + P('M226 214C246 206 262 216 258 232C246 240 230 236 222 228Z', RUST) +
        L('M356 318V166', '#1c1413', 6) + L('M330 322h52', '#1c1413', 7) + G(R(-11, -30, 22, 34, '#1c1413', 11) + R(-11, -14, 22, 6, '#8d8d8d'), 340, 158, 1, -50) + ''.join(L(f'M{x} {y}v-34l22 -6v30', DEEP, 5) + E(x-6, y, 9, 7, DEEP) + E(x+16, y-10, 9, 7, DEEP) for x, y in ((92, 104), (398, 96))), 272)
    o['car'] = spot('#f7c948', '#5f7f73', C(392, 74, 34, '#fff2c4') + P('M0 226Q90 150 200 210T480 180V300H0Z', '#4fb286') + P('M0 250Q150 200 300 244T480 230V300H0Z', '#0a7a50') + R(0, 292, 480, 10, '#e9efe6') + L('M10 334H90M150 334H230M290 334H370M430 334H480', '#e9efe6', 6) + G(turkey(hat='goggles', legs=False, scarf=GREEN, tail=False), 176, 262, .92) + car(238, 318, 1.12) + L('M282 214L262 188', '#1c1413', 6), 292)
    o['skate'] = spot('#ffb3a6', '#cfe9f4', P('M0 236Q60 200 130 226T280 214T480 220V270H0Z', '#fff') + ''.join(P(f'M{x-26} 240L{x} {150+d}L{x+26} 240Z', GREEN) + P(f'M{x-13} {196+d*.5:.0f}L{x} {150+d}L{x+13} {196+d*.5:.0f}Q{x} {188+d*.5:.0f} {x-13} {196+d*.5:.0f}Z', SNOW) for x, d in ((52, 0), (100, 24), (428, 6), (384, 30))) +
        R(0, 236, 480, 26, SNOW) + R(0, 256, 480, 6, RED) + L('M60 330Q180 300 300 336T470 320', '#fff', 4) + shadow(236, 336, 74, '#9fc6d9') + G(turkey(scarf=RED, skates=True, step=22, wing='up', lid=False), 226, 326, 1.02, 8) + flakes(22, 480, 220, 9), 258)
    # the hand turkey every kid makes in November
    hand = P('M-34 40C-46 14 -40 -2 -30 -8L-52 -44A9 9 0 0 1 -36 -53L-16 -22L-22 -66A9 9 0 0 1 -4 -69L2 -26L14 -66A9 9 0 0 1 31 -61L20 -18L42 -42A9 9 0 0 1 55 -30L34 2C40 24 26 46 4 48Z', '#ff8a5c') + P('M-30 6L-62 -8A9 9 0 0 0 -70 8L-34 34Z', RED) + C(-60, 1, 2.6, '#1c1413') + P('M-71 2l-13 5 14 4z', YEL) + L('M-8 48v18M8 47v18', UMBER, 4)
    o['craft'] = spot('#4fb0a5', '#2c7f78', L('M286 336L338 60M430 336L378 60', '#8a5230', 9) + R(272, 82, 172, 164, '#fffaf0', 4) + R(264, 244, 188, 12, '#a8683a', 4) + G(hand, 366, 166, 1.02) + shadow(148, 326, 70) + G(turkey(wing='up', scarf=YEL, lid=False), 138, 324, 1.05) + L('M240 194L276 168', '#8a5230', 7) + L('M270 172L284 162', RED, 10) + ''.join(C(x, y, r_, c) for x, y, r_, c in ((262, 306, 9, RED), (284, 318, 7, YEL), (246, 322, 6, '#ff8a5c'))), 282)
    sign = R(-86, -150, 172, 104, SNOW, 6) + R(-86, -150, 172, 30, GREEN) + L('M-64 -98H60M-64 -80H40', '#b9c7c0', 7) + C(56, -66, 13, RED) + L('M50 -66l5 5l9 -10', SNOW, 4) + R(-60, -46, 10, 62, '#8a5230') + R(50, -46, 10, 62, '#8a5230')
    hall = P('M-120 0V-104H120V0Z', '#c9523a') + P('M-134 -102L0 -164L134 -102Z', CREAM) + P('M-104 -106L0 -152L104 -106Z', '#f0d9bb') + ''.join(R(-104+i*48, -100, 14, 100, CREAM) for i in range(5)) + R(-24, -58, 48, 58, UMBER) + R(-134, -104, 268, 9, CREAM) + R(-134, -6, 268, 10, CREAM) + ''.join(R(x, -76, 20, 34, YEL) for x in (-80, 60)) + R(-16, -196, 32, 40, CREAM) + P('M-22 -194L0 -228L22 -194Z', GREEN) + C(0, -176, 9, '#fff') + L('M0 -176v-6M0 -176h4', '#1c1413', 2)
    o['town'] = spot('#8fc9dd', '#fff', P('M0 280Q240 240 480 280V360H0Z', SHADE) + G(hall, 176, 284, 1.05) + G(sign, 350, 318, 1.0) + shadow(210, 334, 50, '#b9cbe0') + G(turkey(scarf=YEL, tail=False, look=1.5), 196, 334, .72) + flakes(26, 480, 250, 12), 280)
    tick = lambda c, d: P('M-92 -42H92V-12A12 12 0 0 0 92 12V42H-92V12A12 12 0 0 0 -92 -12Z', c) + L('M48 -34V34', d, 4, stroke_dasharray='3 11') + P('M-28 -24l7 15 16 2 -12 11 4 16 -15 -8 -15 8 4 -16 -12 -11 16 -2z', d)
    o['ticket'] = spot('#0a7a50', '#0c3b2e', G(tick(YEL, '#b97a08'), 344, 102, 1.0, 14) + G(tick(PINK, RED), 366, 196, 1.0, -10) + shadow(168, 324, 74) + G(turkey(wing='up', scarf=RED, lid=False, look=1), 164, 322, 1.18), 278)
    env = R(-72, -48, 144, 96, SNOW, 6) + P('M-72 -44L0 14L72 -44V-48H-72Z', SHADE) + L('M-70 -44L0 12L70 -44', '#9fb6c9', 4) + C(0, 8, 13, RED)
    o['post'] = spot('#ffc53a', '#fff', P('M0 280Q240 250 480 284V360H0Z', SHADE) + G(R(-10, -130, 20, 130, '#8a5230') + P('M-66 -130V-176A40 40 0 0 1 -26 -216H40A40 40 0 0 1 80 -176V-130Z', '#2f6fae') + P('M-66 -130V-176A40 40 0 0 1 14 -176V-130Z', '#1d4c80') + L('M58 -176V-226', RED, 7) + P('M58 -230h34v22h-34z', RED) + P('M-70 -178A44 44 0 0 1 -26 -224H40A44 44 0 0 1 84 -178Q70 -204 40 -206H-24Q-58 -204 -70 -178Z', SNOW), 372, 322) + shadow(168, 328, 74, '#b9cbe0') + G(turkey(hat='cap', wing='up', scarf=GREEN), 150, 326, 1.12) + G(env, 292, 214, .74, -8) + flakes(22, 480, 250, 21), 284)
    return o

# ---------------------------------------------------------------- the street
def win(x, y, w, h, lit=YEL, frame=CREAM):
    return R(x-3, y-3, w+6, h+6, frame) + R(x, y, w, h, lit) + L(f'M{x+w/2} {y}v{h}M{x} {y+h*.42:.0f}h{w}', frame, 2.5) + R(x-6, y+h+2, w+12, 6, SNOW, 3)
def house_row(night=False):
    s = ''; rnd = random.Random(4)
    for i, (x, w, h, c, d, kind) in enumerate(((-10, 150, 138, '#d9735c', '#bd5a47', 'bay'), (140, 128, 168, '#c25a48', '#a34638', 'gable'), (268, 156, 128, '#e59272', '#cb7658', 'bay'), (424, 132, 158, '#cf6650', '#b04f3d', 'gable'), (556, 138, 142, '#dd8064', '#c1664c', 'bay'))):
        t = 780 - h
        s += R(x, t, w, h, c) + R(x+w-26, t, 26, h, d)
        if kind == 'gable': s += P(f'M{x-8} {t}L{x+w/2} {t-50}L{x+w+8} {t}Z', '#6b4a55') + P(f'M{x-12} {t+4}L{x+w/2} {t-56}L{x+w+12} {t+4}L{x+w+2} {t+8}L{x+w/2} {t-38}L{x-2} {t+8}Z', SNOW) + C(x+w/2, t-12, 11, YEL) + L(f'M{x+w/2} {t-23}v22M{x+w/2-11} {t-12}h22', CREAM, 2.5)
        else: s += R(x-6, t-10, w+12, 16, CREAM) + P(f'M{x-8} {t-8}q{w/4:.0f} -18 {w/2:.0f} -8t{w/2+8:.0f} 2v6h-{w+8}z', SNOW) + R(x+w-44, t-44, 20, 36, d) + R(x+w-48, t-50, 28, 10, SNOW, 5)
        for r_ in range(int(h//56)):
            for q in range(3):
                s += win(x+18+q*(w-60)/2, t+18+r_*56, 22, 30, YEL if rnd.random() < .62 else '#7d9fb5')
    return s
def tree(x, y, k=1, c='#6b3b30'):
    b = L('M0 0V-120', c, 11) + L('M0 -70L-38 -124M0 -90L34 -146M0 -118L-14 -176M-24 -104L-52 -118M20 -124L48 -132M-8 -150L10 -182M-32 -116L-34 -146', c, 6)
    return G(b + L('M-39 -127L-26 -110M35 -149L24 -132M-53 -121L-40 -115M49 -135L36 -131', SNOW, 5), x, y, k)
def lamp(x, y):
    return L(f'M{x} {y}V{y-150}', DEEP, 7) + R(x-9, y-14, 18, 14, DEEP, 3) + C(x, y-168, 34, '#fff2c4', opacity='.45') + C(x, y-168, 16, '#fff6d6') + P(f'M{x-14} {y-180}Q{x} {y-196} {x+14} {y-180}Z', DEEP) + L(f'M{x-10} {y-152}h20', DEEP, 5)
def theatre(marq=True):
    """Coolidge Corner Theatre, x 0..310, ground at 0."""
    s = R(0, -350, 310, 350, '#f2c58c') + R(262, -350, 48, 350, '#d9a466') + P('M-8 -350H318V-370H250V-392H60V-370H-8Z', '#f9d9a8') + P('M60 -396H250V-388H60ZM-10 -374H60V-366H-10ZM250 -374H320V-366H250Z', SNOW, stroke=SNOW, stroke_width=6, stroke_linejoin='round')
    s += ''.join(R(40 + i*48, -344, 10, 118, '#e2ad6e') for i in range(6)) + ''.join(win(60 + i*48, -324, 20, 78, '#ffe08a', '#f9d9a8') for i in range(5) if i != 2)
    s += R(0, -96, 310, 96, '#5a2730') + ''.join(R(28 + i*66, -84, 56, 84, '#ffd36a') + L(f'M{56+i*66} -84V0', '#7a3a3a', 4) + C(50 + i*66, -40, 3, '#7a3a3a') + C(62 + i*66, -40, 3, '#7a3a3a') for i in range(4)) + P('M0 -96H310V-74Q155 -60 0 -74Z', '#00000033')
    # blade sign
    s += R(127, -440, 56, 254, '#0a5a3c', 8) + R(133, -434, 44, 242, GREEN, 6) + ''.join(T(155, -406 + i*28, ch, 29, '#fff2c4', w=900) for i, ch in enumerate('COOLIDGE'))
    s += R(119, -448, 72, 12, SNOW, 6)
    # marquee
    s += P('M-34 -200H344L330 -96H-20Z', RED) + P('M-22 -190H332L320 -112H-10Z', '#fffaf0') + R(-38, -210, 386, 14, SNOW, 7) + ''.join(C(-14 + i*17.7, -103, 4.4, '#ffe27a') for i in range(20))
    s += T(155, -156, 'THE COOLIDGE', 33, '#241512', w=400, id='mq1') + T(155, -124, '290 HARVARD ST', 24, RED, w=400, id='mq2')
    return s
def pierce():
    """S.S. Pierce building: Tudor gables over brick shops, clock tower on the corner."""
    TI = '#5a3226'; s = ''
    s += R(110, -300, 470, 300, '#fbe9cf') + R(110, -124, 470, 124, '#a8412f') + P('M92 -300L130 -384H600V-300Z', '#5d6f7c') + P('M92 -298L130 -386H600V-374H150L112 -298Z', SNOW)
    for i in range(3):
        x = 136 + i*150
        s += P(f'M{x} -296L{x+62} -396L{x+124} -296V-240H{x}Z', '#fbe9cf') + L(f'M{x+8} -298H{x+116}M{x+62} -388V-298M{x+34} -340H{x+90}M{x+34} -340L{x+20} -300M{x+90} -340L{x+104} -300', TI, 7) + L(f'M{x-6} -290L{x+62} -400L{x+130} -290', TI, 9) + L(f'M{x-8} -298L{x+62} -410L{x+132} -298', SNOW, 11)
        s += win(x+18, -282, 34, 48, YEL, TI) + win(x+72, -282, 34, 48, YEL if i != 1 else '#7d9fb5', TI) + win(x+18, -196, 34, 48, '#7d9fb5' if i == 0 else YEL, TI) + win(x+72, -196, 34, 48, YEL, TI)
    s += L('M110 -220H580M110 -134H580', TI, 9) + ''.join(L(f'M{x} -220V-134', TI, 6) for x in (130, 266, 282, 416, 432, 566)) + ''.join(L(f'M{x} -220L{x+12} -134', TI, 5) for x in (268, 418))
    # tower
    s += R(0, -400, 128, 400, '#fbe9cf') + R(96, -400, 32, 400, '#ead2b2') + R(0, -134, 128, 134, '#a8412f') + R(96, -134, 32, 134, '#8b3223')
    s += L('M2 -398V-134M126 -398V-134M2 -300H126M2 -220H126M2 -136H126M2 -300L30 -222M126 -300L98 -222M2 -220L30 -136M126 -220L98 -136', TI, 7) + win(46, -290, 36, 52, YEL, TI) + win(46, -208, 36, 52, YEL, TI)
    s += R(-8, -412, 144, 116, '#fbe9cf') + R(104, -412, 32, 116, '#ead2b2') + L('M-6 -412V-298H134V-412M-6 -410H134', TI, 8) + C(64, -354, 45, TI) + C(64, -354, 38, '#fffaf0') + ''.join(L(f'M{64+30*math.sin(i*math.pi/6):.1f} {-354-30*math.cos(i*math.pi/6):.1f}L{64+34*math.sin(i*math.pi/6):.1f} {-354-34*math.cos(i*math.pi/6):.1f}', TI, 3.5) for i in range(12)) + L('M64 -354V-380', '#1c1413', 5) + L('M64 -354L80 -342', '#1c1413', 5) + C(64, -354, 4, RED)
    s += P('M-28 -408L64 -590L156 -408Z', '#5d6f7c') + P('M64 -590L156 -408H98Z', '#465663') + P('M-34 -404L64 -596L162 -404L132 -408Q112 -430 98 -412Q80 -436 62 -412Q44 -434 28 -412Q8 -430 -8 -408Z', 'none') + P('M64 -596L20 -506Q34 -516 44 -502Q54 -520 66 -504Q78 -518 88 -500Q98 -514 110 -502Z', SNOW) + R(-32, -412, 192, 11, SNOW, 5) + L('M64 -594V-634', '#1c1413', 5) + P('M50 -634h30l-8 -9 8 -9h-30z', YEL)
    # shops
    aw = lambda x, w, a: ''.join(P(f'M{x+i*w/6:.1f} -104h{w/6:.1f}l{(i-2.5)*2.4+2.4:.1f} 30h-{w/6+2.4:.1f}z', a if i % 2 else SNOW) for i in range(6))
    for x, w, a in ((14, 98, GREEN), (140, 130, RED), (288, 130, GREEN), (434, 130, YEL)):
        s += R(x, -76, w, 76, '#5a2730') + R(x+8, -74, w-46, 56, '#ffd36a') + R(x+w-32, -74, 24, 74, '#ffb84d') + aw(x, w, a)
    return s
def trolley(sign=True):
    """A Green Line car nosing left. x 0..720, wheels at 0."""
    s = P('M26 -22C10 -30 6 -80 22 -130C30 -156 50 -166 76 -166H760V-22Z', '#f6f3ea') + P('M12 -62C10 -46 14 -30 26 -20H760V-88H15Z', GREEN) + P('M26 -20C20 -26 15 -34 13 -44H760V-20Z', '#075c3c') + R(15, -94, 745, 7, YEL)
    s += P('M30 -98C32 -118 36 -134 44 -146H96V-98Z', '#20343c') + P('M38 -104C40 -122 44 -132 50 -140H70L54 -104Z', '#6d8d99')
    for i, x in enumerate((184, 256, 328, 470, 542, 614)):
        s += R(x, -146, 62, 46, '#ffe08a', 6) + (C(x+22, -112, 10, '#7a4a3a') + P(f'M{x+6} -100q16 -18 32 0z', '#b3503f') if i in (0, 2, 4) else '') + (C(x+44, -114, 9, '#5a3226') + P(f'M{x+30} -100q14 -18 28 0z', '#2f6fae') if i in (2, 3) else '')
    for x in (112, 400):
        s += R(x, -150, 60, 126, '#075c3c', 4) + R(x+5, -144, 23, 92, '#ffe08a', 3) + R(x+32, -144, 23, 92, '#ffe08a', 3) + L(f'M{x+30} -146V-28', DEEP, 4)
    s += C(28, -66, 11, '#fff6cf') + C(28, -66, 6, '#fff') + C(27, -40, 5, RED) + P('M26 -72L-250 -26L-250 -4L26 -56Z', '#fff2c4', opacity='.38')
    if sign: s += T(290, -52, 'C  CLEVELAND CIRCLE', 24, CREAM, w=400)
    s += P('M44 -168C60 -186 90 -182 120 -178H760V-164H60Z', SNOW) + R(300, -196, 130, 22, '#9aa9a4', 4) + R(296, -202, 138, 10, SNOW, 5) + L('M520 -176L560 -214L520 -250M505 -252h40', '#33443f', 5)
    for x in (92, 214, 500, 620): s += C(x, -14, 19, '#22302d') + C(x, -14, 9, '#8fa19b')
    return s + R(60, -26, 200, 9, '#22302d') + R(470, -26, 200, 9, '#22302d')

def flock():
    s = ''
    for x, k, kw in ((80, .55, dict(tail=False, scarf=RED)), (214, .62, dict(tail=False, hat='knit', step=8)), (356, .66, dict(tail=False, step=8)), (540, 1, dict(scarf=GREEN, step=10)), (730, .84, dict(hat='knit', scarf=RED, look=1.5, step=6))):
        s += G(turkey(**kw), x, 214, k)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 222">{s}</svg>'
def tram():
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 772 262"><clipPath id="t"><rect x="6" y="0" width="754" height="262" rx="30"/></clipPath><g clip-path="url(#t)">{G(trolley(False), 0, 256)}</g></svg>'
def icon():
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{R(0,0,64,64,PINK,14)}<clipPath id="i"><rect width="64" height="64" rx="14"/></clipPath><g clip-path="url(#i)">{G(turkey(scarf=GREEN), 28, 68, .3)}</g></svg>'

def scene():
    s = P('M0 700Q200 560 460 620T900 560T1600 520V900H0Z', '#ffc4ae') + P('M0 740Q260 640 520 690T1100 640T1600 620V900H0Z', '#f9a893')
    s += house_row() + G(pierce(), 1046, 780, 1.02) + G(theatre(), 706, 780, .98)
    s += R(0, 770, 1600, 130, SNOW) + P('M0 772Q200 758 420 770T900 768T1600 766V792H0Z', SNOW) + P('M0 818H1600V840H0Z', SHADE) + P('M0 822H1600M0 836H1600', 'none', stroke='#7c8fa3', stroke_width=4)
    s += lamp(668, 790) + tree(84, 796, 1.05) + tree(352, 792, .9) + tree(600, 794, .7)
    s += L('M0 588H1600', '#5a3a44', 2.5, opacity='.6') + '<g class="tram">' + G(trolley(), 1010, 836, 1.0) + '</g>'
    s += P('M0 862Q300 840 700 858T1600 850V900H0Z', '#eef4fb')
    for x, y, k, kw, i in ((180, 868, .55, dict(tail=False, scarf=RED), 1), (332, 872, .62, dict(tail=False, hat='knit', step=8), 2), (486, 870, .66, dict(tail=False, step=8), 3), (690, 878, 1.02, dict(scarf=GREEN, step=10), 0), (884, 880, .84, dict(hat='knit', scarf=RED, look=1.5, step=6), 4)):
        s += shadow(x, y+2, 74*k, '#c3d2e4') + G(turkey(**kw), x, y, k, cls=f'bob b{i}')
    return f'<svg class="scene" viewBox="0 120 1600 780" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Coolidge Corner in the snow: the theatre marquee, the S.S. Pierce clock tower, and a Green Line trolley waiting while a line of wild turkeys crosses the tracks."><g>{G(flakes(46, 900, 560, 2, "#fff", 130), 700)}{flakes(14, 640, 660, 5, "#fff", 560)}{s}</g></svg>'

if __name__ == '__main__':
    (ROOT/'art').mkdir(exist_ok=True)
    for n, v in spots().items(): (ROOT/'art'/f'{n}.svg').write_text(v)
    for n, f in (('flock', flock), ('tram', tram)): (ROOT/'art'/f'{n}.svg').write_text(f())
    (ROOT/'favicon.svg').write_text(icon())
    sc = scene(); (ROOT/'design'/'scene.svg').write_text(sc.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
    p = ROOT/'index.html'; h = p.read_text()
    if '<!--scene-->' in h: p.write_text(re.sub(r'<!--scene-->.*?<!--/scene-->', lambda m: '<!--scene-->'+sc+'<!--/scene-->', h, flags=re.S))
