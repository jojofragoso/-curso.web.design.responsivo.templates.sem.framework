// "A maior rivalidade da Fórmula 1 que nunca aconteceu": 3:4 (1080x1440), cenas por índice de palavra (timing.json).
// Estilo: filmagem em tela cheia (fontes em 1080p) + colagem na base de corte verde (impressos, adesivos de cabeça,
// bandeiras, texto empilhado palavra por palavra), com a câmera sempre andando e mergulhos de um impresso para a tela cheia.
// FILES: JSON estrito (frames16.py lê este bloco). crop = parte útil [x0,y0,x1,y1]; h = altura dos quadros extraídos.
window.FILES = {
  "doc":    { "path": "assets/drive/Rlr8ZMzI1BeffSk.mp4", "crop": [0.03, 0, 0.97, 0.8], "h": 1920 },
  "docT":   { "path": "assets/drive/Rlr8ZMzI1BeffSk.mp4", "crop": [0.05, 0, 0.95, 0.75], "h": 1920 },
  "monaco": { "path": "assets/drive/copy_0E316660-5D0C-4809-9E2E-54655981FEFC.mov", "crop": [0.04, 0, 0.96, 0.82], "h": 1920 },
  "imola":  { "path": "assets/drive/imola94.mp4", "h": 1920 },
  "esp91":  { "path": "assets/drive/8CAEA6C6-C8A5-4389-8CD5-C36A1DAE4E9E.mp4", "crop": [0, 0.28, 1, 0.72], "h": 1000 },
  "bra92":  { "path": "assets/drive/49B8B045-B2F7-4BB7-9BCA-AB6CD7B3B1CD.mp4", "crop": [0, 0.345, 1, 0.65], "h": 1000 },
  "silv93": { "path": "assets/drive/0A0BFC25-252B-4D1B-BF27-18A3E3B48F4D.mp4", "crop": [0, 0.345, 1, 0.655], "h": 1000 },
  "monza":  { "path": "assets/drive/79D83E12-94FA-48A6-BFA7-1EAB7E590A0D.mp4", "crop": [0, 0.225, 1, 0.70], "h": 1100 }
};

window.SCENES = [
  // ---------------------------------------------------------------- gancho: Senna enfrentando Schumacher (Magny-Cours 92)
  { w: 0, full: { f: "doc", src: 175.2, fx: 0.6, fy: 0.3, z0: 1.18, z1: 1.04 },
    cuts: [{ at: 6, f: "doc", src: 199.4, fx: 0.55, fy: 0.3, z0: 1.12, z1: 1.0, flash: true }],
    fx: [{ t: "stack", x: 70, y: 147, until: 8, lines: [{ w0: 0, w1: 1, size: 96, up: true }, { w0: 2, w1: 2, size: 150, up: true, red: true },
           { w0: 3, w1: 5, size: 76, up: true, mt: 8 }, { w0: 6, w1: 7, size: 128, up: true }] },
         { t: "shake", at: 2 }, { t: "shake", at: 6 }] },
  { w: 8, tr: "zoom", em: [10], full: { photo: "mao_peito", fx: 0.5, fy: 0.35, fx1: 0.6, z0: 1.0, z1: 1.14 },
    cuts: [{ at: 10, photo: "dupla_93", fx: 0.5, fy: 0.25, z0: 1.16, z1: 1.0, flash: true }],
    fx: [{ t: "big", text: "3", center: true, y: 260, size: 520, at: 10, cls: "red" }] },
  { w: 12, tr: "zoom", em: [14], full: { f: "doc", src: 412.5, speed: 0.6, gray: true, car: true, fx: 0.5, fy: 0.45, z0: 1.12, z1: 1.0 } },

  // ---------------------------------------------------------------- 1991: o alemão
  { w: 19, tr: "zoom", full: { f: "doc", src: 55.3, fx: 0.45, fx1: 0.52, fy: 0.3, z0: 1.15, z1: 1.0 },
    fx: [{ t: "big", text: "1991", center: true, y: 150, size: 300, at: 20 }] },
  { w: 27, tr: "zoom", em: [30, 32], full: { photo: "schumi_aponta", fx: 0.5, fy: 0.3, z0: 1.0, z1: 1.18 } },
  { w: 33, full: { f: "doc", src: 79.3, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.18 },
    fx: [{ t: "name", text: "Michael Schumacher", sub: "Alemanha · 22 anos", at: 33 }] },
  { w: 35, full: { f: "doc", src: 64.2, fx: 0.47, fy: 0.3, z0: 1.12, z1: 1.0 },
    fx: [{ t: "name", text: "Ayrton Senna", sub: "Brasil", at: 40 }] },
  { w: 42, tr: "zoom", em: [44], full: { f: "doc", src: 48.3, fx: 0.55, fx1: 0.48, fy: 0.3, z0: 1.0, z1: 1.14 },
    fx: [{ t: "big", text: "3×", center: true, y: 180, size: 360, at: 42, cls: "red" }] },
  { w: 47, tr: "zoom", subs: true, em: [54, 58], focus: { word: "DIFERENTES", wordSize: 168, word2: "IGUAIS", red2: true, wordAt: 47, swap: 55,
      a: { name: "senna_oculos", ar: 0.662, xf: 720, xb: 800 }, b: { name: "schumi_dekra", ar: 1.261, xf: 380, xb: 260, k: 0.92 } } },
  { w: 59, em: [62, 66, 70, 71], full: { f: "doc", src: 75.4, fx: 0.5, fy: 0.45, z0: 1.25, z1: 1.05 },
    cuts: [{ at: 63, f: "doc", src: 80.2, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.2 },
           { at: 67, f: "doc", src: 83.2, fx: 0.55, fy: 0.4, z0: 1.15, z1: 1.0 },
           { at: 71, f: "monaco", src: 162.4, fx: 0.5, fy: 0.4, z0: 1.0, z1: 1.15 }],
    fx: [{ t: "shake", at: 70 }] },
  { w: 72, tr: "zoom", em: [78], full: { f: "doc", src: 278.0, car: true, fx: 0.4, fx1: 0.5, fy: 0.55, z0: 1.1, z1: 1.0 },
    fx: [{ t: "bracket", at: 78, x: 290, y: 1010, w: 500, h: 320, label: "1 cm", cls: "red" }] },
  { w: 81, tr: "zoom", em: [89, 91], full: { photo: "podio_monza92", fx: 0.5, fy: 0.3, fy1: 0.45, z0: 1.12, z1: 1.0 },
    fx: [{ t: "big", text: "2º", center: true, y: 160, size: 340, at: 84 }] },
  { w: 92, em: [99], full: { f: "doc", src: 176.3, speed: 0.8, fx: 0.55, fy: 0.3, z0: 1.0, z1: 1.14 } },
  { w: 104, tr: "zoom", subs: true, em: [108, 113], focus: { word: "", word2: "SI MESMO", wordSize: 215, red2: true, wordAt: 104, swap: 108,
      a: { name: "senna_pensativo", ar: 1.052, xf: 420, xb: 300 }, b: { name: "schumi_dekra", ar: 1.261, xf: 650, xb: 780, k: 0.92 } } },

  // ---------------------------------------------------------------- 1992: França e Alemanha
  { w: 114, tr: "zoom", em: [121], full: { f: "doc", src: 175.4, fx: 0.5, fx1: 0.56, fy: 0.3, z0: 1.15, z1: 1.0 },
    fx: [{ t: "big", text: "1992", center: true, y: 150, size: 300, at: 115 }] },
  { w: 122, tr: "zoom", em: [128, 131, 136], full: { f: "doc", src: 177.8, speed: 0.9, fx: 0.45, fy: 0.45, z0: 1.0, z1: 1.1 },
    cuts: [{ at: 133, f: "doc", src: 189.6, fx: 0.55, fy: 0.3, z0: 1.15, z1: 1.02 }] },
  { w: 137, tr: "zoom", em: [142, 148], full: { photo: "dedo_hockenheim", fx: 0.5, fy: 0.3, fx1: 0.6, z0: 1.0, z1: 1.25 } },
  { w: 150, tr: "zoom", em: [152], focus: { word: "NÃO RECUOU", wordSize: 150, wordY: 170, wordAt: 150,
      a: { name: "schumi_bravo", ar: 0.733, xf: 540, xb: 540, k: 1.22 } } },
  { w: 153, em: [154], full: { f: "doc", src: 263.8, car: true, fx: 0.42, fy: 0.5, z0: 1.15, z1: 1.0 }, fx: [{ t: "shake", at: 154 }] },
  { w: 155, tr: "zoom", em: [159, 161], split: { top: { f: "esp91", src: 2.0, fx: 0.5 }, bot: { f: "bra92", src: 6.0, fx: 0.5 } } },
  { w: 162, em: [163], split: { top: { f: "silv93", src: 20.0, fx: 0.5 }, bot: { f: "silv93", src: 28.0, fx: 0.5 } } },
  { w: 164, tr: "zoom", em: [168, 171], full: { f: "docT", src: 277.0, car: true, fx: 0.45, fy: 0.5, z0: 1.1, z1: 1.0 } },
  { w: 172, em: [178, 180], full: { f: "doc", src: 75.6, speed: 0.7, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.25 },
    cuts: [{ at: 179, f: "doc", src: 80.6, fx: 0.5, fy: 0.45, z0: 1.25, z1: 1.05 }] },

  // ---------------------------------------------------------------- 1994: o rei contra o herdeiro
  { w: 183, tr: "zoom", focus: { word: "1994", wordSize: 330, wordAt: 183, swap: 190,
      a: { name: "senna_pensativo", ar: 1.052, xf: 420, xb: 300 }, b: { name: "schumi_dekra", ar: 1.261, xf: 650, xb: 780, k: 0.92 },
      labels: [{ text: "O rei", of: "a", x: 80, y: 1680, at: 187 }, { text: "O herdeiro", of: "b", x: 500, y: 1680, at: 190 }] } },
  { w: 192, full: { f: "doc", src: 308.6, fx: 0.5, fy: 0.3, z0: 1.15, z1: 1.0 },
    fx: [{ t: "big", text: "2", x: 70, y: 147, size: 400, at: 195 }, { t: "stack", x: 330, y: 280, lines: [{ text: "vitórias", size: 92, at: 195 }, { text: "em 2 corridas", size: 76, at: 197 }] }] },
  { w: 198, full: { f: "docT", src: 286.6, fx: 0.5, fy: 0.35, z0: 1.0, z1: 1.1 },
    fx: [{ t: "big", text: "0 pontos", center: true, y: 240, size: 190, at: 201, cls: "red" }] },
  { w: 203, em: [213, 215], full: { f: "monaco", src: 162.0, speed: 0.8, fx: 0.5, fy: 0.4, z0: 1.0, z1: 1.18 },
    cuts: [{ at: 211, f: "doc", src: 83.0, fx: 0.55, fy: 0.4, z0: 1.2, z1: 1.0 }] },

  // ---------------------------------------------------------------- Ímola (som abafado)
  { w: 216, tr: "zoom", muffle: true, em: [218], full: { f: "imola", src: 69.3, speed: 0.6, fx: 0.5, fy: 0.45, z0: 1.12, z1: 1.0 },
    fx: [{ t: "big", text: "Ímola", center: true, y: 180, size: 260, at: 218 }] },
  { w: 222, tr: "zoom", muffle: true, em: [224, 227], full: { f: "doc", src: 412.4, speed: 0.85, car: true, fx: 0.5, fy: 0.45, z0: 1.12, z1: 1.0 } },
  { w: 228, muffle: true, em: [234], full: { f: "doc", src: 415.2, speed: 0.45, gray: true, car: true, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.12 },
    fx: [{ t: "black", at: 233, dur: 1.3 }] },

  // ---------------------------------------------------------------- o pódio sem champanhe
  { w: 235, tr: "black", em: [241, 248], full: { f: "docT", src: 637.2, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.0, z1: 1.12 },
    cuts: [{ at: 245, f: "docT", src: 720.6, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.12, z1: 1.0 }] },

  // ---------------------------------------------------------------- Monza 2000
  { w: 249, tr: "zoom", em: [257, 258], focus: { word: "2000", wordSize: 330, word2: "41", red2: true, wordAt: 249, swap: 259,
      a: { name: "schumi_suzuka", ar: 0.732, xf: 540, xb: 300, k: 1.05 }, b: { name: "senna_pensativo", ar: 1.052, xf: 560, xb: 820 } } },
  { w: 261, tr: "zoom", em: [265, 273], split: { top: { f: "monza", src: 5.0, fx: 0.5 }, bot: { f: "monza", src: 17.4, speed: 0.8, fx: 0.5 }, merge: 273 } },
  { w: 279, em: [281, 291], full: { f: "docT", src: 722.0, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.0, z1: 1.14 },
    cuts: [{ at: 286, f: "docT", src: 728.2, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.14, z1: 1.0 }] },

  // ---------------------------------------------------------------- a pergunta sem resposta
  { w: 294, tr: "zoom", em: [295, 298], full: { f: "doc", src: 413.0, speed: 0.5, gray: true, car: true, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.14 } },
  { w: 299, em: [300, 306], full: { f: "docT", src: 739.0, speed: 0.7, gray: true, fx: 0.5, fy: 0.3, z0: 1.12, z1: 1.0 },
    cuts: [{ at: 305, f: "docT", src: 742.0, speed: 0.7, gray: true, fx: 0.5, fy: 0.3, z0: 1.0, z1: 1.14 }],
    fx: [{ t: "big", text: "?", center: true, y: 220, size: 520, at: 306, cls: "red" }] },
  { w: 312, tr: "zoom", focus: { word: "SENNA", wordSize: 148, word2: "SCHUMACHER", red2: true, wordAt: 312, swap: 314,
      a: { name: "senna_oculos", ar: 0.662, xf: 720, xb: 800 }, b: { name: "schumi_dekra", ar: 1.261, xf: 380, xb: 260, k: 0.92 } } },
  { w: 315, tr: "zoom", em: [315, 322], full: { photo: "dupla_93", fx: 0.5, fy: 0.3, z0: 1.0, z1: 1.12 },
    cuts: [{ at: 322, photo: "conversa_92", fx: 0.5, fy: 0.3, z0: 1.12, z1: 1.0, flash: true }] },
  { w: 327, end: true },
];
