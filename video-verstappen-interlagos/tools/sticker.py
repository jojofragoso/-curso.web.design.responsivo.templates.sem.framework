"""Adesivo de cabeça (estilo colagem): recorte limpo da máscara, cortado no pescoço com borda levemente irregular,
contorno branco grosso. Uso: python3 tools/sticker.py nome:ycut[:x0-x1] ...  (ycut em fração da altura da foto)
Saída: assets/fotos/sticker/<nome>.png (já com a borda branca) e uma prévia sobre verde no scratchpad."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
HERE = Path(__file__).resolve().parent.parent
prev = []
for arg in sys.argv[1:]:
    p = arg.split(":"); n = p[0]; yc = float(p[1])
    im = Image.open(HERE / f"assets/fotos/hd/{n}.jpg").convert("RGB")
    a = np.array(Image.open(HERE / f"assets/fotos/hd/{n}_m.png").split()[-1].resize(im.size)).astype(float)
    H, W = a.shape
    if len(p) > 2:
        x0, x1 = [float(v) for v in p[2].split("-")]; a[:, :int(x0 * W)] = 0; a[:, int(x1 * W):] = 0
    xs = np.arange(W); rng = np.random.default_rng(3)
    wave = yc * H + 6 * np.sin(xs / 37.0) + np.convolve(rng.normal(0, 3, W), np.ones(9) / 9, "same")
    a[np.arange(H)[:, None] > wave[None, :]] = 0
    a = np.array(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)))
    sc = 900 / max(H, W) if max(H, W) > 900 else 1.0
    border = int(round(14 / sc * 0.9))
    m = Image.fromarray(a)
    out = m.filter(ImageFilter.MaxFilter(2 * (border // 2) + 1))
    for _ in range(2): out = out.filter(ImageFilter.MaxFilter(2 * (border // 4) + 1))
    out = out.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.GaussianBlur(0.7))
    white = Image.new("RGBA", im.size, (255, 255, 255, 0)); white.putalpha(out)
    face = im.convert("RGBA"); face.putalpha(m)
    st = Image.alpha_composite(white, face)
    bb = out.getbbox(); st = st.crop((max(0, bb[0] - 4), max(0, bb[1] - 4), min(W, bb[2] + 4), min(H, bb[3] + 4)))
    st.save(HERE / f"assets/fotos/sticker/{n}.png"); print(n, st.size)
    bg = Image.new("RGBA", (st.width + 80, st.height + 80), (31, 122, 74, 255)); bg.alpha_composite(st, (40, 40)); prev.append(bg.convert("RGB"))
h = 420; prev = [p.resize((int(p.width * h / p.height), h)) for p in prev]
s = Image.new("RGB", (sum(p.width for p in prev), h)); x = 0
for p in prev: s.paste(p, (x, 0)); x += p.width
s.save("/tmp/claude-0/s/694025052893/scratchpad/ss/stickers.jpg")
