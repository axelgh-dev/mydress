"""Procesa extra-assets/feminine casual outfits -> public/layers/x-*/ y public/thumbs/x-*/
El cabello se separa en máscara (alfa) + sombreado en gris, para poder teñirlo de cualquier color.
Uso: python3 scripts/build_extra.py
"""
import os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'extra-assets', 'feminine casual outfits')
PUB = os.path.join(ROOT, 'public')
CATS = {'top': 'x-top', 'bottom': 'x-bottom', 'dress': 'x-dress', 'jacket': 'x-jacket',
        'shoes': 'x-shoes', 'jewelery': 'x-jewel', 'underwear': 'x-under'}
FILL = (131, 98, 78)  # color base del cabello en los originales
L_FILL = 0.299 * FILL[0] + 0.587 * FILL[1] + 0.114 * FILL[2]

def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')

def thumb(im, out):
    bbox = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    x0, y0, x1, y1 = bbox
    s = max(x1 - x0, y1 - y0, 60) * 1.12
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    im.crop((int(cx - s / 2), int(cy - s / 2), int(cx + s / 2), int(cy + s / 2))).resize((180, 180), Image.LANCZOS).save(out, 'WEBP', quality=90, method=4)

for src, cat in CATS.items():
    os.makedirs(os.path.join(PUB, 'layers', cat), exist_ok=True)
    os.makedirs(os.path.join(PUB, 'thumbs', cat), exist_ok=True)
    for f in os.listdir(os.path.join(SRC, src)):
        if not f.endswith('.webp'): continue
        name = slug(f[:-5])
        im = Image.open(os.path.join(SRC, src, f)).convert('RGBA')
        im.save(os.path.join(PUB, 'layers', cat, name + '.webp'), 'WEBP', quality=90, method=4)
        thumb(im, os.path.join(PUB, 'thumbs', cat, name + '.webp'))

# cabello: máscara = original (se usa su alfa); sombreado = luminancia normalizada al color base
hair_out = os.path.join(PUB, 'layers', 'x-hair')
os.makedirs(hair_out, exist_ok=True)
for sub, prefix in (('hair (back)', ''), ('hair (bangs)', 'f')):
    for f in os.listdir(os.path.join(SRC, sub)):
        if not f.endswith('.webp'): continue
        name = prefix + f[:-5]
        im = Image.open(os.path.join(SRC, sub, f)).convert('RGBA')
        r, g, b, a = im.split()
        lum = Image.merge('RGB', (r, g, b)).convert('L')
        shade = lum.point(lambda v: min(255, int(v / L_FILL * 255)))
        out = Image.merge('RGBA', (shade, shade, shade, a))
        out.save(os.path.join(hair_out, name + '-s.webp'), 'WEBP', quality=90, method=4)
        alpha = Image.new('RGBA', im.size, (255, 255, 255, 0)); alpha.putalpha(a)
        alpha.save(os.path.join(hair_out, name + '-m.webp'), 'WEBP', quality=90, method=4)
        # recortes de la cabeza para las miniaturas del panel (misma caja que las vistas previas SVG)
        tdir = os.path.join(PUB, 'thumbs', 'x-hair'); os.makedirs(tdir, exist_ok=True)
        box = (290, 165, 510, 385)
        out.crop(box).save(os.path.join(tdir, name + '-s.webp'), 'WEBP', quality=88, method=4)
        alpha.crop(box).save(os.path.join(tdir, name + '-m.webp'), 'WEBP', quality=88, method=4)
print('ok')
