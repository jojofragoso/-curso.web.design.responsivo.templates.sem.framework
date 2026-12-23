// "A maior rivalidade da Fórmula 1 que nunca aconteceu": 3:4 (1080x1440), cenas por índice de palavra (timing.json).
// Estilo: filmagem em tela cheia (fontes em 1080p) + colagem na base de corte verde (impressos, adesivos de cabeça,
// bandeiras, texto empilhado palavra por palavra), com a câmera sempre andando e mergulhos de um impresso para a tela cheia.
// FILES: JSON estrito (frames16.py lê este bloco). crop = parte útil [x0,y0,x1,y1]; h = altura dos quadros extraídos.
window.FILES = {
  "doc":    { "path": "assets/drive/Rlr8ZMzI1BeffSk.mp4", "crop": [0.03, 0, 0.97, 0.8], "h": 1440 },
  "docT":   { "path": "assets/drive/Rlr8ZMzI1BeffSk.mp4", "crop": [0, 0, 1, 0.8], "h": 1440 },
  "monaco": { "path": "assets/drive/copy_0E316660-5D0C-4809-9E2E-54655981FEFC.mov", "crop": [0.04, 0, 0.96, 0.82], "h": 1440 },
  "imola":  { "path": "assets/drive/imola94.mp4", "h": 760 },
  "esp91":  { "path": "assets/drive/8CAEA6C6-C8A5-4389-8CD5-C36A1DAE4E9E.mp4", "crop": [0, 0.28, 1, 0.72], "h": 760 },
  "bra92":  { "path": "assets/drive/49B8B045-B2F7-4BB7-9BCA-AB6CD7B3B1CD.mp4", "crop": [0, 0.345, 1, 0.65], "h": 760 },
  "silv93": { "path": "assets/drive/0A0BFC25-252B-4D1B-BF27-18A3E3B48F4D.mp4", "crop": [0, 0.345, 1, 0.655], "h": 760 },
  "monza":  { "path": "assets/drive/79D83E12-94FA-48A6-BFA7-1EAB7E590A0D.mp4", "crop": [0, 0.225, 1, 0.70], "h": 900 }
};

window.SCENES = [
  // ---------------------------------------------------------------- gancho: Senna enfrentando Schumacher (Magny-Cours 92)
  { w: 0, full: { f: "doc", src: 175.2, fx: 0.6, fy: 0.3, z0: 1.18, z1: 1.04 },
    cuts: [{ at: 6, f: "doc", src: 199.4, fx: 0.55, fy: 0.3, z0: 1.12, z1: 1.0, flash: true }],
    fx: [{ t: "stack", x: 70, y: 110, until: 8, lines: [{ w0: 0, w1: 1, size: 96, up: true }, { w0: 2, w1: 2, size: 150, up: true, red: true },
           { w0: 3, w1: 5, size: 76, up: true, mt: 8 }, { w0: 6, w1: 7, size: 128, up: true }] },
         { t: "shake", at: 2 }, { t: "shake", at: 6 }] },
  { w: 8, tr: "zoom", mat: { cam: [{ x: 540, y: 720, z: 1.08 }, { at: 11, x: 540, y: 740, z: 1.0 }], items: [
      { t: "print", photo: "dupla_grade", x: 280, y: 330, w: 420, h: 420, rot: -7, at: 8, fy: 0.35 },
      { t: "print", photo: "mao_peito", x: 790, y: 560, w: 470, h: 330, rot: 6, at: 9 },
      { t: "print", photo: "dupla_93", x: 330, y: 1130, w: 400, h: 500, rot: -4, at: 10, fy: 0.3 },
      { t: "big", text: "3", x: 600, y: 760, size: 560, at: 10, cls: "red" },
      { t: "stack", x: 70, y: 620, lines: [{ w0: 8, w1: 9, size: 76 }] },
      { t: "stack", x: 560, y: 1290, lines: [{ w0: 11, w1: 11, size: 96 }] },
    ] } },
  { w: 12, tr: "zoom", em: [14], full: { f: "doc", src: 412.5, speed: 0.6, gray: true, car: true, fx: 0.5, fy: 0.45, z0: 1.12, z1: 1.0 } },

  // ---------------------------------------------------------------- 1991: o alemão
  { w: 19, mat: { cam: [{ x: 540, y: 640, z: 1.06 }, { at: 23, x: 540, y: 760, z: 1.0 }], dive: { id: "sch" }, items: [
      { t: "big", text: "1991", center: true, y: 70, size: 330, at: 20 },
      { t: "print", id: "sch", f: "doc", src: 55.3, x: 540, y: 820, w: 820, h: 560, rot: -3, at: 21, fx: 0.45 },
      { t: "flag", c: "de", x: 900, y: 500, w: 210, rot: 9, at: 23 },
      { t: "stack", x: 80, y: 1140, lines: [{ w0: 21, w1: 22, size: 76 }, { w0: 23, w1: 23, size: 124 }, { w0: 24, w1: 26, size: 76 }] },
    ] } },
  { w: 27, tr: "dive", em: [30], full: { f: "doc", src: 58.2, fx: 0.48, fy: 0.3, z0: 1.0, z1: 1.1 } },
  { w: 33, full: { f: "doc", src: 79.3, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.18 },
    fx: [{ t: "name", text: "Michael Schumacher", sub: "Alemanha · 22 anos", at: 33 }] },
  { w: 35, full: { f: "doc", src: 64.2, fx: 0.47, fy: 0.3, z0: 1.12, z1: 1.0 },
    fx: [{ t: "name", text: "Ayrton Senna", sub: "Brasil", at: 40 }] },
  { w: 42, tr: "zoom", mat: { cam: [{ x: 540, y: 700, z: 1.05 }, { at: 45, x: 560, y: 760, z: 1.0 }], items: [
      { t: "big", text: "3×", x: 60, y: 90, size: 330, at: 42, cls: "red" },
      { t: "stack", x: 590, y: 150, lines: [{ w0: 43, w1: 43, size: 76 }, { w0: 44, w1: 44, size: 104 }, { w0: 45, w1: 46, size: 76 }] },
      { t: "sticker", name: "senna_pensativo", ar: 0.883, x: 430, y: 840, h: 680, rot: -4, at: 42 },
      { t: "flag", c: "br", x: 880, y: 600, w: 220, rot: 10, at: 43 },
      { t: "print", f: "doc", src: 48.3, x: 800, y: 1190, w: 470, h: 330, rot: 6, at: 44, fx: 0.55 },
    ] } },

  // ---------------------------------------------------------------- por fora diferentes, por dentro iguais
  { w: 47, tr: "zoom", subs: true, em: [54, 58], focus: { word: "DIFERENTES", wordSize: 168, word2: "IGUAIS", red2: true, wordAt: 47, swap: 55,
      a: { name: "senna_pensativo", ar: 1.052, xf: 420, xb: 300 }, b: { name: "schumi_dekra", ar: 1.261, xf: 650, xb: 780, k: 0.92 } } },

  // ---------------------------------------------------------------- fome, perder, agressivos, frios (cortes rápidos)
  { w: 59, em: [62, 66, 70, 71], full: { f: "doc", src: 75.4, fx: 0.5, fy: 0.45, z0: 1.25, z1: 1.05 },
    cuts: [{ at: 63, f: "doc", src: 80.2, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.2 },
           { at: 67, f: "doc", src: 83.2, fx: 0.55, fy: 0.4, z0: 1.15, z1: 1.0 },
           { at: 71, f: "monaco", src: 162.4, fx: 0.5, fy: 0.4, z0: 1.0, z1: 1.15 }],
    fx: [{ t: "shake", at: 70 }] },
  { w: 72, tr: "zoom", mat: { cam: [{ x: 540, y: 700, z: 1.0 }, { at: 78, x: 540, y: 700, z: 1.12 }], items: [
      { t: "stack", x: 70, y: 70, lines: [{ w0: 72, w1: 72, size: 110 }, { w0: 73, w1: 75, size: 76 }] },
      { t: "print", id: "esp", f: "esp91", src: 4.0, freeze: 78, car: true, x: 540, y: 720, w: 1000, h: 640, rot: -2, at: 72 },
      { t: "bracket", at: 78, x: 420, y: 700, w: 300, h: 230, label: "1 cm", cls: "red" },
      { t: "stack", x: 70, y: 1110, lines: [{ w0: 76, w1: 77, size: 76 }, { w0: 78, w1: 78, size: 124, red: true }, { w0: 79, w1: 80, size: 76 }] },
    ] } },
  { w: 81, mat: { cam: [{ x: 540, y: 720, z: 1.06 }, { at: 86, x: 560, y: 740, z: 1.0 }], items: [
      { t: "print", photo: "podio_monza92", x: 330, y: 760, w: 470, h: 660, rot: -5, at: 81, fy: 0.35 },
      { t: "big", text: "2º", x: 560, y: 160, size: 340, at: 84 },
      { t: "stack", x: 560, y: 610, lines: [{ w0: 86, w1: 88, size: 76 }, { w0: 89, w1: 89, size: 104 }, { w0: 90, w1: 90, size: 76 }, { w0: 91, w1: 91, size: 92, red: true }] },
      { t: "stack", x: 80, y: 70, lines: [{ w0: 81, w1: 85, size: 76 }] },
    ] } },

  // ---------------------------------------------------------------- Senna percebe o perigo
  { w: 92, em: [99], full: { f: "doc", src: 176.3, speed: 0.8, fx: 0.55, fy: 0.3, z0: 1.0, z1: 1.14 } },
  { w: 104, tr: "zoom", subs: true, em: [108, 113], focus: { word: "", word2: "SI MESMO", wordSize: 215, red2: true, wordAt: 104, swap: 108,
      a: { name: "senna_pensativo", ar: 1.052, xf: 420, xb: 300 }, b: { name: "schumi_dekra", ar: 1.261, xf: 650, xb: 780, k: 0.92 } } },

  // ---------------------------------------------------------------- 1992: França e Alemanha
  { w: 114, mat: { cam: [{ x: 540, y: 640, z: 1.05 }, { at: 120, x: 540, y: 760, z: 1.0 }], dive: { id: "mc" }, items: [
      { t: "big", text: "1992", center: true, y: 70, size: 330, at: 115 },
      { t: "print", id: "mc", f: "doc", src: 175.4, x: 540, y: 800, w: 900, h: 560, rot: -2, at: 116, fx: 0.5 },
      { t: "flag", c: "fr", x: 880, y: 470, w: 210, rot: 8, at: 121 },
      { t: "stack", x: 80, y: 1150, lines: [{ w0: 116, w1: 119, size: 76 }, { w0: 120, w1: 121, size: 118 }] },
    ] } },
  { w: 122, tr: "dive", em: [128, 131, 136], full: { f: "doc", src: 177.8, speed: 0.9, fx: 0.45, fy: 0.45, z0: 1.0, z1: 1.1 },
    cuts: [{ at: 133, f: "doc", src: 189.6, fx: 0.55, fy: 0.3, z0: 1.15, z1: 1.02 }] },
  { w: 137, tr: "zoom", mat: { cam: [{ x: 540, y: 720, z: 1.0 }, { at: 142, x: 500, y: 620, z: 1.18 }], items: [
      { t: "stack", x: 70, y: 60, lines: [{ w0: 137, w1: 138, size: 76 }, { w0: 139, w1: 140, size: 112 }] },
      { t: "flag", c: "de", x: 900, y: 150, w: 190, rot: 8, at: 140 },
      { t: "print", photo: "dedo_hockenheim", x: 540, y: 700, w: 980, h: 640, rot: -3, at: 137, fx: 0.5, fy: 0.3 },
      { t: "bracket", at: 142, x: 520, y: 520, w: 240, h: 220, cls: "red" },
      { t: "stack", x: 70, y: 1070, lines: [{ w0: 141, w1: 144, size: 76 }, { w0: 145, w1: 146, size: 76 }, { w0: 147, w1: 149, size: 116, red: true }] },
    ] } },

  // ---------------------------------------------------------------- ele não recuou, acelerou
  { w: 150, em: [152, 154], full: { f: "doc", src: 753.6, fx: 0.62, fy: 0.3, z0: 1.0, z1: 1.12 },
    cuts: [{ at: 153, f: "doc", src: 263.8, car: true, fx: 0.42, fy: 0.5, z0: 1.12, z1: 1.0 }], fx: [{ t: "shake", at: 154 }] },

  // ---------------------------------------------------------------- roda a roda: Espanha, Brasil, Silverstone
  { w: 155, tr: "zoom", mat: { cam: [{ x: 540, y: 720, z: 1.04 }, { at: 160, x: 540, y: 930, z: 1.0 }, { at: 162, x: 540, y: 1120, z: 1.0 }], items: [
      { t: "stack", x: 70, y: 20, lines: [{ w0: 155, w1: 157, size: 118 }] },
      { t: "print", f: "esp91", src: 2.0, car: true, x: 540, y: 420, w: 940, h: 480, rot: -3, at: 155, from: "left" },
      { t: "flag", c: "es", x: 930, y: 190, w: 190, rot: 9, at: 159 },
      { t: "stack", x: 90, y: 690, lines: [{ w0: 158, w1: 159, size: 84 }] },
      { t: "print", f: "bra92", src: 6.0, car: true, x: 540, y: 1010, w: 940, h: 480, rot: 3, at: 160, from: "right" },
      { t: "flag", c: "br", x: 150, y: 780, w: 180, rot: -8, at: 161 },
      { t: "stack", x: 600, y: 1270, lines: [{ w0: 160, w1: 161, size: 84 }] },
      { t: "print", f: "silv93", src: 20.0, car: true, x: 540, y: 1580, w: 940, h: 480, rot: -2, at: 162, from: "bottom" },
      { t: "flag", c: "gb", x: 930, y: 1350, w: 180, rot: 7, at: 163 },
      { t: "stack", x: 90, y: 1690, lines: [{ w0: 162, w1: 163, size: 84 }] },
    ] } },
  { w: 164, mat: { cam: [{ x: 540, y: 700, z: 1.0 }, { at: 169, x: 540, y: 690, z: 1.15 }], items: [
      { t: "print", f: "silv93", src: 28.0, car: true, x: 540, y: 660, w: 1020, h: 600, rot: 1, at: 164 },
      { t: "stack", x: 70, y: 1040, lines: [{ w0: 164, w1: 166, size: 76 }, { w0: 167, w1: 168, size: 124 }, { w0: 169, w1: 171, size: 76, red: true }] },
    ] } },
  { w: 172, em: [178, 180], full: { f: "doc", src: 75.6, speed: 0.7, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.25 },
    cuts: [{ at: 179, f: "doc", src: 80.6, fx: 0.5, fy: 0.45, z0: 1.25, z1: 1.05 }] },

  // ---------------------------------------------------------------- 1994: o rei contra o herdeiro
  { w: 183, tr: "zoom", mat: { cam: [{ x: 540, y: 700, z: 1.1 }, { at: 189, x: 540, y: 740, z: 1.0 }], items: [
      { t: "big", text: "1994", center: true, y: 60, size: 340, at: 183 },
      { t: "sticker", name: "senna_pensativo", ar: 0.883, x: 300, y: 790, h: 580, rot: -6, at: 187 },
      { t: "flag", c: "br", x: 150, y: 470, w: 170, rot: -9, at: 188 },
      { t: "big", text: "×", center: true, y: 1040, size: 170, at: 189, cls: "red" },
      { t: "sticker", name: "schumi_dekra", ar: 0.807, x: 790, y: 800, h: 620, rot: 6, at: 190 },
      { t: "flag", c: "de", x: 940, y: 470, w: 170, rot: 9, at: 191 },
      { t: "stack", x: 90, y: 1160, lines: [{ text: "O rei", size: 104, at: 188 }] },
      { t: "stack", x: 560, y: 1190, lines: [{ text: "O herdeiro", size: 84, at: 191, red: true }] },
    ] } },
  { w: 192, full: { f: "doc", src: 308.6, fx: 0.5, fy: 0.3, z0: 1.15, z1: 1.0 },
    fx: [{ t: "big", text: "2", x: 70, y: 110, size: 400, at: 195 }, { t: "stack", x: 330, y: 210, lines: [{ text: "vitórias", size: 92, at: 195 }, { text: "em 2 corridas", size: 76, at: 197 }] }] },
  { w: 198, full: { f: "docT", src: 286.6, fx: 0.5, fy: 0.35, z0: 1.0, z1: 1.1 },
    fx: [{ t: "big", text: "0 pontos", center: true, y: 180, size: 190, at: 201, cls: "red" }] },
  { w: 203, em: [213, 215], full: { f: "monaco", src: 162.0, speed: 0.8, fx: 0.5, fy: 0.4, z0: 1.0, z1: 1.18 },
    cuts: [{ at: 211, f: "doc", src: 83.0, fx: 0.55, fy: 0.4, z0: 1.2, z1: 1.0 }] },

  // ---------------------------------------------------------------- Ímola (som abafado)
  { w: 216, tr: "zoom", muffle: true, mat: { dark: true, cam: [{ x: 540, y: 720, z: 1.06 }, { at: 220, x: 540, y: 760, z: 1.0 }], items: [
      { t: "big", text: "Ímola", center: true, y: 80, size: 260, at: 218 },
      { t: "flag", c: "it", x: 900, y: 420, w: 190, rot: 8, at: 218 },
      { t: "print", f: "imola", src: 69.3, speed: 0.6, x: 540, y: 780, w: 980, h: 560, rot: -2, at: 216 },
      { t: "stack", x: 80, y: 1150, lines: [{ w0: 219, w1: 221, size: 96 }] },
    ] } },
  { w: 222, tr: "zoom", muffle: true, em: [224, 227], full: { f: "doc", src: 412.4, speed: 0.85, car: true, fx: 0.5, fy: 0.45, z0: 1.12, z1: 1.0 } },
  { w: 228, muffle: true, em: [234], full: { f: "doc", src: 415.2, speed: 0.45, gray: true, car: true, fx: 0.5, fy: 0.45, z0: 1.0, z1: 1.12 },
    fx: [{ t: "black", at: 233, dur: 1.3 }] },

  // ---------------------------------------------------------------- o pódio sem champanhe
  { w: 235, tr: "black", em: [241, 248], full: { f: "docT", src: 637.2, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.0, z1: 1.12 },
    cuts: [{ at: 245, f: "docT", src: 720.6, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.12, z1: 1.0 }] },

  // ---------------------------------------------------------------- Monza 2000
  { w: 249, tr: "zoom", mat: { cam: [{ x: 540, y: 700, z: 1.06 }, { at: 257, x: 540, y: 720, z: 1.0 }], items: [
      { t: "stack", x: 70, y: 70, lines: [{ w0: 249, w1: 251, size: 96 }, { w0: 252, w1: 253, size: 76 }] },
      { t: "flag", c: "it", x: 900, y: 140, w: 180, rot: 8, at: 253 },
      { t: "print", f: "monza", src: 5.0, car: true, x: 540, y: 620, w: 960, h: 560, rot: 2, at: 249 },
      { t: "big", from: 0, to: 41, center: true, y: 1150, size: 280, at: 257, dur: 0.9, cls: "red" },
      { t: "stack", x: 70, y: 930, lines: [{ w0: 254, w1: 256, size: 76 }, { w0: 258, w1: 260, size: 96 }] },
    ] } },
  { w: 261, tr: "zoom", mat: { dark: true, cam: [{ x: 540, y: 720, z: 1.0 }, { at: 273, x: 540, y: 760, z: 1.06 }], items: [
      { t: "stack", x: 70, y: 60, lines: [{ w0: 261, w1: 265, size: 76 }] },
      { t: "print", f: "monza", src: 17.4, x: 540, y: 560, w: 1000, h: 720, rot: 0, at: 261, z0: 1.0, z1: 1.12 },
      { t: "stack", x: 70, y: 960, lines: [{ w0: 266, w1: 272, size: 76 }, { w0: 273, w1: 273, size: 140, red: true }, { w0: 274, w1: 278, size: 76 }] },
    ] } },
  { w: 279, em: [281, 291], full: { f: "docT", src: 722.0, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.0, z1: 1.14 },
    cuts: [{ at: 286, f: "docT", src: 728.2, speed: 0.8, gray: true, fx: 0.5, fy: 0.35, z0: 1.14, z1: 1.0 }] },

  // ---------------------------------------------------------------- a pergunta sem resposta
  { w: 294, tr: "zoom", mat: { dark: true, cam: [{ x: 540, y: 640, z: 1.04 }, { at: 297, x: 540, y: 700, z: 1.0 }], items: [
      { t: "print", f: "doc", src: 413.0, speed: 0.5, gray: true, x: 540, y: 500, w: 940, h: 560, rot: -3, at: 294 },
      { t: "stack", x: 70, y: 900, lines: [{ w0: 294, w1: 295, size: 130 }, { w0: 296, w1: 298, size: 76 }] },
    ] } },
  { w: 299, mat: { dark: true, cam: [{ x: 540, y: 700, z: 1.04 }, { at: 305, x: 540, y: 760, z: 1.0 }], items: [
      { t: "print", f: "silv93", src: 36.0, speed: 0.6, gray: true, x: 540, y: 440, w: 960, h: 540, rot: 3, at: 299 },
      { t: "stack", x: 70, y: 760, lines: [{ w0: 299, w1: 300, size: 104 }, { w0: 301, w1: 304, size: 76 }] },
      { t: "big", text: "?", x: 760, y: 820, size: 520, at: 306, cls: "red" },
      { t: "stack", x: 70, y: 1110, lines: [{ w0: 305, w1: 306, size: 104 }, { w0: 307, w1: 311, size: 76 }] },
    ] } },
  { w: 312, tr: "zoom", mat: { cam: [{ x: 540, y: 740, z: 1.08 }, { at: 314, x: 540, y: 760, z: 1.0 }], items: [
      { t: "print", photo: "conversa_92", x: 540, y: 690, w: 600, h: 750, rot: -3, at: 312, fy: 0.3 },
      { t: "sticker", name: "senna_pensativo", ar: 0.883, x: 210, y: 1130, h: 420, rot: -8, at: 312 },
      { t: "sticker", name: "schumi_dekra", ar: 0.807, x: 880, y: 1140, h: 440, rot: 7, at: 314 },
      { t: "stack", x: 0, y: 40, align: "center", lines: [{ w0: 312, w1: 312, size: 120 }, { w0: 313, w1: 314, size: 78 }] },
    ] } },
  { w: 315, tr: "zoom", em: [315, 322], full: { photo: "dupla_93", fx: 0.5, fy: 0.3, z0: 1.0, z1: 1.12 },
    cuts: [{ at: 322, photo: "conversa_92", fx: 0.5, fy: 0.3, z0: 1.12, z1: 1.0, flash: true }] },
  { w: 327, end: true },
];
