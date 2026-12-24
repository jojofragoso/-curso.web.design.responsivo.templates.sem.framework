"""Extrai só os quadros que o vídeo usa (build/needs.json, gerado por `node render.mjs --needs`).
Cada arquivo de FILES (scenes.js) pode ter um recorte normalizado `crop: [x0, y0, x1, y1]` (tira texto queimado,
marca d'água, faixas pretas dos vídeos verticais). Saída: assets/frames/<id>/<quadro a 30 fps>.jpg,
1920 de largura (imagem larga) ou 1080 de altura (estreita), ampliada com lanczos + nitidez leve.
Uso: python3 frames16.py"""
import json, re, subprocess
from pathlib import Path

HERE = Path(__file__).parent
src = (HERE / "scenes.js").read_text()
FILES = json.loads(re.search(r"window\.FILES\s*=\s*(\{.*?\n\});", src, re.S).group(1))
needs = json.loads((HERE / "build/needs.json").read_text())
by = {}
for k in needs:
    fid, n = k.split("|"); by.setdefault(fid, set()).add(int(n))


def probe(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                        "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout.strip().split(",")
    return int(o[0]), int(o[1])


total = 0
for fid, ns in sorted(by.items()):
    f = FILES[fid]; path = HERE / f["path"]; out = HERE / "assets/frames" / fid; out.mkdir(parents=True, exist_ok=True)
    W, H = probe(path)
    x0, y0, x1, y1 = f.get("crop", [0, 0, 1, 1])
    cw, ch = int((x1 - x0) * W) // 2 * 2, int((y1 - y0) * H) // 2 * 2
    ar = cw / ch
    th = f.get("h", 1080)                                   # cobre 1080x1440 (ou só o tamanho do impresso)
    scale = f"scale=-2:{th}:flags=lanczos" if ar >= 0.5625 else f"scale={int(th * 0.5625) // 2 * 2}:-2:flags=lanczos"
    sharp = ",unsharp=5:5:0.6:5:5:0" if ch < th * 0.8 else ""
    vf = f"fps=30,crop={cw}:{ch}:{int(x0 * W)}:{int(y0 * H)},{scale}{sharp}"
    todo = sorted(n for n in ns if not (out / f"{n:06d}.jpg").exists())
    runs, cur = [], []
    for n in todo:                       # trechos contínuos (com folga de 15 quadros)
        if cur and n - cur[-1] > 15: runs.append(cur); cur = []
        cur.append(n)
    if cur: runs.append(cur)
    for r in runs:
        a, b = r[0], r[-1]
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{a / 30:.4f}", "-i", str(path), "-vf", vf,
                        "-frames:v", str(b - a + 1), "-q:v", "2", "-start_number", str(a), str(out / "%06d.jpg")], check=True)
        keep = set(r)
        for n in range(a, b + 1):
            if n not in keep and n not in ns: (out / f"{n:06d}.jpg").unlink(missing_ok=True)
        total += len(r)
    print(f"{fid}: {len(ns)} quadros ({len(todo)} novos), {cw}x{ch} ar {ar:.2f}")
print("novos:", total)
