"""Extrai da fonte horizontal só os quadros pedidos (build/needs.json), já recortados na vertical.
Cada quadro f_<n>_<cx>.jpg = instante n/30 s da fonte, recorte 9:16 centrado em cx (0..100),
ampliado 2x com lanczos e nitidez leve (1216x2160)."""
import json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).parent
src = sys.argv[1] if len(sys.argv) > 1 else str(HERE / "assets/fonte.mov")
out = HERE / "assets/frames"; out.mkdir(parents=True, exist_ok=True)
info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().split(",")
SW, SH = int(info[0]), int(info[1])
cw = round(SH * 9 / 16 / 2) * 2
need = {}
for k in json.load(open(HERE / "build/needs.json")):
    n, c = map(int, k.split("_")); need.setdefault(c, set()).add(n)
jobs = []
for c, ns in need.items():
    ns = sorted(n for n in ns if not (out / f"f_{n}_{c}.jpg").exists())
    runs, a, b = [], None, None
    for n in ns:
        if a is None: a = b = n
        elif n <= b + 3: b = n
        else: runs.append((a, b)); a = b = n
    if a is not None: runs.append((a, b))
    x = min(max(0, round(c / 100 * SW - cw / 2)), SW - cw)
    for a, b in runs: jobs.append((c, x, a, b))
print(f"{sum(len(v) for v in need.values())} quadros pedidos, {len(jobs)} trechos a extrair")
for c, x, a, b in jobs:
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{a / 30:.4f}", "-i", src, "-frames:v", str(b - a + 1),
                    "-vf", f"fps=30,crop={cw}:{SH}:{x}:0,scale=1216:2160:flags=lanczos,unsharp=5:5:0.45:5:5:0,format=yuvj420p",
                    "-q:v", "2", "-start_number", str(a), str(out / f"f_%d_{c}.jpg")], check=True)
