# EMVORI stop 05's evening: the owner's grade (docs/emvori/stop-05/Evening_Grade.json, its exact formula on sRGB values,
# alpha kept) applied once to the game's derivatives, and the 75 % halves of the valley, the foreground and the return
# terrace, the hawk's four poses (the glide mirrored) and the ridge mask over the return's box; for stop 06 its three
# bonds (the middle plane) and the hawk gliding off freely (the glide as painted). Masters are only read.
# Run: python3 tests/emvori-evening.py   (then node tests/sprite-versions.js)
import json
import numpy as np
from PIL import Image, ImageOps

G = json.load(open('docs/emvori/stop-05/Evening_Grade.json'))
C = np.array(G['coefficient_rows'], dtype=np.float64)  # 10 x 3
def grade(im):
    a = np.asarray(im).astype(np.float64) / 255.0
    rgb = a[..., :3]; r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    F = np.stack([r, g, b, r*r, g*g, b*b, r*g, r*b, g*b, np.ones_like(r)], -1)
    out = np.clip(F @ C, 0, 1)
    res = np.concatenate([out, a[..., 3:]], -1) if a.shape[-1] == 4 else out
    return Image.fromarray(np.round(res * 255).astype(np.uint8), im.mode)
def save(im, out):
    im.save(out, 'WEBP', quality=90, method=6, exact=True, alpha_quality=100)
    if im.mode == 'RGBA':
        back = np.array(Image.open(out)); ref = np.array(im)
        assert np.abs(back[..., 3].astype(int) - ref[..., 3]).max() == 0, out
    print(out, im.size)

E = 'sprites/ui/story/emvori/'
V = Image.open('docs/emvori/source/EMVORI_Shared_Valley_5334x3200.webp').convert('RGB')
F = Image.open('docs/emvori/shared-foreground/EMVORI_Shared_Foreground_5334x3200.webp').convert('RGBA')
R = Image.open('docs/emvori/stop-05/EMVORI_Stop_05_Return_Base_5334x3200.webp').convert('RGBA')
half = lambda im, box, size: im.crop(box).resize(size, Image.LANCZOS)
# opaque planes: halves of 2699 overlapping 64 (as the valley is now), at 75 %: 2024 x 2400
OPQ = [('left', (0, 0, 2699, 3200)), ('right', (2635, 0, 5334, 3200))]
SEE = [('left', (0, 0, 2667, 3200)), ('right', (2667, 0, 5334, 3200))]
for name, box in OPQ:
    d = half(V, box, (2024, 2400)); save(d, f'{E}valley-{name}.webp'); save(grade(d), f'{E}evening-valley-{name}.webp')
    d = half(F, box, (2024, 2400)); save(d, f'{E}foreground-{name}.webp'); save(grade(d), f'{E}evening-foreground-{name}.webp')
T = Image.open('docs/emvori/stop-06/EMVORI_Stop_06_Three_Bonds_5334x3200.webp').convert('RGBA')
for name, box in SEE:
    save(grade(half(R, box, (2000, 2400))), f'{E}evening-return-{name}.webp')
    save(grade(half(T, box, (2000, 2400))), f'{E}evening-bonds-{name}.webp')
B = 'docs/emvori/stop-05/bird/'
g = Image.open(B + 'EMVORI_Hawk_Glide_1536x1024.webp').convert('RGBA')
save(grade(ImageOps.mirror(g).resize((768, 512), Image.LANCZOS)), f'{E}evening-hawk-glide.webp')
save(grade(g.resize((768, 512), Image.LANCZOS)), f'{E}evening-hawk-free.webp')
for p in ['Touchdown', 'Preen', 'Look']:
    im = Image.open(B + f'EMVORI_Aevro_{p}_1024x1536.webp').convert('RGBA')
    save(grade(im.resize((512, 768), Image.LANCZOS)), f'{E}evening-hawk-{p.lower()}.webp')
# the ridge mask over the return's box (canvas x 3000 to 5334, y 0 to 2000), at a quarter: alpha 0 where the mountain stands
m = Image.open('docs/emvori/stop-05/Ridge_Occlusion_Mask_701x500.png').convert('L')
box = np.full((2000, 2334), 255, np.uint8)
box[0:500, 1500:2201] = 255 - np.asarray(m)
a = Image.fromarray(box).resize((584, 500), Image.LANCZOS)
out = Image.new('RGBA', a.size, (0, 0, 0, 0)); out.putalpha(a); out.save(f'{E}evening-ridge-mask.png', optimize=True)
print('mask', a.size, np.asarray(m).min(), np.asarray(m).max())
