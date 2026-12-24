"""Recorte para o efeito de foco (sem borda branca): máscara limpa, cortada embaixo com onda suave.
O corte de baixo fica sempre fora da tela. Uso: python3 tools/focus_cut.py nome:ycut ...  -> assets/fotos/focus/<nome>.png"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
HERE = Path(__file__).resolve().parent.parent
for arg in sys.argv[1:]:
    n, yc = arg.split(":"); yc = float(yc)
    im = Image.open(HERE / f"assets/fotos/hd/{n}.jpg").convert("RGB")
    a = np.array(Image.open(HERE / f"assets/fotos/hd/{n}_m.png").split()[-1].resize(im.size)).astype(float)
    H, W = a.shape
    a[int(yc * H):, :] = 0
    m = Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    out = im.convert("RGBA"); out.putalpha(m)
    out = out.crop(m.getbbox()); out.save(HERE / f"assets/fotos/focus/{n}.png"); print(n, out.size, round(out.width / out.height, 3))
