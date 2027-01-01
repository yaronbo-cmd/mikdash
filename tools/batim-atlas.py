#!/usr/bin/env python3
# The stones of the houses (src/batim.js): eight seamless tiles of 512 px, quilted (toroidal image quilting) out of the baked textures of
# our own approved Meshy houses (assets/olam/110, 111, 112), packed 4 x 2 into assets/olam/batim-atlas.webp.
#   python3 -I tools/batim-atlas.py <dir with 110.webp 111.webp 112.webp> <out.webp>      (layers 0-7: see NAMES)
import sys
import numpy as np
from PIL import Image, ImageFilter
D, OUT = sys.argv[1], sys.argv[2]
T = {k: Image.open(f'{D}/{k}.webp').convert('RGB') for k in ('110', '111', '112')}
rng = np.random.default_rng(7)
N = 512
NAMES = ['ashlar', 'field stone', 'rough stone', 'worn plaster', 'roof', 'planks', 'mat', 'plaster']

def crop(k, x0, y0, x1, y1, rot=0, s=1.0):
    im = T[k].crop((x0, y0, x1, y1))
    if rot: im = im.rotate(rot, expand=True)
    if s != 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    return np.asarray(im, np.float32)

def cut(e):  # the cheapest seam down the overlap's error e (h x w) -> a 0..1 mask, 0 = keep the old
    h, w = e.shape; c = e.copy()
    for i in range(1, h):
        l = np.r_[1e18, c[i-1, :-1]]; r = np.r_[c[i-1, 1:], 1e18]; c[i] += np.minimum(np.minimum(l, c[i-1]), r)
    m = np.zeros((h, w), np.float32); j = int(c[-1].argmin())
    for i in range(h-1, -1, -1):
        m[i, j:] = 1
        if i:
            a, b = max(0, j-1), min(w, j+2); j = a + int(c[i-1, a:b].argmin())
    return m

def flat(a, r=48):  # take the slow light and shade out, keep the stones
    im = Image.fromarray(np.uint8(np.clip(a, 0, 255))); lo = np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32)
    return np.clip(a - lo * 0.8 + a.mean((0, 1)) * 0.8, 0, 255)

def quilt(srcs, B=96, O=32, tries=260, tol=0.12):
    S = B - O; n = N // S; assert n * S == N
    out = np.zeros((N, N, 3), np.float32); have = np.zeros((N, N), bool)
    for by in range(n):
        for bx in range(n):
            iy = (np.arange(B) + by * S) % N; ix = (np.arange(B) + bx * S) % N; g = np.ix_(iy, ix); old = out[g]; hm = have[g]
            best = []
            for _ in range(tries):
                a = srcs[rng.integers(len(srcs))]; y = rng.integers(0, a.shape[0] - B + 1); x = rng.integers(0, a.shape[1] - B + 1)
                p = a[y:y+B, x:x+B]; e = (((p - old) ** 2).sum(2) * hm).sum(); best.append((e, _, p))
            best.sort(key=lambda q: q[:2]); k = [q for q in best if q[0] <= best[0][0] * (1 + tol) + 1]; p = k[rng.integers(len(k))][2]
            m = np.ones((B, B), np.float32); e = ((p - old) ** 2).sum(2)
            if hm[B//2, 2]: m[:, :O] *= cut(e[:, :O])
            if hm[B//2, B-3]: m[:, -O:] *= cut(e[:, -O:][:, ::-1])[:, ::-1]
            if hm[2, B//2]: m[:O] *= cut(e[:O].T).T
            if hm[B-3, B//2]: m[-O:] *= cut(e[-O:][::-1].T).T[::-1]
            m = np.where(hm, m, 1); mm = np.asarray(Image.fromarray(np.uint8(m * 255)).filter(ImageFilter.GaussianBlur(1.0)), np.float32)[..., None] / 255; mm = np.where(hm[..., None], mm, 1)
            out[g] = old * (1 - mm) + p * mm; have[g] = True
    return out

def noise(cells, seed):  # smooth seamless noise 0..1
    r = np.random.default_rng(seed); a = np.zeros((N, N))
    for k, w in cells:
        g = r.random((k, k)); g = np.tile(g, (3, 3)); im = Image.fromarray(np.uint8(g * 255)).resize((N * 3, N * 3), Image.BICUBIC); a += w * np.asarray(im, np.float32)[N:2*N, N:2*N] / 255
    return a / sum(w for _, w in cells)

ash = quilt([flat(crop('110', 444, 296, 724, 612, 90, 1.35))], tol=0.05)
field = quilt([flat(crop('110', 84, 138, 366, 262, 90, 1.25)), flat(crop('110', 640, 60, 780, 158, 0, 1.25))])
rub = quilt([flat(crop('110', 84, 138, 366, 262, 90, 2.1)), flat(crop('110', 640, 60, 780, 158, 0, 2.1))], tol=0.1)   # (big rough stones: old foundations, poor houses)
pl = quilt([flat(crop('111', 648, 146, 772, 226, 0, 1.25)), flat(crop('111', 706, 408, 786, 530, 0, 1.25))])
roof = quilt([flat(crop('110', 750, 648, 832, 880, 0, 1.3), 30), flat(crop('110', 400, 135, 485, 262, 0, 1.3), 30)], tol=0.2)
def planks():  # eight planks: the grain of the old door, drawn plank by plank, seamless down
    g = np.asarray(Image.fromarray(np.uint8(crop('112', 502, 426, 552, 526))).resize((512, 512), Image.LANCZOS), np.float32); g = g - g.mean((0, 1)); y = np.arange(N); o = np.zeros((N, N, 3), np.float32)
    r = np.random.default_rng(3); f = np.abs(np.linspace(-1, 1, N))[:, None, None] ** 6
    for i in range(8):
        w = 64; x = r.integers(0, 448); a = g[:, x:x+w]; a = a * (1 - f) + np.roll(a, 256, 0) * f; e = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / 3.0, 0, 1)[None, :, None]
        fine = np.repeat(r.normal(0, 7, (1, w, 1)), N, 0); o[:, i*w:(i+1)*w] = (a * 0.8 + fine + r.uniform(-14, 14) + 120) * (0.35 + 0.65 * e)
    return o
wood = planks()
mat = quilt([flat(crop('110', 842, 74, 972, 256))])
smooth_ = quilt([flat(crop('112', 226, 560, 306, 690, 0, 1.45), 24)], tol=0.2)
# one light for all the walls: the tile's mean goes to a warm limestone; the game's tint makes the houses differ
def tone(a, rgb, c=1.0): m = a.mean((0, 1)); return np.clip((a - m) * c + np.array(rgb), 0, 255)
ash = tone(ash, (214, 199, 172), 1.15); field = tone(field, (209, 193, 165), 1.15); rub = tone(rub, (196, 180, 152), 1.35); pl = tone(pl, (225, 214, 193), 0.8); smooth_ = tone(smooth_, (222, 209, 186), 0.9)
roof = tone(roof, (178, 153, 124), 1.0); wood = tone(wood, (128, 108, 88), 1.25); mat = tone(mat, (196, 180, 150), 1.0)
# worn plaster: the plaster lies over the field stones and has fallen in patches; a thin shade under its edge
n = noise([(4, 1.0), (9, 0.55), (28, 0.3), (70, 0.16)], 5); lo = np.quantile(n, 0.36); k = np.clip((n - lo) / 0.018, 0, 1)[..., None]
sh = np.asarray(Image.fromarray(np.uint8(k[..., 0] * 255)).filter(ImageFilter.GaussianBlur(5)), np.float32)[..., None] / 255
worn = (field * (1 - 0.34 * sh)) * (1 - k) + pl * k
tiles = [ash, field, rub, worn, roof, wood, mat, smooth_]
A = Image.new('RGB', (4 * N, 2 * N))
for i, t in enumerate(tiles): A.paste(Image.fromarray(np.uint8(np.clip(t, 0, 255))), ((i % 4) * N, (i // 4) * N))
A.save(OUT, quality=78, method=6)
