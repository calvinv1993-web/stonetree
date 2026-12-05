# EMVORI's panorama in three depths (js/story-emvori.js): from the package's five flat strips
# (sprites/ui/story/emvori/panorama/panorama-01 to -05, kept as they are) it cuts
# - far: the sky and the distant mountains (in the temple, the land through its window; at the seal, through the arches),
#   found by GrabCut from their colours, with the thin things of the figures against the sky (Tyvu's antlers) given back
#   to the middle ground; what the middle ground hid filled row by row from the sky and mountains beside it (the layer only
#   ever moves sideways), a little past either end of the strip; each cropped where it meets the one before (JOIN: behind
#   the strips' own rock at that seam, wherever the camera is);
# - the middle ground: the strip with its far part clear and its near rocks' place filled from the ground round them;
# - near: the rocks at the picture's foot (outlines in NEAR, snapped to their edges by GrabCut), each a picture of its own.
# into sprites/ui/story/emvori/panorama/depth. With --check it then puts the depths together as the story's camera sees
# them, every 12 units along the whole way, for a phone, a wider and a landscape screen, still and moving, and says where
# anything shows through: a gap, where two far planes meet, or where two strips meet (not under a stone). The places and
# paces here are js/story-emvori.js's (EMVORI_FAR, EMVORI_ROCKS, EMVORI_PACE): change them together.
# Run: python3 tests/emvori-depth.py [--check]   (needs numpy and OpenCV: pip install numpy opencv-python-headless),
# then node tests/sprite-versions.js
import sys, os, json, tempfile, numpy as np, cv2
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'sprites', 'ui', 'story', 'emvori', 'panorama')
OUT = os.path.join(SRC, 'depth')
S, EXT = 2172, 200                                  # a strip's width; how far a far plane is filled past its strip
JOIN = {2: 30, 3: 80, 4: 100, 5: 150}               # where far i starts, past the seam before it
PACE = {'far': 0.92, 'near': 1.1, 'stone': 1.07}     # js/story-emvori.js EMVORI_PACE

# ---- the far part of a strip
HORIZON = {1: 250, 2: 260, 3: 250, 4: 380, 5: 500}  # below: never far
HEADS = {1: [(380, 140, 580, 240), (1690, 90, 1910, 220)], 2: [(290, 80, 480, 210)], 4: [(1660, 140, 1780, 230)]}
BOX = {4: (1690, 0, 2060, 357)}                     # far only inside (x0, y0, x1, y1)
def far_mask(i, bgr):
    cv2.setRNGSeed(i)  # (GrabCut starts from a random guess: the same every time)
    h, w = bgr.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV); H, S, V = [hsv[..., k].astype(int) for k in range(3)]
    b, g, r = [bgr[..., k].astype(int) for k in range(3)]
    sky = (H >= 95) & (H <= 135) & (V > 110) & (b > g + 10)
    cloud = (V > 190) & (r > 180) & (b > 150) & (g > 130)
    likely = sky | cloud
    yy, xx = np.mgrid[0:h, 0:w]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    mask[likely] = cv2.GC_PR_FGD
    mask[likely & (yy < 60)] = cv2.GC_FGD
    if i == 5:  # the hills and woods seen through the arches: far too; the warm stone never
        land = (H >= 35) & (H <= 95) & (V < 150) & (S > 60) & (yy > 250) & (yy < 470)
        stone = (H >= 8) & (H <= 30) & (S > 50) & (V > 110)
        mask[land] = cv2.GC_PR_FGD; mask[stone] = cv2.GC_BGD
    mask[yy >= HORIZON[i]] = cv2.GC_BGD
    if i == 5:  # the seal's two panes and their frames: the hall's, never far; nor the sky's corner by the rock
        for cx, cy, r in ((350, 270, 235), (1885, 300, 200)): mask[(xx - cx) ** 2 + (yy - cy) ** 2 < r * r] = cv2.GC_BGD
        mask[(xx < 130) | (xx >= 1720)] = cv2.GC_BGD
        vine = ((H >= 18) & (H <= 50) & (S > 70) & (V > 70) & (yy < 300)).astype(np.uint8)
        mask[cv2.dilate(vine, np.ones((5, 5), np.uint8)) > 0] = cv2.GC_BGD
    if i in BOX:
        x0, y0, x1, y1 = BOX[i]; out = ~((xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1))
        mask[out] = cv2.GC_BGD
        mask[~out & likely & (yy < 120)] = cv2.GC_FGD
        mask[(xx < 1724) & (yy < 150)] = cv2.GC_BGD  # (the column's capital)
    bg = np.zeros((1, 65)); fg = np.zeros((1, 65))
    cv2.grabCut(bgr, mask, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
    far = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    # no thin far reaching into a figure (a streak of white hair), nor far specks
    far = cv2.morphologyEx(far, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(far, connectivity=4)
    keep = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] > (400 if i in (4, 5) else 2000) and (i in (4, 5) or st[k, cv2.CC_STAT_TOP] < 8)]
    far = np.isin(lab, keep).astype(np.uint8)
    inv = 1 - far; n, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < 150: far[lab == k] = 1
    # thin things of the middle ground the cut took for sky (Tyvu's antlers, twigs, a capital's edge): warm or dark
    # pixels in the far part joined to the middle ground, given back to it with a pixel round them
    warm = (((H <= 30) | (H >= 160)) & (V < 185) & (S > 55)) | (V < 85)
    cand = (warm & (far > 0)).astype(np.uint8)
    grow = cv2.dilate(cand, np.ones((3, 3), np.uint8))
    n, lab = cv2.connectedComponents(np.maximum(grow, (far == 0).astype(np.uint8)), connectivity=8)
    midlab = set(np.unique(lab[far == 0])) - {0}
    back = (grow > 0) & np.isin(lab, list(midlab)) & (far > 0)
    far[cv2.dilate(back.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    for (x0, y0, x1, y1) in HEADS.get(i, []):
        f = far[y0:y1, x0:x1]; hh, ss, vv = H[y0:y1, x0:x1], S[y0:y1, x0:x1], V[y0:y1, x0:x1]
        sky = ((hh >= 88) & (hh <= 140) & (ss > 35)) | ((vv > 200) & (ss < 110))
        sub = bgr[y0:y1, x0:x1].astype(np.int16); med = cv2.medianBlur(bgr[y0:y1, x0:x1], 21).astype(np.int16)
        dark = (np.abs(sub - med).sum(2) > 45) & (sub.sum(2) < med.sum(2) - 40)
        cand = ((f > 0) & (~sky | dark)).astype(np.uint8)
        grow = cv2.dilate(cand, np.ones((5, 5), np.uint8))
        n, lab = cv2.connectedComponents(np.maximum(grow, (f == 0).astype(np.uint8)), connectivity=8)
        fig = set(np.unique(lab[f == 0])) - {0}
        back = (grow > 0) & np.isin(lab, list(fig)) & (f > 0)
        f[cv2.dilate(back.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    return far

# ---- the near rocks, and the fills
NEAR = {  # outlines (strip pixels) of the rocks nearest the viewer; foot: they reach the picture's foot
    1: [[(0, 609), (39, 608), (83, 609), (139, 618), (178, 637), (206, 659), (217, 673), (217, 678), (261, 676), (311, 682),
         (356, 696), (378, 712), (392, 724), (0, 724)],
        [(732, 724), (748, 682), (772, 642), (804, 614), (852, 606), (916, 610), (972, 630), (1020, 658), (1060, 682), (1085, 698),
         (1108, 690), (1172, 678), (1220, 670), (1268, 650), (1324, 626), (1364, 618), (1404, 630), (1444, 666), (1468, 698),
         (1476, 724)]],
    2: [[(857, 672), (860, 650), (880, 632), (910, 624), (950, 625), (990, 635), (1020, 650), (1050, 665), (1075, 677), (1085, 690),
         (1072, 705), (1060, 710), (1020, 716), (965, 711), (905, 703), (865, 695)]],
    3: [[(1415, 724), (1430, 700), (1455, 672), (1485, 650), (1520, 637), (1560, 627), (1600, 627), (1620, 632), (1660, 645),
         (1700, 662), (1730, 677), (1750, 690), (1762, 700), (1772, 724)]],
    5: [[(1865, 724), (1880, 680), (1900, 635), (1907, 630), (1950, 620), (2000, 615), (2035, 615), (2060, 624), (2100, 615),
         (2140, 600), (2172, 587), (2172, 724)]],
}
K = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))

def fill(img, valid, ring=3):
    """the pixels not valid filled from the valid ones: first a mirror across the nearest edge, then ring by ring"""
    img = img.astype(np.float32).copy(); orig = valid.astype(bool); done = orig.copy(); h, w = orig.shape
    if done.all(): return img
    d, lab = cv2.distanceTransformWithLabels((~orig).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    zy, zx = np.nonzero(orig); ys, xs = np.nonzero(~orig); k = lab[ys, xs] - 1
    sy, sx = 2 * zy[k] - ys, 2 * zx[k] - xs
    ok = (sy >= 0) & (sy < h) & (sx >= 0) & (sx < w)
    ok[ok] &= orig[sy[ok], sx[ok]]
    img[ys[ok], xs[ok]] = img[sy[ok], sx[ok]]; done[ys[ok], xs[ok]] = True
    while not done.all():
        d, lab = cv2.distanceTransformWithLabels((~done).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        zy, zx = np.nonzero(done); band = (~done) & (d <= ring); ys, xs = np.nonzero(band); k = lab[ys, xs] - 1
        ny, nx = zy[k], zx[k]; sy, sx = 2 * ny - ys, 2 * nx - xs
        ok = (sy >= 0) & (sy < h) & (sx >= 0) & (sx < w); ok[ok] &= done[sy[ok], sx[ok]]
        src = np.where(ok[:, None], img[np.clip(sy, 0, h - 1), np.clip(sx, 0, w - 1)], img[ny, nx])
        img[ys, xs] = src; done[ys, xs] = True
    # (the filled part softened a little: no hard mirror lines; what was painted stays as it was)
    soft = cv2.GaussianBlur(img, (0, 0), 1.2)
    img[~orig] = soft[~orig]
    return img

def rowfill(img, valid, minrun=16):
    """for a layer that only ever moves sideways: each row's gaps filled from its own valid runs beside them, mirrored
    across the gap's edges and faded together in its middle; rows with nothing of their own from the row above"""
    img = img.astype(np.float32).copy(); h, w = valid.shape; out = img.copy(); have = np.zeros(h, bool)
    for y in range(h):
        v = valid[y].copy()
        # (runs too short to take texture from count as gap; their own pixels are kept)
        d = np.diff(np.concatenate([[0], v.astype(np.int8), [0]])); st, en = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]
        for a, b in zip(st, en):
            if b - a < minrun: v[a:b] = False
        if not v.any(): continue
        have[y] = True
        d = np.diff(np.concatenate([[1], v.astype(np.int8), [1]])); gs, ge = np.nonzero(d == -1)[0], np.nonzero(d == 1)[0]
        row = img[y]
        for a, b in zip(gs, ge):  # gap [a, b)
            n = b - a; xs = np.arange(a, b)
            def side(edge, run, sign):
                # mirror into the run beside the gap, back and forth (a triangle wave) if the gap is wider than it
                k = np.abs(xs - edge) - 0.5 + 0.5; m = run
                t = np.mod(k, 2 * m); t = np.where(t >= m, 2 * m - 1 - t, t).astype(int)
                return row[edge - 1 - t] if sign < 0 else row[edge + t]
            L = R = None
            if a > 0:
                r0 = a; 
                while r0 > 0 and v[r0 - 1]: r0 -= 1
                L = side(a, a - r0, -1)
            if b < w:
                r1 = b
                while r1 < w and v[r1]: r1 += 1
                R = side(b, r1 - b, 1)
            if L is None: out[y, a:b] = R
            elif R is None: out[y, a:b] = L
            else:
                f = ((xs - a + 0.5) / n)[:, None]; f = f * f * (3 - 2 * f)
                out[y, a:b] = L * (1 - f) + R * f
    for y in range(h):  # (rows with no run of their own: the one above)
        if not have[y] and y > 0: out[y] = out[y - 1]
    for y in range(h - 1, -1, -1):
        if not have[y] and y < h - 1 and not have[:y].any(): out[y] = out[y + 1]
    filled = ~valid
    soft = cv2.GaussianBlur(out, (0, 0), 1.0); out[filled] = soft[filled]
    return out

def near_mask(bgr, poly):
    cv2.setRNGSeed(len(poly))
    h, w = bgr.shape[:2]
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
    x0, y0, bw, bh = cv2.boundingRect(np.array(poly, np.int32)); pad = 24
    X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(w, x0 + bw + pad), min(h, y0 + bh + pad)
    gc = np.full((h, w), cv2.GC_BGD, np.uint8)
    gc[cv2.dilate(m, K(15)) > 0] = cv2.GC_PR_BGD
    gc[m > 0] = cv2.GC_PR_FGD
    gc[cv2.erode(m, K(15)) > 0] = cv2.GC_FGD
    gc[(m > 0) & (np.arange(h)[:, None] >= h - 3)] = cv2.GC_FGD  # (the picture's foot: rock)
    sub = gc[Y0:Y1, X0:X1].copy(); bg = np.zeros((1, 65)); fg = np.zeros((1, 65))
    cv2.grabCut(np.ascontiguousarray(bgr[Y0:Y1, X0:X1]), sub, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    r = np.zeros((h, w), np.uint8); r[Y0:Y1, X0:X1] = ((sub == cv2.GC_FGD) | (sub == cv2.GC_PR_FGD))
    r = cv2.morphologyEx(r, cv2.MORPH_CLOSE, K(5)); r = cv2.morphologyEx(r, cv2.MORPH_OPEN, K(5))
    n, lab, st, _ = cv2.connectedComponentsWithStats(r, connectivity=4)
    if n > 1: r = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    inv = 1 - r; n, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    r[(lab > 0) & (lab != big)] = 1  # (holes: rock)
    return r

def webp(path, arr, q=88):
    cv2.imwrite(path, arr, [cv2.IMWRITE_WEBP_QUALITY, q])



# ---- the far planes cropped where each meets the one before; the plan of the planes (for --check, and to compare with
# js/story-emvori.js)
def finish(info):
    plan = {'far': [], 'mid': [], 'near': []}
    for i in range(1, 6):
        img = cv2.imread(f'{TMP}/far-0{i}.webp')
        x0 = (i - 1) * S - EXT
        left = (i - 1) * S + JOIN[i] if i in JOIN else x0
        right = i * S + EXT if i < 5 else 5 * S + 40
        webp(os.path.join(OUT, f'far-0{i}.webp'), img[:, left - x0:right - x0], 86)
        plan['far'].append({'id': f'far-0{i}', 'x': left, 'w': right - left, 'anchor': (i - 0.5) * S})
        os.replace(f'{TMP}/mid-0{i}.webp', os.path.join(OUT, f'mid-0{i}.webp'))
        plan['mid'].append({'id': f'mid-0{i}', 'x': (i - 1) * S, 'w': S})
        for r in info[i]:
            os.replace(f'{TMP}/{r["id"]}.webp', os.path.join(OUT, f'{r["id"]}.webp'))
            plan['near'].append({'id': r['id'], 'x': (i - 1) * S + r['x'], 'y': r['y'], 'w': r['w'], 'h': r['h'], 'anchor': (i - 1) * S + r['x'] + r['w'] / 2})
    return plan

# ---- the depths put together as the camera sees them (world units = strip pixels)
def check(plan):
    def rgba(path):
        im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
        return im.astype(np.float32) / 255
    far = [(p, rgba(os.path.join(OUT, p['id'] + '.webp'))) for p in plan['far']]
    mid = [(p, rgba(os.path.join(OUT, p['id'] + '.webp'))) for p in plan['mid']]
    near = [(p, rgba(os.path.join(OUT, p['id'] + '.webp'))) for p in plan['near']]
    k = 724 / 901
    occ = cv2.resize(cv2.imread(os.path.join(SRC, 'stone-occluder.webp'), cv2.IMREAD_UNCHANGED), (round(450 * k), 724), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    stones = [({'x': i * S - 250 * k, 'anchor': i * S}, occ) for i in (1, 2, 3, 4)]
    def compose(cam, vw, still, layers):
        x0 = int(round(cam - vw / 2)); out = np.zeros((724, vw, 4), np.float32); ids = np.full((724, vw), -1, np.int32)
        def put(p, im, f, tag=None):
            sh = 0 if still or f == 1 else (cam - p['anchor']) * (1 - f)
            px = int(round(p['x'] + sh)) - x0; py = int(p.get('y', 0)); h, w = im.shape[:2]
            a, b = max(0, px), min(vw, px + w)
            if a >= b: return
            src = im[:, a - px:b - px]; al = src[..., 3:4]; dst = out[py:py + h, a:b]
            dst[..., :3] = src[..., :3] * al + dst[..., :3] * (1 - al); dst[..., 3:4] = al + dst[..., 3:4] * (1 - al)
            if tag is not None: ids[py:py + h, a:b][src[..., 3] > 0.5] = tag
        if 'far' in layers:
            for n, (p, im) in enumerate(far): put(p, im, PACE['far'], n)
        if 'mid' in layers:
            for p, im in mid: put(p, im, 1)
        if 'near' in layers:
            for p, im in near: put(p, im, PACE['near'])
            for p, im in stones: put(p, im, PACE['stone'])
        return out, ids, x0
    bad = []
    for vw in (593, 900, 1500):
        for cam in range(vw // 2, 5 * S - vw // 2 + 1, 12):
            for still in (False, True):
                o, ids, x0 = compose(cam, vw, still, ('far', 'mid', 'near'))
                if o[..., 3].min() < 0.999: bad.append(('gap', vw, cam, still))
                m, _, _ = compose(cam, vw, still, ('mid', 'near'))
                ch = np.nonzero((ids[:, 1:] != ids[:, :-1]) & (ids[:, 1:] >= 0) & (ids[:, :-1] >= 0))
                if (m[ch[0], ch[1] + 1, 3] < 0.98).any(): bad.append(('two far planes meet in sight', vw, cam, still))
                r, _, _ = compose(cam, vw, still, ('near',))
                for s in (S, 2 * S, 3 * S, 4 * S):
                    c = s - x0
                    if 2 <= c < vw - 2 and r[:, c - 1:c + 1, 3].min() < 0.98: bad.append(('two strips meet in sight', vw, cam, still, s))
    print(f'{len(bad)} places where something shows through', bad[:20])
    return not bad

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    TMP = tempfile.mkdtemp()
    info = {}
    for i in range(1, 6):
        print(f'strip {i}', flush=True)
        bgr = cv2.imread(os.path.join(SRC, f'panorama-0{i}.webp')); h, w = bgr.shape[:2]
        farm = far_mask(i, bgr)
        # near rocks
        rocks = []
        nearall = np.zeros((h, w), np.uint8)
        for k, poly in enumerate(NEAR.get(i, [])):
            r = near_mask(bgr, poly); nearall |= r
            x0, y0, bw, bh = cv2.boundingRect(r)
            a = cv2.GaussianBlur(r.astype(np.float32), (0, 0), 0.8)  # (a soft edge, a pixel wide)
            a[r > 0] = np.maximum(a[r > 0], 0.5)
            x0e = max(0, x0 - 2); rgba = np.dstack([bgr, (a * 255).astype(np.uint8)])[max(0, y0 - 2):y0 + bh, x0e:min(w, x0 + bw + 2)]
            name = f'rock-{i}{"abc"[k]}'
            webp(f'{TMP}/{name}.webp', rgba, 90)
            rocks.append({'id': name, 'x': x0e, 'y': max(0, y0 - 2), 'w': rgba.shape[1], 'h': rgba.shape[0],
                          'cx': x0e + rgba.shape[1] / 2})
        # the middle ground: the strip, its far part clear (a pixel of its rim kept), its rocks' place filled
        mid = bgr.astype(np.float32)
        if nearall.any():
            valid = (cv2.dilate(nearall, K(9)) == 0) & (farm == 0)
            mid = fill(bgr, valid)
            mid[valid] = bgr[valid]
        core = cv2.erode(farm, K(3))
        alpha = 1 - core.astype(np.float32)
        alpha = np.maximum(alpha, cv2.GaussianBlur(alpha, (0, 0), 0.7) * (farm > 0))  # (the rim a little soft)
        alpha[farm == 0] = 1
        webp(f'{TMP}/mid-0{i}.webp', np.dstack([np.clip(mid, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)]), 90)
        # the far part: everything that isn't sky or mountain filled from them, EXT beyond either side
        canvas = np.zeros((h, w + 2 * EXT, 3), np.uint8); canvas[:, EXT:EXT + w] = bgr
        valid = np.zeros((h, w + 2 * EXT), bool); valid[:, EXT:EXT + w] = cv2.erode(farm, K(5)) > 0
        far = rowfill(canvas, valid)
        webp(f'{TMP}/far-0{i}.webp', np.clip(far, 0, 255).astype(np.uint8), 86)
        info[i] = rocks

    plan = finish(info)
    print(json.dumps(plan))
    if '--check' in sys.argv and not check(plan): sys.exit(1)
