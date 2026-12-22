"""Recorta os efeitos sonoros dos vídeos de referência (sound effects breakdown) num banco de WAVs.

Uso: python3 sfx_banco.py v1 ... v10, na ordem: breakdown azul, framebyframe (gear), sfx/edit (creme), whooshes (verde),
     aura.fx, Efeitos Sonoros parte 11, Sound effects part 3, Free SFX vol 1, Sound effects part 02, papel/celular,
     Just Sfx (creme, sons suaves de interface; @ieditverse)
Saída: assets/sfx/<nome>.wav (48 kHz, mono, com fade curto, silêncio aparado, pico normalizado)
"""
import subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
OUT = Path(__file__).parent / "assets/sfx"

# nome: (vídeo, início, fim)  — tempos medidos no áudio e conferidos pelo rótulo na tela
CORTES = {
    # v11 "Just Sfx": sons suaves (o usuário quer o vídeo mais limpo)
    "js_tick": (10, 0.18, 0.54), "js_tick2": (10, 1.08, 1.42), "js_typing": (10, 1.49, 2.90), "js_short_whoosh": (10, 5.92, 6.39),
    "js_smooth_whoosh": (10, 7.82, 8.79), "js_pop1": (10, 9.77, 10.44), "js_pop2": (10, 10.55, 10.89), "js_scifi1": (10, 12.73, 13.43),
    "js_scifi2": (10, 14.60, 15.02), "js_click1": (10, 15.40, 15.60), "js_click2": (10, 15.60, 15.80), "js_scifi3": (10, 16.55, 16.97),
    "js_granular": (10, 19.74, 20.30),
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
    # vídeos novos (dez/2026): 6 Efeitos Sonoros parte 11 (@editormaodevaca), 7 Sound effects part 3,
    # 8 Free SFX vol 1, 9 Sound effects part 02, 10 papel/celular (@edittomm); tempos achados por silêncio e rótulo na tela
    "paper": (5, 0.38, 0.63),
    "digits": (5, 0.84, 1.81),
    "film": (5, 2.33, 2.44),
    "film2": (5, 2.59, 2.98),
    "lens_capture": (5, 3.16, 3.50),
    "camera_shutter_b": (5, 4.04, 4.13),
    "camera_shutter_c": (5, 4.24, 4.54),
    "whoosh_low": (5, 5.10, 6.24),
    "whoosh_fast": (5, 7.11, 7.47),
    "metallic_riser": (5, 9.28, 11.85),
    "paper_crumble": (5, 13.66, 15.02),
    "riser_sound": (6, 0.50, 2.92),
    "camera_shutter_d": (6, 3.02, 3.17),
    "camera_shutter_e": (6, 3.35, 3.61),
    "game_menu": (6, 3.68, 4.07),
    "good_idea": (6, 4.23, 5.26),
    "keyboard_press": (6, 5.63, 5.83),
    "punch": (6, 6.03, 6.41),
    "windows_error": (6, 6.86, 7.62),
    "whoosh_c": (6, 9.00, 9.68),
    "wrong_answer": (6, 10.02, 10.74),
    "swoosh": (6, 11.22, 12.27),
    "fast_forward": (6, 13.33, 15.95),
    "riser_metallic": (7, 0.54, 1.85),
    "button_scrolling": (7, 1.99, 2.49),
    "camera_charging": (7, 2.81, 5.21),
    "mechanical_keyboard": (7, 5.30, 6.44),
    "mouse_click": (7, 6.61, 6.78),
    "latex_glove": (7, 7.64, 8.75),
    "flash_whoosh": (7, 8.90, 9.43),
    "lens_adjust": (7, 9.71, 10.13),
    "digital_counting2": (7, 10.27, 12.29),
    "iphone_notification": (7, 12.45, 13.99),
    "bloop": (8, 0.45, 0.66),
    "message": (8, 0.98, 1.29),
    "censor": (8, 1.76, 2.07),
    "cash_ting": (8, 2.45, 2.74),
    "cash_ting2": (8, 2.81, 3.10),
    "click_b": (8, 3.67, 3.85),
    "rake_whoosh": (8, 4.13, 4.72),
    "sudden_suspense": (8, 4.80, 4.89),
    "sudden_suspense2": (8, 5.01, 5.81),
    "short_whoosh_b": (8, 6.38, 7.02),
    "counting_sound": (8, 7.15, 9.03),
    "riser_1": (8, 9.20, 10.16),
    "heavy_hit": (8, 10.61, 13.77),
    "bottle_cork": (8, 13.98, 14.11),
    "energy_shot": (8, 14.88, 17.04),
    "energy_shot2": (8, 17.19, 17.29),
    "pop": (8, 17.61, 17.81),
    "riser_2": (8, 18.25, 19.82),
    "papel_1": (9, 0.13, 1.09),
    "papel_2": (9, 1.78, 1.89),
    "papel_3": (9, 2.66, 2.92),
    "papel_4": (9, 3.05, 3.21),
    "papel_5": (9, 4.98, 6.46),
    "papel_6": (9, 6.64, 8.23),
    "papel_7": (9, 10.33, 10.95),
    "papel_8": (9, 11.78, 12.10),
    "papel_9": (9, 12.42, 13.23),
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
