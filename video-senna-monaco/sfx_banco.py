"""Recorta os efeitos sonoros dos vídeos de referência (sound effects breakdown) num banco de WAVs.

Uso: python3 sfx_banco.py r2.mp4 r4.mp4 r5.mp4 r6.mp4 assets/sfx_ref7.mp4   (na ordem: breakdown azul, framebyframe, sfx/edit, whooshes, aura.fx motion)
Saída: assets/sfx/<nome>.wav (48 kHz, mono, com fade curto, silêncio aparado, pico normalizado)
"""
import subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
OUT = Path(__file__).parent / "assets/sfx"

# nome: (vídeo, início, fim)  — tempos medidos no áudio e conferidos pelo rótulo na tela
CORTES = {
    "click_1": (0, 1.07, 1.16), "click_2": (0, 1.27, 1.36),
    "click_3": (0, 4.45, 4.55), "click_4": (0, 4.78, 4.88),
    "click5_1": (0, 8.11, 8.18), "click5_2": (0, 8.20, 8.27), "click5_3": (0, 8.27, 8.35),
    "click5_4": (0, 8.37, 8.44), "click5_5": (0, 8.45, 8.52),
    "ratchet_run": (0, 1.73, 3.50), "ratchet": (0, 6.52, 6.80),
    "shutter_1": (0, 3.72, 3.95), "shutter_2": (0, 4.06, 4.30), "shutter_click": (0, 5.19, 5.45),
    "whoosh_a": (0, 8.62, 9.05), "whoosh_b": (0, 10.50, 10.95),
    "riser_clicks": (0, 0.02, 0.92),
    "gear": (1, 0.27, 1.20), "cinematic_whoosh": (1, 2.97, 4.90), "digital_counting": (1, 6.30, 7.32),
    "phone_tap": (2, 0.02, 0.24), "soft_whoosh": (2, 0.29, 1.26), "harsh_whoosh": (2, 1.29, 2.68),
    "keyboard": (2, 13.10, 18.25),
    "short_whoosh": (3, 0.0, 0.88), "short_whoosh2": (3, 1.0, 1.85), "hollow_whoosh": (3, 2.07, 4.18),
    "attack_whoosh": (3, 4.21, 6.69), "low_whoosh": (3, 6.71, 8.18), "low_slow_whoosh": (3, 8.53, 9.66),
    "quick_whoosh": (3, 10.09, 10.60), "blast_whoosh": (3, 10.89, 13.64),
    # vídeo 5 (aura.fx, "sound effects for motion")
    "glass_shine": (4, 0.28, 1.20), "inertia_ramp": (4, 2.00, 3.55), "camera_flash": (4, 4.42, 4.80),
    "glitch": (4, 5.98, 6.26), "camera_charge": (4, 7.18, 7.70), "riser": (4, 9.47, 10.20),
    "low_rise": (4, 11.10, 12.00), "thunder": (4, 12.86, 15.00),
    **{f"itap_{i}": (1, a, a + 0.09) for i, a in enumerate([1.28, 1.55, 1.81, 1.97, 2.11, 2.28, 2.43, 2.65])},
}


def load(f):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def save(name, x):
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def main(vids):
    OUT.mkdir(parents=True, exist_ok=True)
    audio = [load(v) for v in vids]
    for name, (vi, a, b) in CORTES.items():
        x = audio[vi][int(a * SR): int(b * SR)].copy()
        # apara silêncio nas pontas
        thr = np.abs(x).max() * 0.01
        nz = np.where(np.abs(x) > thr)[0]
        x = x[max(0, nz[0] - int(0.003 * SR)): nz[-1] + int(0.02 * SR)]
        f = min(len(x) // 4, int(0.004 * SR)); x[:f] *= np.linspace(0, 1, f)
        g = min(len(x) // 3, int(0.03 * SR)); x[-g:] *= np.linspace(1, 0, g)
        save(name, x / (np.abs(x).max() + 1e-9) * 0.89)
    # dentes individuais da catraca e toques de digitação, para contagens e texto letra a letra
    for src, prefix, gapms in (("ratchet_run", "tooth", 25), ("keyboard", "key", 40)):
        a, b = CORTES[src][1:]; x = audio[CORTES[src][0]][int(a * SR): int(b * SR)]
        hop = 96; env = np.array([np.abs(x[i:i + hop]).max() for i in range(0, len(x) - hop, hop)])
        thr = env.max() * 0.35; k = 0; last = -1e9
        for i in range(1, len(env)):
            if env[i] > thr and env[i - 1] <= thr and (i - last) * hop > gapms * SR / 1000:
                s = i * hop - int(0.002 * SR); seg = x[max(0, s): s + int(0.07 * SR)].copy()
                seg[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
                save(f"{prefix}_{k:02d}", seg / (np.abs(seg).max() + 1e-9) * 0.89); k += 1; last = i
                if k >= 12: break
        print(f"{prefix}: {k} recortes")
    print("banco:", len(list(OUT.glob('*.wav'))), "arquivos em", OUT)


if __name__ == "__main__":
    main(sys.argv[1:])
