#!/usr/bin/env python3
"""Monta a sequência de planos a partir de uma lista de edição (EDL) em JSON.

Uso:
  python3 montar.py edl.json saida.mp4

edl.json:
{
  "fps": 30,
  "planos": [
    {"fonte": "clipe_9x16.mp4", "ini": 26.1, "dur": 2.8,       # duração FINAL na linha do tempo (s)
     "vel": 1.0,                                             # 0.5 = câmera lenta, 1.5 = acelerado
     "zoom": [1.0, 1.08],                                    # zoom no começo e no fim do plano (movimento lento)
     "cor": "padrao"},                                       # preset do grade.sh: padrao|dor|gloria|arquivo (opcional)
    {"preto": 0.6}                                           # tela preta (fim seco como na referência)
  ]
}
Todas as fontes devem estar em 1080x1920 (use reenquadrar.py ou foto_motion.sh antes).
Cada plano dura exatamente "dur", e o tempo total é a soma das durações.
"""
import json
import os
import subprocess
import sys
import tempfile

GRADE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "grade.sh")


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-2000:])


def main(edl_path, out):
    edl = json.load(open(edl_path, encoding="utf-8"))
    fps = edl.get("fps", 30)
    tmp = tempfile.mkdtemp(prefix="montar_")
    parts = []
    for i, p in enumerate(edl["planos"]):
        o = os.path.join(tmp, f"p{i:03d}.mp4")
        n = max(1, round(p.get("dur", p.get("preto", 0)) * fps))
        if "preto" in p:
            run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=black:s=1080x1920:r={fps}", "-frames:v", str(n), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", o])
        else:
            vel = p.get("vel", 1.0); z0, z1 = p.get("zoom", [1.0, 1.0])
            src_dur = n / fps * vel + 0.5
            zexpr = f"({z0}+({z1}-{z0})*n/{n})"
            vf = (f"setpts=(PTS-STARTPTS)/{vel},fps={fps},"
                  f"scale=w='trunc(1080*{zexpr}/2)*2':h='trunc(1920*{zexpr}/2)*2':eval=frame:flags=lanczos,"
                  f"crop=1080:1920,setsar=1,format=yuv420p")
            run(["ffmpeg", "-v", "error", "-y", "-ss", str(p["ini"]), "-t", f"{src_dur:.3f}", "-i", p["fonte"], "-an", "-vf", vf,
                 "-frames:v", str(n), "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", o])
            if p.get("cor"):
                g = o.replace(".mp4", "_g.mp4"); run(["bash", GRADE, o, g, p["cor"]]); o = g
        parts.append(o)
    lst = os.path.join(tmp, "lista.txt")
    open(lst, "w").write("".join(f"file '{x}'\n" for x in parts))
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", str(fps), out])
    total = sum(max(1, round(p.get("dur", p.get("preto", 0)) * fps)) for p in edl["planos"]) / fps
    print(f"{len(parts)} planos, {total:.2f}s -> {out}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
