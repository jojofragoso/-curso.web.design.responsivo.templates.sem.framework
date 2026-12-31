"""Recorte limpo (sem borda) de fotos: BiRefNet via rembg + acabamento de borda.

Uso: python3 tools/recorte.py foto.jpg [mais.jpg ...] --out assets/recortes [--modelo birefnet-portrait]
Gera <nome>.png (RGBA) e <nome>_check.jpg (recorte ampliado sobre vermelho e branco, para conferir a borda).
"""
import sys, argparse
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session

ap = argparse.ArgumentParser(); ap.add_argument("fotos", nargs="+"); ap.add_argument("--out", default="assets/recortes")
ap.add_argument("--modelo", default="birefnet-general"); a = ap.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
sess = new_session(a.modelo)

for f in a.fotos:
    img = Image.open(f).convert("RGB")
    m = np.array(remove(img, session=sess, only_mask=True, post_process_mask=False)).astype(np.float32) / 255
    # acabamento: tira pó solto, fecha buracos, encolhe 1 px e suaviza
    hard = (m > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
    if n > 1:
        keep = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        big = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 0.02 * st[keep, cv2.CC_STAT_AREA]])
        m = m * big
    m = cv2.erode(m, np.ones((3, 3), np.uint8), 1)
    m = cv2.GaussianBlur(m, (3, 3), 0.8)
    m[m < 0.04] = 0; m[m > 0.96] = 1
    rgb = np.array(img).astype(np.float32)
    # descontamina: na borda, puxa a cor para a cor do interior próximo (tira o halo do fundo antigo)
    edge = (m > 0) & (m < 1)
    inner = cv2.erode((m >= 0.99).astype(np.uint8), np.ones((3, 3), np.uint8), 1)
    if inner.any():
        fill = cv2.inpaint(rgb.astype(np.uint8), (1 - inner).astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA).astype(np.float32)
        rgb[edge] = fill[edge] * (1 - m[edge, None]) + rgb[edge] * m[edge, None]
    rgba = np.dstack([rgb, m * 255]).clip(0, 255).astype(np.uint8)
    name = Path(f).stem
    Image.fromarray(rgba).save(out / f"{name}.png")
    # folha de conferência: inteiro + zoom 2x na cabeça, sobre vermelho e branco
    h, w = m.shape; ys, xs = np.where(m > 0.5); y0 = ys.min(); cx = int(xs[ys < y0 + h * 0.25].mean())
    s = min(h, w) // 3; box = (max(0, cx - s // 2), max(0, y0 - s // 8)); crop = (box[0], box[1], box[0] + s, box[1] + s)
    tiles = []
    for bg in [(227, 38, 27), (250, 250, 250)]:
        base = Image.new("RGB", (w, h), bg); base.paste(Image.fromarray(rgba), (0, 0), Image.fromarray(rgba))
        tiles += [base.resize((int(w * 600 / h), 600)), base.crop(crop).resize((600, 600), Image.LANCZOS)]
    W = sum(t.width for t in tiles); sheet = Image.new("RGB", (W, 600)); x = 0
    for t in tiles: sheet.paste(t, (x, 0)); x += t.width
    sheet.save(out / f"{name}_check.jpg", quality=88)
    print("ok", name)
