// "A maior rivalidade da Fórmula 1 que nunca aconteceu" — 16:9, cenas por índice de palavra (timing.json).
// FILES: fontes de vídeo (JSON estrito: frames16.py lê este bloco). crop = parte útil [x0,y0,x1,y1]; ar = proporção do recorte.
window.FILES = {
  "doc":    { "path": "assets/drive/Rlr8ZMzI1BeffSk.mp4", "ar": 1.778 },
  "docT":   { "path": "assets/drive/Rlr8ZMzI1BeffSk.mp4", "crop": [0, 0, 1, 0.8], "ar": 2.222 },
  "imola":  { "path": "assets/drive/imola94.mp4", "ar": 1.778 },
  "monaco": { "path": "assets/drive/copy_0E316660-5D0C-4809-9E2E-54655981FEFC.mov", "crop": [0.04, 0, 0.96, 0.82], "ar": 1.99 },
  "esp91":  { "path": "assets/drive/8CAEA6C6-C8A5-4389-8CD5-C36A1DAE4E9E.mp4", "crop": [0, 0.28, 1, 0.72], "ar": 1.28 },
  "bra92":  { "path": "assets/drive/49B8B045-B2F7-4BB7-9BCA-AB6CD7B3B1CD.mp4", "crop": [0, 0.345, 1, 0.65], "ar": 1.84 },
  "silv93": { "path": "assets/drive/0A0BFC25-252B-4D1B-BF27-18A3E3B48F4D.mp4", "crop": [0, 0.345, 1, 0.655], "ar": 1.81 },
  "lap1":   { "path": "assets/drive/05EDE6B8-5868-42D6-ADFB-C45625214543.mp4", "crop": [0, 0.28, 1, 0.72], "ar": 1.28 },
  "monza":  { "path": "assets/drive/79D83E12-94FA-48A6-BFA7-1EAB7E590A0D.mp4", "crop": [0, 0.225, 1, 0.70], "ar": 1.18 },
  "ivT":    { "path": "assets/drive/FmZQq4N3aqhYIqn.mp4", "crop": [0, 0, 1, 0.84], "ar": 2.12 }
};

window.SCENES = [
  // gancho: já no quadro 0, nítido, com o título escrito
  { w: 0, photo: { photo: "conversa_92", fy: 0.3, z0: 1.0, z1: 1.06 },
    cuts: [{ at: 8, photo: "dupla_grade", fy: 0.38, z0: 1.0, z1: 1.07 }],
    fx: [{ t: "hook", lines: ["A MAIOR RIVALIDADE DA FÓRMULA 1", "QUE <em>NUNCA</em> ACONTECEU"], until: 8 },
         { t: "title", text: "3 TEMPORADAS", at: 10, until: 12, y: 300, size: 220 }] },
  { w: 12, tr: "fade", video: { f: "imola", src: 88, speed: 0.7, gray: true, car: true, z0: 1.1, z1: 1.0 } },

  // 1991: chega o alemão
  { w: 19, video: { f: "doc", src: 56.5, speed: 0.9, fy: 0.35 }, cuts: [{ at: 27, f: "doc", src: 59.5, fy: 0.35 }],
    fx: [{ t: "title", text: "1991", at: 20, until: 27, y: 250, size: 300 }] },
  { w: 33, video: { f: "doc", src: 79.2, z0: 1.0, z1: 1.12, fy: 0.5 },
    fx: [{ t: "name", text: "MICHAEL SCHUMACHER", sub: "ALEMANHA · 22 ANOS", at: 33 }] },
  { w: 35, video: { f: "monaco", src: 147.5, speed: 0.9, fy: 0.35 },
    fx: [{ t: "name", text: "AYRTON SENNA", sub: "BRASIL", at: 40 }] },
  { w: 42, poster: { cuts: [{ photo: "senna_pensativo", x: 1250, h: 980, cx: 1250, cy: 560, r: 360 }],
    giant: [{ text: "3×", x: 560, y: 60, size: 780 }] }, subsY: 820 },

  // por fora diferentes, por dentro iguais
  { w: 47, split: { l: { photo: "senna_capacete_grama", fx: 0.42, fy: 0.4, name: "SENNA" }, r: { photo: "schumi_dekra", fx: 0.5, fy: 0.4, name: "SCHUMACHER" }, merge: 55 },
    fx: [{ t: "title", text: "IGUAIS", at: 57, until: 59, y: 300, size: 300, cls: "red" }] },
  { w: 59, video: { f: "doc", src: 89, car: true }, em: [62, 66, 70],
    cuts: [{ at: 63, f: "monaco", src: 158, fy: 0.4 }, { at: 67, f: "doc", src: 238.5, fy: 0.45, z0: 1.0, z1: 1.1 }, { at: 72, f: "lap1", src: 5, car: true }] },
  { w: 81, photo: { photo: "podio_monza92", fy: 0.32, z0: 1.0, z1: 1.1 }, em: [91],
    fx: [{ t: "title", text: "2º", at: 84, until: 88, y: 240, size: 340 }] },

  // Senna percebe o perigo
  { w: 92, video: { f: "doc", src: 176, speed: 0.85, fy: 0.4 } },
  { w: 104, photo: { photo: "dupla_grade", fy: 0.38, z0: 1.0, z1: 1.04 }, em: [113],
    fx: [{ t: "box", at: 105, until: 113, w: 190, h: 230, keys: [{ at: 105, x: 1090, y: 400 }, { at: 108, x: 712, y: 390 }] }] },

  // 1992: França e Alemanha
  { w: 114, video: { f: "doc", src: 175.5, speed: 0.9, fy: 0.4 }, em: [131],
    cuts: [{ at: 122, f: "doc", src: 184, speed: 0.9, fy: 0.4 }, { at: 126, photo: "mao_peito", fit: "cover", fx: 0.45, fy: 0.55, z0: 1.04, z1: 1.18 }] },
  { w: 137, photo: { photo: "dedo_hockenheim", fit: "cover", fx: 0.7, fy: 0.3, z0: 1.0, z1: 1.16 },
    fx: [{ t: "name", text: "HOCKENHEIM", sub: "ALEMANHA · 1992", at: 139, until: 145, y: 120 }] },

  // ele acelerou: roda a roda
  { w: 150, video: { f: "doc", src: 753, z0: 1.0, z1: 1.08 }, em: [154], cuts: [{ at: 153, f: "doc", src: 274, car: true }] },
  { w: 155, video: { f: "esp91", src: 3, car: true },
    cuts: [{ at: 160, f: "bra92", src: 6, car: true }, { at: 162, f: "silv93", src: 20, car: true }],
    fx: [{ t: "name", text: "ESPANHA", sub: "1991", at: 156, until: 160, y: 120 }, { t: "name", text: "BRASIL", sub: "1992", at: 160, until: 162, y: 120 },
         { t: "name", text: "SILVERSTONE", sub: "1993", at: 162, until: 164, y: 120 }] },
  { w: 164, video: { f: "lap1", src: 12, car: true }, cuts: [{ at: 172, photo: "dupla_93", fy: 0.3, z0: 1.0, z1: 1.06 }] },

  // 1994: o rei contra o herdeiro
  { w: 183, poster: { cuts: [],
    cards: [{ photo: "senna_champanhe", x: 560, y: 600, w: 600, h: 690, fx: 0.5, fy: 0.25, rot: -3, at: 187 },
            { photo: "schumi_dekra", x: 1370, y: 600, w: 820, h: 540, fx: 0.62, fy: 0.3, rot: 2.5, at: 189 }],
    giant: [{ text: "1994", y: 120, size: 600 }],
    labels: [{ text: "O REI", x: 560, y: 60, at: 188 }, { text: "O HERDEIRO", x: 1380, y: 60, at: 190 }] }, em: [191], subsY: 860 },
  { w: 192, video: { f: "doc", src: 308.5, fy: 0.35 }, em: [202],
    cuts: [{ at: 198, f: "docT", src: 286.5, fy: 0.5 }],
    fx: [{ t: "name", text: "BRASIL E PACÍFICO", sub: "1994", at: 193, until: 198, y: 120 }, { t: "title", text: "0 PONTOS", at: 200, until: 203, y: 260, size: 240, cls: "red" }] },
  { w: 203, video: { f: "monaco", src: 162, speed: 0.8, z0: 1.0, z1: 1.14, fy: 0.4 } },

  // Ímola
  { w: 216, tr: "fade", muffle: true, video: { f: "imola", src: 69.3, speed: 0.6 } },
  { w: 222, muffle: true, video: { f: "imola", src: 72, speed: 0.8, car: true }, cuts: [{ at: 225, f: "doc", src: 412.5, speed: 0.85, car: true }] },
  { w: 228, muffle: true, em: [234], video: { f: "imola", src: 118, speed: 0.5, gray: true, car: true, z0: 1.0, z1: 1.1 },
    fx: [{ t: "black", at: 233, dur: 1.1 }] },

  // o pódio sem champanhe
  { w: 235, tr: "black", video: { f: "ivT", src: 0.5, speed: 0.8, gray: true, fy: 0.3 }, em: [248],
    cuts: [{ at: 242, f: "docT", src: 637, speed: 0.8, gray: true, fy: 0.4 }] },

  // Monza 2000
  { w: 249, video: { f: "monza", src: 5, car: true }, cuts: [{ at: 254, f: "monza", src: 6.5, car: true }, { at: 257, f: "monza", src: 10 }],
    fx: [{ t: "name", text: "MONZA", sub: "2000", at: 252, until: 254, y: 120 }, { t: "count", from: 0, to: 41, at: 257, until: 261, dur: 1.0, y: 250, size: 330, cls: "red" }] },
  { w: 261, muffle: true, video: { f: "monza", src: 16 }, em: [278],
    cuts: [{ at: 266, f: "monza", src: 18.5, speed: 0.9 }, { at: 273, f: "monza", src: 21, speed: 0.75, z0: 1.0, z1: 1.1 }] },
  { w: 279, photo: { photo: "schumi_sozinho", fit: "cover", z0: 1.12, z1: 1.0, fy: 0.5 }, em: [293],
    cuts: [{ at: 288, photo: "senna_contraluz", fit: "cover", fy: 0.4, z0: 1.0, z1: 1.08 }] },

  // a pergunta sem resposta
  { w: 294, tr: "fade", photo: { photo: "dupla_grupo", fit: "cover", gray: true, fy: 0.4 },
    cuts: [{ at: 299, f: "imola", src: 100, speed: 0.6, gray: true, car: true }, { at: 305, photo: "dupla_93", gray: true, fy: 0.3 }] },
  { w: 312, poster: { cuts: [{ photo: "senna_pensativo", x: 560, h: 880, cx: 560, cy: 580, r: 330 }],
    cards: [{ photo: "schumi_bone", x: 1380, y: 560, w: 720, h: 480, fx: 0.55, fy: 0.35, rot: -2.5, at: 314 }],
    giant: [{ text: "IGUAIS", y: 150, size: 520, at: 315 }] }, subsY: 860 },
  { w: 322, tr: "fade", photo: { photo: "mao_peito", fit: "cover", fx: 0.45, fy: 0.45, z0: 1.0, z1: 1.12 }, em: [326] },
  { w: 327, end: true },
];
