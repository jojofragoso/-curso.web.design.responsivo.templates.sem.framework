// "O garoto que Mônaco ignorou" — cenas por índice de palavra (timing.json).
// Fonte principal: assets/fonte.mov (Drive, 1920x1080). Extras: assets/costas.mp4 (McLaren de costas), fotos em assets/fotos.
// enter: { type: "portal", x, y } (a cena nova abre num círculo a partir de um ponto)
//        { type: "reflex", x, y, w, h, r } (a cena nova aparece refletida dentro de um visor/retrovisor e cresce)
// muffle: som abafado (como dentro do capacete) · open: o som abre de uma vez com impacto
const H84 = ["MONACO GRAND PRIX", "MONTE CARLO · 03.06.1984", "A. SENNA — TOLEMAN TG184"];
const H88 = ["MONACO GRAND PRIX", "MONTE CARLO · 15.05.1988", "A. SENNA — McLAREN MP4/4"];
const HREI = ["MONACO GRAND PRIX", "1987 · 1989 – 1993", "A. SENNA — 6 VITÓRIAS"];
window.SCENES = [
  // 0 — gancho: Senna nítido no quadro 0, frase escrita, círculo vermelho, relance da glória
  { w: 0, hud: H84, open: true,
    video: { src: 12.6, speed: 1, track: "w", ww: 1500, wcx: 0.6, z0: 1.0, z1: 1.08, nopull: true,
      cuts: [{ atT: 1.12, photo: "trofeu_monaco_sorriso", flash: true }, { atT: 1.58, src: 13.4, track: "w", ww: 1500, wcx: 0.6, flash: true }] },
    fx: [{ type: "hook", lines: ["Eles ignoraram", "esse garoto"], y: 1190, until: 5 },
         { type: "circle", atT: 0.2, untilT: 1.1, x: 720, y: 760, rx: 125, ry: 160, sw: 10 }] },

  // 1 — Mônaco, 1984 (som abafado)
  { w: 5, muffle: true, video: { src: 8.4, speed: 1, track: "w", ww: 1750, z0: 1.12, z1: 1.0 },
    titles: [{ at: 6, text: "1984", size: 420, y: 1180, style: "red" }] },

  // 2 — o garoto de boné azul
  { w: 7, muffle: true, video: { src: 10.4, speed: 1, track: "w", ww: 1750, wcx: 0.62, z0: 1.15, z1: 1.02,
      cuts: [{ at: 15, src: 43.2, speed: 1, track: "w", ww: 1750, wcx: 0.45 }, { at: 18, src: 10.0, speed: 1, track: "w", ww: 1750 }] },
    em: [16, 18],
    titles: [{ at: 15, text: "milagre", size: 300, y: 1180 }] },

  // 3 — a corrida na chuva (o som abre)
  { w: 23, open: true, hud: H84, video: { src: 126.2, speed: 1, track: "c", cx: 0.5, z0: 1.12, z1: 1.0,
      cuts: [{ at: 29, src: 132.0, speed: 0.8, track: "c", cx: 0.5 }, { at: 32, src: 214.2, speed: 1, track: "c", cx: 0.5 },
             { at: 37, src: 224.0, speed: 1, track: "c", cx: 0.5 }, { at: 42, src: 476.0, speed: 0.9, track: "c", cx: 0.5 }] },
    em: [26, 29, 39, 40],
    fx: [{ type: "year", at: 39, end: 45, from: 13, to: 2, prefix: "P", label: "POSIÇÃO", x: 540, y: 1330 }],
    titles: [{ at: 26, text: "temporal", size: 260, y: 1180, style: "outline" }] },

  // 4 — engolindo Prost / bandeira vermelha
  { w: 46, video: { src: 186.4, speed: 1, track: "c", cx: 0.5, z0: 1.1, z1: 1.0,
      cuts: [{ at: 50, src: 164.0, speed: 1, track: "c", cx: 0.5 }, { at: 53, src: 486.0, speed: 1, track: "w", ww: 1750 },
             { at: 58, src: 106.0, speed: 0.8, track: "x", cx: 0.5 }] },
    em: [48, 49, 57],
    fx: [{ type: "lower", at: 48, until: 50, name: "Alain Prost", role: "McLaren · líder da corrida", y: 1180 },
         { type: "stamp", at: 57, until: 58, text: "INTERROMPIDA", x: 540, y: 1300 }] },

  // 5 — o príncipe sorria para o francês; a princesa
  { w: 63, muffle: true, video: { src: 9.2, speed: 1, track: "w", ww: 1750, wcx: 0.42, z0: 1.12, z1: 1.0,
      cuts: [{ at: 72, src: 12.4, speed: 1, track: "x", cx: 0.47 }] },
    em: [66, 67, 73, 74],
    fx: [{ type: "lower", at: 66, until: 72, name: "Príncipe Rainier III", role: "Soberano de Mônaco", y: 1180 },
         { type: "lower", at: 73, name: "Princesa Stéphanie", role: "Filha do príncipe", y: 1180 },
         { type: "circle", at: 75, x: 540, y: 640, rx: 200, ry: 250 }] },

  // 6 — pôster: o estreante brasileiro
  { w: 80, muffle: true, poster: { photo: "toleman_sorriso84", meta: "AYRTON SENNA\nTOLEMAN-HART · Nº 19\nBRASIL · 24 ANOS", r: 360, cy: 1000, h: 1500 },
    em: [82, 84, 85],
    titles: [{ at: 81, text: "senna", size: 400, y: 1100 }, { at: 84, text: "estreante", size: 260, y: 1160, style: "red" }] },

  // 7 — o troféu, a cabeça baixa
  { w: 86, muffle: true, video: { src: 15.0, speed: 1, track: "w", ww: 1750, z0: 1.0, z1: 1.1,
      cuts: [{ at: 94, src: 16.8, speed: 0.8, track: "w", ww: 1600, gray: true }, { at: 98, src: 18.4, speed: 0.7, track: "x", cx: 0.46, gray: true }] },
    em: [93, 96],
    titles: [{ at: 93, text: "invisível", size: 260, y: 1180, style: "outline" }] },

  // 8 — a elite
  { w: 99, muffle: true, video: { src: 0.4, speed: 1, track: "w", ww: 1800, z0: 1.15, z1: 1.0, gray: true },
    em: [101, 107],
    titles: [{ at: 101, text: "elite", size: 420, y: 1180, style: "outline" }, { at: 107, text: "sul-americano", size: 165, y: 1200, style: "red" }] },

  // 9 — eles não faziam ideia (zoom no visor; a próxima cena abre de dentro dele)
  { w: 111, muffle: true, video: { src: 99.2, speed: 1, track: "x", cx: 0.5, z0: 1.0, z1: 1.2 },
    em: [116, 120],
    titles: [{ at: 119, text: "ignorar", size: 340, y: 1180, style: "red" }] },

  // 10 — Mônaco, a pista (portal a partir do visor, som abre com o motor)
  { w: 121, open: true, hud: ["CIRCUIT DE MONACO", "3,3 KM DE RUAS · 19 CURVAS", "MONTE CARLO"], enter: { type: "portal", x: 540, y: 820 },
    video: { src: 254.2, speed: 1, track: "x", cx: 0.5, z0: 1.1, z1: 1.0 },
    em: [126, 129],
    fx: [{ type: "map", at: 122, until: 129, label: "Circuito de Mônaco · 3,3 km de ruas", x: 40, y: 900, w: 1000 }],
    titles: [{ at: 126, text: "estreita", size: 300, y: 1180 }, { at: 129, text: "perigosa", size: 300, y: 1180, style: "red" }] },

  // 11 — muros a centímetros; um detalhe e acabou (congela na batida de 88)
  { w: 133, video: { src: 328.0, speed: 1, track: "x", cx: 0.5, z0: 1.12, z1: 1.0, freeze: 147,
      cuts: [{ at: 135, src: 304.2, speed: 1, track: "c", cx: 0.5 }, { at: 137, src: 248.4, speed: 1, track: "c", cx: 0.5 },
             { at: 140, src: 262.0, speed: 1, track: "c", cx: 0.5 }, { at: 145, src: 510.4, speed: 0.8, track: "c", cx: 0.5 }] },
    em: [135, 137, 141, 147],
    titles: [{ at: 137, text: "centímetros", size: 200, y: 1180 }, { at: 141, text: "zero erro", size: 250, y: 1180, style: "outline", until: 145 }],
    fx: [{ type: "stamp", at: 147, text: "ACABOU", x: 540, y: 1300 }] },

  // 12 — pôster: coisas que ninguém conseguia explicar
  { w: 148, hud: H88, poster: { photo: "capacete_mp44", meta: "AYRTON SENNA\nMcLAREN-HONDA MP4/4\nTEMPORADA 1988", r: 380, cy: 1000, h: 1550 },
    em: [153, 159],
    titles: [{ at: 151, text: "ali", size: 460, y: 1080 }, { at: 157, text: "inexplicável", size: 190, y: 1180, style: "red" }] },

  // 13 — a volta perfeita de 1988
  { w: 160, video: { src: 249.0, speed: 1, track: "c", cx: 0.5, z0: 1.12, z1: 1.0,
      cuts: [{ at: 164, src: 254.6, speed: 1, track: "x", cx: 0.5 }, { at: 169, photo: "senna_prost_carro" },
             { at: 174, src: 262.4, speed: 1, track: "c", cx: 0.5 }, { at: 180, src: 266.0, speed: 0.5, track: "c", cx: 0.5 }] },
    em: [161, 166, 172, 181],
    fx: [{ type: "counter", at: 175, end: 179, to: 1427, dec: 3, prefix: "+", suffix: "s", label: "NA POLE POSITION", x: 540, y: 1330 }],
    titles: [{ at: 161, text: "1988", size: 420, y: 1180, style: "red" }, { at: 166, text: "perfeita", size: 300, y: 1180 }] },

  // 14 — outra dimensão (olhos no balaclava -> capacete)
  { w: 182, video: { src: 436.2, speed: 0.8, track: "x", cx: 0.5, z0: 1.05, z1: 1.2,
      cuts: [{ at: 190, src: 240.2, speed: 0.7, track: "x", cx: 0.45 }] },
    em: [189, 196],
    titles: [{ at: 188, text: "instinto", size: 300, y: 1180, style: "outline" }, { at: 195, text: "outra dimensão", size: 170, y: 1180, style: "red" }] },

  // 15 — o domínio (a cena nova aparece refletida no visor e cresce)
  { w: 197, hud: HREI, enter: { type: "reflex", x: 540, y: 760, w: 760, h: 300, r: 150 },
    video: { src: 310.4, speed: 1, track: "c", cx: 0.5, z0: 1.1, z1: 1.0 },
    em: [201],
    titles: [{ at: 200, text: "domínio", size: 330, y: 1180, style: "red" }] },

  // 16 — seis vitórias
  { w: 202, video: { src: 413.0, speed: 0.8, track: "w", ww: 1750, z0: 1.1, z1: 1.0 },
    em: [202],
    fx: [{ type: "ring", at: 202, end: 203, dots: 6, lit: 6, count: true, number: "6", sub: "EM MÔNACO", label: "VITÓRIAS", x: 540, y: 1320, r: 200 }] },

  // 16b — cinco seguidas
  { w: 204, video: { photo: "mp48_aceno93", z0: 1.12, z1: 1.0 },
    em: [204, 205],
    fx: [{ type: "year", at: 204, end: 205, from: 1989, to: 1993, label: "CINCO SEGUIDAS", x: 540, y: 1330 }] },

  // 17 — ninguém venceu tanto
  { w: 206, video: { src: 346.0, speed: 1, track: "w", ww: 1750, z0: 1.12, z1: 1.0,
      cuts: [{ at: 214, src: 236.4, speed: 1, track: "x", cx: 0.42, gray: true }, { at: 218, src: 414.0, speed: 0.8, track: "w", ww: 1750, flash: true }] },
    em: [209, 215, 217, 218],
    titles: [{ at: 209, text: "história", size: 300, y: 1180 }, { at: 215, text: "schumacher", size: 200, y: 1180, style: "outline" },
             { at: 217, text: "hamilton", size: 260, y: 1180, style: "outline" }, { at: 218, text: "ninguém", size: 330, y: 1180, style: "red" }] },

  // 18 — o garoto de cabeça baixa voltou para tomar o principado
  { w: 219, video: { src: 18.0, speed: 0.7, track: "x", cx: 0.46, z0: 1.05, z1: 1.15, gray: true,
      cuts: [{ at: 228, src: 412.4, speed: 0.8, track: "w", ww: 1750, flash: true, gray: false }] },
    em: [226, 227, 232],
    titles: [{ at: 226, text: "cabeça baixa", size: 190, y: 1180, style: "outline" }, { at: 232, text: "principado", size: 220, y: 1180, style: "red" }] },

  // 19 — o mesmo príncipe teve que entregar a taça
  { w: 234, video: { src: 9.6, speed: 0.8, track: "x", cx: 0.33, z0: 1.05, z1: 1.15, gray: true,
      cuts: [{ at: 240, photo: "podio1987_rainier", pcx: 0.3, flash: true }, { at: 248, photo: "aceno_trofeu_albert" }] },
    em: [240, 250],
    titles: [{ at: 240, text: "o mesmo príncipe", size: 150, y: 1180 }, { at: 250, text: "taça", size: 420, y: 1180, style: "red" }] },

  // 20 — pôster: impossível falar de Mônaco sem Senna
  { w: 254, poster: { photo: "retrato_podio", meta: "AYRTON SENNA\n6 VITÓRIAS EM MÔNACO\n1987 · 1989 · 90 · 91 · 92 · 93", r: 380, cy: 1000, h: 1550 },
    em: [256, 259, 263, 264],
    titles: [{ at: 256, text: "impossível", size: 230, y: 1150 }, { at: 259, text: "mônaco", size: 330, y: 1120 }, { at: 263, text: "senna", size: 420, y: 1100, style: "red" }] },

  // 21 — cada curva, cada muro, cada metro (McLaren de costas)
  { w: 265, hud: ["CIRCUIT DE MONACO", "MONTE CARLO", "A. SENNA — McLAREN"], video: { file: "costas", src: 0.5, speed: 1, track: "w", ww: 1750, z0: 1.08, z1: 1.0,
      cuts: [{ at: 267, src: 322.0, speed: 1, track: "c", cx: 0.5 }, { at: 269, src: 330.0, speed: 1, track: "x", cx: 0.5 },
             { at: 273, file: "costas", src: 9.0, speed: 1, track: "w", ww: 1750 }] },
    em: [266, 268, 270, 275],
    titles: [{ at: 266, text: "curva", size: 360, y: 1180, style: "outline" }, { at: 268, text: "muro", size: 400, y: 1180, style: "outline" },
             { at: 270, text: "metro", size: 380, y: 1180, style: "outline" }, { at: 275, text: "o nome dele", size: 200, y: 1180, style: "red" }] },

  // 22 — eles o ignoraram uma vez (abafa de novo, flashback do pódio)
  { w: 277, muffle: true, video: { src: 13.0, speed: 0.7, track: "w", ww: 1750, z0: 1.0, z1: 1.12, gray: true },
    em: [280, 281],
    titles: [{ at: 280, text: "uma vez", size: 320, y: 1180, style: "outline" }] },

  // 23 — ele fez o mundo inteiro nunca mais esquecer (abre: público e motor)
  { w: 282, open: true, video: { src: 345.0, speed: 1, track: "w", ww: 1750, z0: 1.12, z1: 1.0,
      cuts: [{ at: 287, src: 414.4, speed: 0.8, track: "w", ww: 1750, flash: true }] },
    em: [285, 287, 288, 289],
    titles: [{ at: 285, text: "mundo", size: 380, y: 1180 }, { at: 287, text: "nunca mais", size: 250, y: 1180, style: "red" }] },

  // 24 — pôster final: o Rei de Mônaco
  { w: 290, hud: HREI, poster: { photo: "trofeu_monaco_sorriso", meta: "O REI DE MÔNACO\n6 VITÓRIAS\n1987 · 1989 – 1993", r: 380, cy: 1000, h: 1600 },
    em: [290, 291, 293],
    titles: [{ at: 290, text: "senna", size: 420, y: 1100 }, { at: 293, text: "rei", size: 560, y: 1050, style: "red" }] },

  { w: 296, end: true },
];
