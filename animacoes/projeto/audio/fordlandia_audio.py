# Som do short da Fordlândia: trilha original + efeitos sintetizados (numpy), sincronizados com src/videos/fordlandia/scene.ts.
# Saída: out/fordlandia/mix.wav (48 kHz, duração exata do vídeo), stems e cues.md.
# uso: python3 audio/fordlandia_audio.py <voice.wav> <outdir>
import sys, os, re, json
import numpy as np
from dsp import SR, ns, tt, rng, lp, hp, bp, pan, place, fades, dbg, read_wav, write_wav, make_ir, convolve_st, integrated, true_peak
from instruments import m2f, pluck, vibes, glock, brass, brush, pad, cymbal, timpani, snare, triangle
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
SCENE = open(os.path.join(HERE, "..", "src", "videos", "fordlandia", "scene.ts"), encoding="utf8").read()
# --- lê os tempos T e as cenas direto do scene.ts (uma fonte só de verdade)
T = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"export const T = \{([\s\S]*?)\n\};", SCENE).group(1))}
DUR = round(T["fim"] * 30) / 30
shot_defs = re.findall(r'\{ id: "(\w+)", t: ([^,]+), place', SCENE)
SHOTS = [(i, eval(e.replace("T.", "T_."), {"T_": type("o", (), T)})) for i, e in shot_defs]
CUTS = [t for _, t in SHOTS[1:]]
FLASH = [t for i, t in SHOTS if i in ("detroit", "ship", "key", "office")]
N = ns(DUR)
R = rng(7)


def S(*xs):
    """soma sons de durações diferentes (completa com silêncio)"""
    xs = [np.asarray(x, float) for x in xs]
    n = max(x.shape[-1] for x in xs)
    pad_ = lambda x: np.pad(x, [(0, 0)] * (x.ndim - 1) + [(0, n - x.shape[-1])])
    if any(x.ndim == 2 for x in xs):
        xs = [x if x.ndim == 2 else np.stack([x, x]) for x in xs]
    return sum(pad_(x) for x in xs)


def buf():
    return np.zeros((2, N))


# ============================================================ trilha
BPM = 112
BEAT = 60 / BPM
C = {"C": [48, 52, 55], "Am": [45, 48, 52], "F": [41, 45, 48], "G": [43, 47, 50], "Dm": [38, 41, 45], "E": [40, 44, 47], "G/B": [47, 50, 55], "Em": [40, 43, 47]}
SCALE = [0, 2, 4, 5, 7, 9, 11]


def section(m, t0, t1, prog, mood, r):
    """um trecho da trilha: baixo pizzicato, ostinato de cordas, escovinha, tuba, melodia de vibrafone"""
    nb = int((t1 - t0) / BEAT)
    for b in range(nb):
        t = t0 + b * BEAT
        ch = C[prog[(b // 4) % len(prog)]]
        root = ch[0]
        if mood in ("bright", "play", "luck"):
            # baixo: tônica no 1, quinta no 3
            if b % 4 in (0, 2):
                place(m["bass"], pan(pluck(m2f(root - 12 + (7 if b % 4 == 2 else 0)), 0.9, r, 0.6, 0.35), 0), t)
            # ostinato em colcheias
            for e in range(2):
                n = ch[(b * 2 + e) % 3] + 12
                place(m["str"], pan(pluck(m2f(n), 0.38 if e else 0.5, r, 0.35, 0.6), -0.35 if e else 0.35), t + e * BEAT / 2)
            if b % 2 == 1:
                place(m["perc"], pan(brush(0.45, r, 0.3), 0.2), t)
            if b % 4 == 0 and mood != "luck":
                place(m["bass"], pan(brass(m2f(root - 12), BEAT * 0.8, 0.45, r, "tuba"), 0), t)
            if mood == "play" and b % 2 == 0:
                deg = [0, 2, 4, 2, 5, 4, 2, 1][(b // 2) % 8]
                place(m["mel"], pan(vibes(m2f(60 + SCALE[deg] + (root % 12 == 9) * 0), 0.5, r, 1.2), 0.1), t)
            if mood == "luck" and b % 2 == 0:
                place(m["mel"], pan(glock(m2f(72 + SCALE[(b // 2) % 7]), 0.35, r, 1.0), 0.2), t)
        elif mood == "minor":
            if b % 4 == 0:
                place(m["bass"], pan(pluck(m2f(root - 12), 0.8, r, 1.2, 0.25), 0), t)
                place(m["pad"], pad([m2f(x + 12) for x in ch], BEAT * 4, 0.18, r, att=0.4, rel=0.6, warm=700), t)
            if b % 2 == 1:
                place(m["mel"], pan(vibes(m2f(ch[2] + 12 + (2 if b % 8 == 3 else 0)), 0.35, r, 1.4), -0.2), t)
        elif mood == "tense":
            if b % 2 == 0:
                place(m["bass"], pan(pluck(m2f(45 - 12), 0.9, r, 0.5, 0.2), 0), t)
            place(m["str"], pan(pluck(m2f(57 + (1 if b % 4 == 3 else 0)), 0.3, r, 0.25, 0.7), 0.3), t + BEAT / 2)
            if b % 4 == 0:
                place(m["perc"], pan(timpani(m2f(33), 0.55, r, 1.4), 0), t)
        elif mood == "golden":
            if b % 4 == 0:
                place(m["pad"], pad([m2f(x + 12) for x in ch], BEAT * 4, 0.22, r, att=0.8, rel=1.0, warm=800), t)
                place(m["bass"], pan(pluck(m2f(root - 12), 0.7, r, 1.6, 0.2), 0), t)
            if b % 2 == 0:
                deg = [4, 2, 0, 2, 4, 5, 4, 2][(b // 2) % 8]
                place(m["mel"], pan(vibes(m2f(64 + SCALE[deg] - 2 * (deg > 4)), 0.45, r, 1.8), 0.15), t)


def music():
    m = {k: buf() for k in ("bass", "str", "perc", "mel", "pad", "fx")}
    r = rng(11)
    # abertura no céu: pad crescendo + brilhos
    place(m["pad"], pad([m2f(60), m2f(64), m2f(67), m2f(71)], 7.6, 0.28, r, att=2.5, rel=1.4, warm=1200), 0.0)
    for k in range(10):
        place(m["mel"], pan(glock(m2f(84 + SCALE[(k * 3) % 7]), 0.22, r, 1.4), (k % 3 - 1) * 0.6), 0.4 + k * 0.55)
    place(m["perc"], pan(cymbal(0.25, r, 3.0, 0.6), 0), T["nunca"] - 0.05)
    sec = [
        (T["y1928"] - 0.3, T["seringueiros"] - 0.3, ["C", "Am", "F", "G"], "bright"),
        (T["seringueiros"] - 0.3, T["sabe"] - 0.2, ["F", "G", "C", "Am"], "play"),
        (T["sabe"] - 0.2, T["trabalhadores"] - 0.3, ["Am", "F", "Dm", "E"], "minor"),
        (T["trabalhadores"] - 0.3, T["sorte"] - 0.2, ["Am"], "tense"),
        (T["sorte"] - 0.2, T["azar"] - 0.05, ["C", "F", "G", "C"], "luck"),
        (T["azar"] + 0.5, T["y1945"] - 0.3, ["Am", "Dm", "E", "Am"], "minor"),
        (T["y1945"] - 0.3, T["henry"] - 0.4, ["C", "G/B", "Am", "F"], "golden"),
    ]
    for a, b, prog, mood in sec:
        # alinha cada trecho no tempo da batida mais próxima
        section(m, a, b, prog, mood, r)
    # revolta: caixa em rufo crescendo até o "quebraram"
    t0, t1 = T["cansaram"] - 0.2, T["quebraram"]
    k = 0
    while t0 + k / 22 < t1:
        tk = t0 + k / 22
        place(m["perc"], pan(snare(0.25 + 0.6 * (tk - t0) / (t1 - t0), r, 0.12, buzz=True), 0.1), tk)
        k += 1
    place(m["perc"], pan(cymbal(0.8, r, 2.6), 0), T["quebraram"])
    # "Por azar": pancada menor + corte da trilha
    place(m["str"], pan(brass(m2f(44), 0.5, 0.8, r, "stab"), 0) + pan(brass(m2f(51), 0.5, 0.6, r, "stab"), 0), T["azar"] - 0.02)
    # final: ta-dá irônico
    tf = T["henry"] - 0.3
    for j, n in enumerate([67, 72, 76]):
        place(m["str"], pan(pluck(m2f(n), 0.6, r, 0.5, 0.6), 0.2), tf + j * 0.16)
    place(m["mel"], pan(glock(m2f(84), 0.4, r, 2.0), 0), T["pisou"])
    place(m["str"], pan(pluck(m2f(60), 0.7, r, 1.2), 0) + pan(pluck(m2f(67), 0.5, r, 1.2), 0.3) + pan(pluck(m2f(76), 0.45, r, 1.2), -0.3), T["cidade"] + 0.45)
    place(m["pad"], pad([m2f(48), m2f(55), m2f(64)], 1.2, 0.2, r, att=0.2, rel=0.6), T["cidade"] + 0.45)
    gains = {"bass": 1.0, "str": 0.8, "perc": 0.7, "mel": 0.7, "pad": 0.9, "fx": 1.0}
    out = sum(m[k] * gains[k] for k in m)
    out = convolve_st(out, make_ir(1.1, 3)) * 0.25 + out
    return out


# ============================================================ efeitos
def blip(f0, f1, dur=0.12, vel=0.6):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.4))
    return fades(y * vel, 0.001, 0.02)


def thud(vel=0.8, f=70):
    t = tt(0.35)
    y = np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) * np.exp(-t / 0.08) + lp(R.standard_normal(len(t)), 600) * np.exp(-t / 0.03) * 0.6
    return fades(y * vel, 0.001, 0.05)


def laugh(r, base=150, n=6, scale=1.0):
    d = n * 0.16 + 0.1
    k = ns(d)
    t = np.arange(k) / SR
    f0 = base * (1.25 - 0.3 * t / d) * (1 + 0.06 * np.sin(2 * np.pi * 6.2 * t))
    forms = G.vowel_track(k, [(0, "a"), (d, "A")])
    syl = (np.sin(np.pi * np.clip((t % 0.16) / 0.11, 0, 1)) ** 1.5) * (t % 0.16 < 0.11)
    amp = syl * np.clip(1 - t / (d * 1.15), 0.2, 1)
    y = G.vox(f0, forms, amp, r, scale, tilt=1.0, breath=0.45)
    return fades(y, 0.005, 0.05)


def sneeze(r, base=260, scale=1.15):
    d1 = 0.5
    k = ns(d1)
    t = np.arange(k) / SR
    f0 = base * (1 + 0.5 * t / d1)
    a1 = G.vox(f0, G.vowel_track(k, [(0, "a"), (d1, "a")]), np.clip(t / 0.05, 0, 1) * (0.25 + 0.5 * t / d1), r, scale, breath=0.4)
    k2 = ns(0.35)
    t2 = np.arange(k2) / SR
    tch = bp(r.standard_normal(k2), 2200, 7000, 2) * np.exp(-t2 / 0.07) * 1.4
    oo = G.vox(np.full(k2, base * 1.2), G.vowel_track(k2, [(0, "u"), (0.35, "u")]), np.clip(t2 / 0.02, 0, 1) * np.exp(-t2 / 0.12), r, scale, breath=0.5)
    return np.concatenate([a1, tch + 0.6 * oo])


def efeitos():
    s = {k: buf() for k in ("amb", "fx")}
    r = rng(3)
    shot_at = lambda t: [i for i, a in SHOTS if a <= t][-1]
    # --- ambiência: vento no céu, mata (pássaros) em cada cena externa
    wind = G.breeze(5.6, r, level=1.4, bright=1400)
    place(s["amb"], wind * np.linspace(1, 0.3, wind.shape[1])[None, :], 0)
    outdoor = {"aerial", "cup", "laugh", "laugh2", "native", "rows", "sabe", "blight", "noon", "flee", "newtown", "street", "ship", "key", "money", "tiny", "empty"}
    for i, (sid, a) in enumerate(SHOTS):
        b = SHOTS[i + 1][1] if i + 1 < len(SHOTS) else DUR
        if sid in outdoor and b - a > 0.5:
            ch = G.bird_chirps(b - a, r, density=0.7 if sid in ("native", "cup", "sabe", "laugh2") else 0.35)
            x = np.asarray(ch)
            place(s["amb"], x * 0.5 if x.ndim == 2 else pan(x * 0.5, r.uniform(-0.6, 0.6)), a)
        if sid == "noon":
            place(s["amb"], pan(G.crickets(b - a, r, 4) * 0.6, 0), a)
    # --- passagens: whoosh em cada corte, brilho nos flashes, nuvens
    for c in CUTS:
        place(s["fx"], pan(G.whoosh(0.45, r, peak=0.25, tail=0.15), r.uniform(-0.4, 0.4)) * 0.35, c - 0.3)
    for f in FLASH:
        place(s["fx"], pan(glock(m2f(96), 0.3, r, 1.2) + glock(m2f(91), 0.25, r, 1.2), 0) * 0.6, f)
    place(s["fx"], pan(G.whoosh(1.6, r, peak=0.5, f_lo=200, f_hi=1400, tail=0.5), -0.3) * 0.9, 0.6)
    place(s["fx"], pan(G.whoosh(1.2, r, peak=0.45, f_lo=300, f_hi=2400), 0.3) * 0.8, 2.6)
    # fábrica no fim do mergulho: marteladas e toras
    for k in range(4):
        place(s["fx"], pan(G.hammer_hit(r, 0.7), 0.4) * 0.35, 3.9 + k * 0.42)
    # "nunca deu borracha": tigela vazia (plim triste) + trombone descendo
    place(s["fx"], pan(blip(900, 500, 0.25, 0.4), 0), T["nunca"] + 0.3)
    place(s["fx"], pan(brass(m2f(55), 0.9, 0.55, r, "soft", fall=-3), 0) * 0.6, T["prestasse"] - 0.1)
    # Detroit: buzina de Modelo T, chave-registradora dos ingleses, carimbo
    place(s["fx"], pan(brass(m2f(58), 0.18, 0.5, r, "stab") + brass(m2f(58), 0.18, 0.5, r, "stab"), -0.3) * 0.5, T["rei"] - 0.1)
    place(s["fx"], pan(thud(0.5, 90), 0.2), T["pneus"] - 0.05)
    place(s["fx"], S(pan(S(glock(m2f(88), 0.5, r, 1.0), glock(m2f(93), 0.4, r, 1.2)), 0.3) * 0.7, pan(G.clink(r) * 0.6, 0.3)), T["ingleses"] - 0.05)
    place(s["fx"], pan(thud(1.0, 60), 0), T["comprou"] + 0.05)
    # navio: apito
    place(s["fx"], pan(brass(m2f(41), 1.4, 0.6, r, "soft") + brass(m2f(48), 1.4, 0.4, r, "soft"), -0.4) * 0.8, T["mandou"] + 0.2)
    # casas, hospital, piscina, golfe, comida: "pop" subindo
    pops = [T["casa"] + k * 0.06 for k in range(0, 11, 2)] + [T["hospital"], T["piscina"], T["golfe"] - 0.4, T["hamburguer"] - 0.1, T["aveia"] - 0.1, T["bebida"] - 0.1]
    for k, p in enumerate(pops):
        place(s["fx"], pan(blip(300 + 40 * (k % 6), 900 + 60 * (k % 6), 0.11, 0.45), ((k % 3) - 1) * 0.4), p)
    # "Proibida": buzina de erro
    t = tt(0.45)
    buzz = np.sign(np.sin(2 * np.pi * 130 * t)) * 0.3 + np.sign(np.sin(2 * np.pi * 138 * t)) * 0.3
    place(s["fx"], pan(fades(lp(buzz, 1800), 0.005, 0.05), 0) * 0.5, T["proibida"] - 0.05)
    # golfe: tacada, bolinha some no mato; risadas
    place(s["fx"], pan(G.whoosh(0.25, r, peak=0.2, f_lo=800, f_hi=4000), -0.3) * 0.6, T["seringueiros"] + 0.55)
    place(s["fx"], pan(blip(2400, 2000, 0.05, 0.6), -0.3), T["seringueiros"] + 0.72)
    for k in range(3):
        place(s["fx"], pan(laugh(rng(20 + k), 120 + 25 * k, 7 - k, 1.0 + 0.05 * k), (k - 1) * 0.5) * 0.55, T["riram"] - 0.05 + k * 0.09)
        place(s["fx"], pan(laugh(rng(30 + k), 130 + 20 * k, 8, 1.0 + 0.04 * k), (k - 1) * 0.5) * 0.65, T["riram2"] - 0.05 + k * 0.07)
    # fileiras brotando em linha de montagem: pops em sequência + "plin" de fábrica
    for row in range(9):
        place(s["fx"], pan(blip(250 + row * 35, 700 + row * 60, 0.1, 0.35), (row - 4) / 5), T["fila"] - 0.3 + row * 0.22)
    # sala: espirro + turma espirrando
    place(s["fx"], pan(sneeze(rng(40), 280, 1.25), 0) * 0.8, T["espirra"] - 0.55)
    for k in range(6):
        place(s["fx"], pan(sneeze(rng(41 + k), 300 + 25 * k, 1.3), (k % 3 - 1) * 0.6)[:, ns(0.35):] * 0.45, T["turma"] - 0.1 + k * 0.18)
    # praga: folhas secas estalando
    place(s["fx"], pan(G.rattle(3.0, r, density=40) * 0.25, 0), T["folha"] - 0.2)
    # bandejão: colherada de aveia, bandeja
    place(s["fx"], pan(thud(0.6, 140) + bp(R.standard_normal(ns(0.35)), 200, 900) * np.exp(-tt(0.35) / 0.06) * 0.5, 0.2), T["comida"] - 0.02)
    for k in range(3):
        place(s["fx"], pan(G.clink(r) * 0.4, -0.3 + 0.3 * k), T["bandejao"] + k * 0.15)
    # revolta: gritaria, quebra-quebra, pratos
    for k in range(6):
        place(s["fx"], pan(G.babble(2.4, rng(60 + k), 120 + 12 * k, 1.0 + 0.03 * k, rate=6, active=0.9), (k - 2.5) / 3) * 0.35, T["cansaram"] - 0.3)
        place(s["fx"], pan(G.hurrah(rng(70 + k), 130 + 10 * k, 1.0), (k - 2.5) / 3) * 0.4, T["quebraram"] - 0.05 + k * 0.08)
    place(s["fx"], pan(G.wood_crack(r), 0) * 0.8, T["quebraram"])
    for k in range(10):
        place(s["fx"], pan(G.clink(r, None, 0.2, 1.2) * 0.6, r.uniform(-0.8, 0.8)), T["quebraram"] + 0.05 + k * 0.09)
    # fuga: passos correndo, bote na água, remadas
    for k in range(10):
        place(s["fx"], pan(G.stroll_step(r, 0.8) * 0.5, 0.2), T["fugiram"] - 0.2 + k * 0.15)
    place(s["fx"], S(pan(thud(0.6, 110), 0.3), pan(bp(R.standard_normal(ns(0.6)), 300, 3000) * np.exp(-tt(0.6) / 0.15) * 0.3, 0.3)), T["barcos"] + 0.05)
    # cidade nova: pops; máquina: clanks e pneus quicando
    for k in range(10):
        place(s["fx"], pan(blip(350 + k * 30, 900 + k * 40, 0.1, 0.35), ((k % 3) - 1) * 0.5), T["nova"] - 0.4 + k * 0.05)
    place(s["fx"], pan(blip(200, 600, 0.3, 0.5), 0.4), T["abaixo"] - 0.2)
    for k in range(12):
        tk = T["azar"] + 0.2 + k * 0.28
        place(s["fx"], pan(G.hammer_hit(r, 0.4) * 0.25, 0.3), tk)
        place(s["fx"], pan(blip(180, 90, 0.18, 0.5), r.uniform(-0.3, 0.5)), tk + 2.0)
    # 1945: chave, chuva de dinheiro, saquinho, trombone
    for k in range(4):
        place(s["fx"], pan(G.clink(r, 3000 + 400 * k, 0.15) * 0.4, -0.2), T["devolveu"] + k * 0.05)
    for k in range(40):
        place(s["fx"], pan(thud(0.35, 80 + (k % 5) * 12), r.uniform(-0.7, 0.7)) * 0.6, T["vinte"] - 0.15 + (k % 20) * 0.045 + (k // 20) * 0.2 + 0.55)
    place(s["fx"], pan(glock(m2f(88), 0.5, r) + glock(m2f(95), 0.4, r), 0) * 0.6, T["vinte"])
    place(s["fx"], pan(blip(1800, 2200, 0.08, 0.3), 0), T["duzentos"] + 0.25)
    place(s["fx"], pan(brass(m2f(50), 0.35, 0.6, r, "soft") , 0) * 0.5, T["mil"])
    place(s["fx"], pan(brass(m2f(49), 0.35, 0.6, r, "soft"), 0) * 0.5, T["mil"] + 0.38)
    place(s["fx"], pan(brass(m2f(48), 1.0, 0.6, r, "soft", fall=-2), 0) * 0.5, T["mil"] + 0.76)
    return s


# ============================================================ mix
def main():
    vpath, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    v, sr = read_wav(vpath)
    assert sr == SR, sr
    v = np.atleast_2d(v)
    if v.shape[0] == 1:
        v = np.concatenate([v, v])
    voice = np.zeros((2, N))
    voice[:, : min(N, v.shape[1])] = v[:, :N]
    words = json.load(open(os.path.join(os.path.dirname(vpath), "words.json")))
    mus = music()[:, :N]
    fx = efeitos()
    amb, sfx = fx["amb"][:, :N], fx["fx"][:, :N]
    # ducking da trilha sob a voz (−9 dB durante a fala, volta em 0,45 s)
    env = np.zeros(N)
    for w in words:
        env[ns(w["s"] - 0.08): ns(w["e"] + 0.15)] = 1
    k = ns(0.3)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    duck = dbg(-9) ** np.clip(env, 0, 1)
    v_lufs = integrated(voice)
    m_lufs = integrated(mus)
    # música uns 15 dB abaixo da voz quando fala (+3 dB do padrão "música baixinha"), efeitos 6 dB abaixo da música cheia
    mus *= dbg(v_lufs - 9 - m_lufs)
    s_l = integrated(sfx + 1e-9)
    sfx *= dbg(v_lufs - 8 - s_l)
    amb *= dbg(v_lufs - 20 - integrated(amb + 1e-9))
    mix = voice + mus * duck[None, :] + sfx + amb
    # volume de TikTok (~−15 LUFS) + limitador com olhar à frente (pico em −1 dBFS)
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    mix *= dbg(-15 - integrated(mix))
    ceil = dbg(-1.2)
    look = ns(0.004)
    env = maximum_filter1d(np.max(np.abs(mix), axis=0), size=2 * look + 1)
    g = np.minimum(1.0, ceil / np.maximum(env, 1e-9))
    g = uniform_filter1d(maximum_filter1d(1 - g, size=ns(0.03)), size=ns(0.01))
    mix *= (1 - g)[None, :]
    mix = np.clip(mix, -dbg(-1), dbg(-1))
    write_wav(os.path.join(out, "mix.wav"), mix)
    write_wav(os.path.join(out, "music.wav"), mus * duck[None, :])
    write_wav(os.path.join(out, "sfx.wav"), sfx + amb)
    lines = ["# cues da Fordlândia", f"duração {DUR:.3f} s, voz {v_lufs:.1f} LUFS, mix {integrated(mix):.1f} LUFS, pico {20*np.log10(np.max(np.abs(mix))):.1f} dBFS", ""]
    lines += [f"- {a:6.2f}s  {i}" for i, a in SHOTS]
    open(os.path.join(out, "cues.md"), "w").write("\n".join(lines))
    print("\n".join(lines[:2]))


if __name__ == "__main__":
    main()
