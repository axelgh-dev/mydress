"""Procesa los assets originales -> public/layers (webp), public/thumbs, cuerpo base y bboxes.
Uso: python3 scripts/build_assets.py <carpeta_assets_origen>
"""
import sys, os, json, re
from PIL import Image, ImageFilter, ImageChops, ImageOps, ImageDraw

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
CATS = {
    'accessories': 'accessories', 'body decor': 'bodydecor', 'body parts': 'bodyparts',
    'bottom': 'bottom', 'decor BG and front': 'decor', 'dress': 'dress', 'face items': 'faceitems',
    'jacket': 'jacket', 'shoes': 'shoes', 'socks': 'socks', 'top': 'top', 'top underwear': 'underwear',
}
# excluidos: armas y similares
EXCLUDE = {('decor BG and front', '19')}

meta = {}
ONLY_BODY = '--body' in sys.argv
for src_cat, cat in CATS.items():
    if ONLY_BODY: break
    d = os.path.join(SRC, src_cat)
    os.makedirs(os.path.join(PUB, 'layers', cat), exist_ok=True)
    os.makedirs(os.path.join(PUB, 'thumbs', cat), exist_ok=True)
    for f in os.listdir(d):
        if not f.endswith('.png'): continue
        name = f[:-4]
        if (src_cat, name) in EXCLUDE: continue
        im = Image.open(os.path.join(d, f)).convert('RGBA')
        bbox = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
        if not bbox: continue
        im.save(os.path.join(PUB, 'layers', cat, name + '.webp'), 'WEBP', quality=88, method=6)
        meta[f'{cat}/{name}'] = bbox
        # miniatura cuadrada
        x0, y0, x1, y1 = bbox
        w, h = x1 - x0, y1 - y0
        s = max(w, h, 60) * 1.12
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        crop = im.crop((int(cx - s / 2), int(cy - s / 2), int(cx + s / 2), int(cy + s / 2)))
        crop = crop.resize((180, 180), Image.LANCZOS)
        crop.save(os.path.join(PUB, 'thumbs', cat, name + '.webp'), 'WEBP', quality=90, method=6)

# ---- cuerpo base a partir de las siluetas ----
a1 = Image.open(os.path.join(SRC, 'body decor/1.png')).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 8 else 0)
a3 = Image.open(os.path.join(SRC, 'body decor/3.png')).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 20 else 0)
m = ImageChops.lighter(a1, a3)
m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MinFilter(5))
inv = ImageOps.invert(m)
ff = inv.copy(); ImageDraw.floodfill(ff, (0, 0), 128)
m = ImageChops.lighter(m, ff.point(lambda v: 255 if v == 255 else 0))
m = m.filter(ImageFilter.GaussianBlur(2.6)).point(lambda v: 255 if v > 127 else 0)
# la cabeza se dibuja en SVG (rostro suave): se borra por encima del cuello
m_full = m.copy()
ImageDraw.Draw(m).rectangle((0, 0, 800, 336), fill=0)
os.makedirs(os.path.join(PUB, 'body'), exist_ok=True)
mask = m.filter(ImageFilter.GaussianBlur(0.7))
white = Image.new('RGBA', m.size, (255, 255, 255, 0)); white.putalpha(mask)
white.save(os.path.join(PUB, 'body', 'mask.png'))

# sombreado (para multiply): bordes internos suaves + contorno
inner = m_full.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(10))
edge_shade = ImageChops.subtract(m_full, inner).point(lambda v: int(v * 0.45))
outline = ImageChops.subtract(m_full, m_full.filter(ImageFilter.MinFilter(5))).filter(ImageFilter.GaussianBlur(0.6))
shade = Image.new('RGBA', m.size, (150, 85, 80, 0))
alpha = ImageChops.lighter(edge_shade, outline.point(lambda v: int(v * 0.9)))
alpha = ImageChops.multiply(alpha, mask)
shade.putalpha(alpha)
shade.save(os.path.join(PUB, 'body', 'shade.png'))
# detalle anatómico (clavícula, rodillas, dedos) de la capa 3, muy suave
d3 = Image.open(os.path.join(SRC, 'body decor/3.png')).convert('RGBA')
g = d3.convert('L')
lines = ImageChops.multiply(ImageOps.invert(g).point(lambda v: 0 if v < 170 else int((v - 170) * 2.2)), d3.getchannel('A'))
lines = lines.point(lambda v: int(v * 0.35))
det = Image.new('RGBA', m.size, (120, 60, 60, 0)); det.putalpha(lines)
det.save(os.path.join(PUB, 'body', 'detail.png'))

if not ONLY_BODY:
  with open(os.path.join(ROOT, 'src', 'data', 'bbox.json'), 'w') as fh:
    json.dump(meta, fh, separators=(',', ':'))
print('items', len(meta))
