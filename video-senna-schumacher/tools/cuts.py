"""Gera recortes RGBA (foto x máscara limpa), cortados na caixa do sujeito: assets/fotos/cut/<nome>.png; grava cw/ch em photos.js."""
import json, re, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent.parent; HD = HERE / "assets/fotos/hd"; OUT = HERE / "assets/fotos/cut"; OUT.mkdir(exist_ok=True)
info = json.loads(re.sub(r"^window.PHOTOS=|;$", "", (HERE / "photos.js").read_text().strip()))
for m in sorted(HD.glob("*_m.png")):
    name = m.name[:-6]; img = Image.open(HD / f"{name}.jpg").convert("RGB"); a = Image.open(m).split()[-1].resize(img.size)
    img.putalpha(a); bb = a.point(lambda v: 255 if v > 20 else 0).getbbox(); c = img.crop(bb); c.save(OUT / f"{name}.png")
    info[name]["cw"], info[name]["ch"] = c.size; print(name, c.size)
(HERE / "photos.js").write_text("window.PHOTOS=" + json.dumps(info) + ";")
