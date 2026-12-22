// "O garoto que Mônaco ignorou" v2 — mais limpo: sem moldura nos cantos, pouco texto por vez, arte em movimento.
// Filmagem no modo "w" (imagem inteira nítida no meio, cópia desfocada atrás): nada do sujeito fica cortado.
// enter: portal / reflex / band (faixa vermelha atravessa e revela a cena)
// fx novos: cutin (recorte do piloto entra sobre a filmagem), streaks (linhas de velocidade),
//           cards (fotos voam e se empilham), split (tela dividida antes x depois)
const W = (src, o = {}) => Object.assign({ src, speed: 1, track: "w", ww: 1750 }, o);
window.SCENES = [
  // 0 — gancho
  { w: 0, open: true,
    video: W(12.6, { ww: 1500, wcx: 0.6, z0: 1.0, z1: 1.04, nopull: true }),
    fx: [{ type: "hook", lines: ["Eles ignoraram", "esse garoto"], y: 1190, until: 5 },
         { type: "circle", atT: 0.2, untilT: 1.1, x: 720, y: 760, rx: 125, ry: 160, sw: 10 }] },

  // 1 — Mônaco, 1984
  { w: 5, muffle: true, video: W(8.4, { z0: 1.05, z1: 1.0 }),
    titles: [{ at: 6, text: "1984", size: 420, y: 1180, style: "red" }] },

  // 2 — o garoto de boné azul
  { w: 7, muffle: true, video: W(10.4, { wcx: 0.62, z0: 1.05, z1: 1.0,
      cuts: [W(43.2, { at: 15, wcx: 0.45 }), W(10.0, { at: 18 })] }), em: [16, 18] },

  // 3 — a corrida na chuva (faixa vermelha revela; linhas de velocidade)
  { w: 23, open: true, enter: { type: "band" }, video: W(126.2, { z0: 1.05, z1: 1.0,
      cuts: [W(132.0, { at: 29, speed: 0.8 }), W(214.2, { at: 32 }), W(224.0, { at: 37 }), W(476.0, { at: 42, speed: 0.9 })] }),
    em: [26, 29, 39, 40],
    fx: [{ type: "streaks", at: 24, until: 38 },
         { type: "year", at: 39, end: 45, from: 13, to: 2, prefix: "P", label: "POSIÇÃO", x: 540, y: 1330 }],
    titles: [{ at: 26, text: "temporal", size: 260, y: 1180, style: "outline", until: 32 }] },

  // 4 — engolindo Prost / bandeira vermelha
  { w: 46, video: W(186.4, { z0: 1.05, z1: 1.0,
      cuts: [W(164.0, { at: 50 }), W(486.0, { at: 53 }), W(106.0, { at: 58, speed: 0.8 })] }),
    em: [48, 57],
    fx: [{ type: "streaks", at: 46, until: 53, n: 12 },
         { type: "lower", at: 48, until: 52, name: "Alain Prost", role: "McLaren · líder da corrida", y: 1180 }] },

  // 5–6 — MURAL do pódio sobre a filmagem do pódio: o príncipe, a princesa, o estreante (recorte + nome); mergulha no troféu
  { w: 63, muffle: true, board: {
    items: [
      { id: "rai", type: "video", src: 9.2, x: 800, y: 900, w: 900, at: 63 },
      { type: "label", text: "Príncipe Rainier III", x: 800, y: 1220, at: 66 },
      { type: "text", text: "sorria para o francês", size: 90, x: 800, y: 1380, at: 69 },
      { type: "line", from: [1280, 1000], to: [1750, 1580], bend: 160, at: 72 },
      { id: "ste", type: "video", src: 12.4, x: 2150, y: 1750, w: 820, at: 72 },
      { type: "label", text: "Princesa Stéphanie", x: 2150, y: 2050, at: 73 },
      { type: "cut", photo: "capacete_1984", x: 1250, y: 2950, r: 380, h: 1250, at: 80 },
      { type: "text", text: "AYRTON SENNA", size: 150, x: 1250, y: 3480, at: 82 },
      { type: "label", text: "Estreante · Toleman · 24 anos", x: 1250, y: 3620, at: 84 },
      { id: "tro", type: "video", src: 15.0, x: 1900, y: 4300, w: 900, at: 84 } ],
    cam: [ { at: 63, x: 800, y: 950, z: 0.9 }, { at: 70, x: 1450, y: 1350, z: 0.75 }, { at: 73, x: 2150, y: 1800, z: 0.9 },
           { at: 80, x: 1250, y: 2900, z: 0.8 }, { at: 85, item: "tro" } ] } },

  // 7 — o troféu, a cabeça baixa
  { w: 86, muffle: true, video: W(15.0, { cont: true, z0: 1.0, z1: 1.05,
      cuts: [W(16.8, { at: 94, speed: 0.8, gray: true }), W(18.4, { at: 98, speed: 0.7, wcx: 0.46, gray: true })] }), em: [93, 96],
    fx: [{ type: "lower", at: 86, until: 93, name: "Ayrton Senna", role: "Estreante · Toleman · 24 anos", y: 1180 }],
    titles: [{ at: 93, text: "invisível", size: 260, y: 1180, style: "outline" }] },

  // 8 — a elite
  { w: 99, muffle: true, video: W(0.4, { z0: 1.05, z1: 1.0, gray: true }),
    titles: [{ at: 101, text: "elite", size: 380, y: 1180, style: "outline", until: 105 }, { at: 107, text: "sul-americano", size: 165, y: 1200, style: "red" }] },

  // 9 — eles não faziam ideia (zoom no visor; a próxima cena abre de dentro dele)
  { w: 111, muffle: true, video: W(99.2, { z0: 1.0, z1: 1.06 }), em: [116, 120] },

  // 10 — Mônaco, a pista (portal a partir do visor)
  { w: 121, open: true, enter: { type: "portal", x: 540, y: 960 }, video: W(254.2, { z0: 1.05, z1: 1.0 }),
    em: [129],
    fx: [{ type: "map", at: 122, until: 129, label: "Circuito de Mônaco · 3,3 km de ruas", x: 40, y: 900, w: 1000 }],
    titles: [{ at: 129, text: "perigosa", size: 300, y: 1180, style: "red" }] },

  // 11 — muros a centímetros; um detalhe e acabou (congela na batida de 88)
  { w: 133, video: W(328.0, { z0: 1.05, z1: 1.0, freeze: 147,
      cuts: [W(304.2, { at: 135 }), W(248.4, { at: 137 }), W(262.0, { at: 140 }), W(510.4, { at: 145, speed: 0.8 })] }),
    em: [137, 147],
    fx: [{ type: "streaks", at: 133, until: 145 }] },

  // 12 — coisas que ninguém conseguia explicar (tela cheia)
  { w: 148, video: W(272.0, { z0: 1.05, z1: 1.0, cuts: [W(276.0, { at: 155 })] }),
    em: [153, 159],
    titles: [{ at: 151, text: "ali", size: 460, y: 1180, until: 155 }, { at: 157, text: "inexplicável", size: 190, y: 1180, style: "red" }] },

  // 13 — MURAL de 1988 sobre a filmagem da MP4/4: a volta perfeita, o mesmo carro, +1,427 s; mergulha nos olhos
  { w: 160, board: { bg: 249.0, bgSpeed: 0.8,
    items: [
      { type: "text", text: "1988", style: "outline", size: 420, x: 2330, y: 1100, at: 160 },
      { id: "onb", type: "video", src: 254.6, x: 2300, y: 1950, w: 900, at: 164 },
      { type: "label", text: "Volta de classificação", x: 2300, y: 2260, at: 166 },
      { type: "line", from: [1850, 2250], to: [1350, 2600], bend: 120, at: 168 },
      { type: "photo", photo: "senna_prost_carro", x: 1000, y: 2950, w: 700, h: 700, at: 169 },
      { type: "label", text: "Mesmo carro · McLaren MP4/4", x: 1000, y: 3420, at: 172 },
      { type: "text", text: "+1,427s", style: "red", size: 230, x: 2250, y: 3150, at: 175 },
      { type: "label", text: "na frente do Prost", x: 2250, y: 3330, at: 177 },
      { type: "text", text: "uma eternidade", size: 100, x: 2250, y: 3500, at: 181 },
      { id: "olh", type: "video", src: 428.0, speed: 0.6, x: 1600, y: 4300, w: 900, at: 178 } ],
    cam: [ { at: 160, x: 2330, y: 1450, z: 0.8 }, { at: 164, x: 2300, y: 1800, z: 0.85 },
           { at: 169, x: 1000, y: 3000, z: 0.9 }, { at: 175, x: 2250, y: 3200, z: 0.9 }, { at: 181, item: "olh" } ] } },

  // 14 — outra dimensão: recorte do Senna pensativo entra sobre os olhos no balaclava
  { w: 182, video: W(428.0, { cont: true, speed: 0.6, wcx: 0.4, z0: 1.0, z1: 1.06, cuts: [W(240.2, { at: 190, speed: 0.7, wcx: 0.45 })] }),
    fx: [{ type: "lower", at: 182, until: 184, name: "+1,427s", role: "na frente do Prost · mesmo carro", y: 1180 },
         { type: "cutin", photo: "pensativo_capacete", at: 184, until: 194, side: "left", word: "instinto", r: 340, cy: 1040, h: 1300 }] },

  // 15 — o domínio (a cena nova aparece refletida no visor e cresce)
  { w: 197, video: W(310.4, { z0: 1.05, z1: 1.0 }), em: [201] },

  // 16–17 — MURAL das vitórias: as seis taças, cinco seguidas, nem Schumacher, nem Hamilton, ninguém
  { w: 202, board: { bg: 346.0, bgSpeed: 0.6,
    items: [
      { type: "text", text: "6 vitórias em Mônaco", size: 130, x: 1500, y: 470, at: 202 },
      { type: "photo", photo: "podio1987_rainier", x: 900, y: 950, w: 520, h: 600, atT: 81.6 },
      { type: "photo", photo: "trofeu_monaco89", x: 1500, y: 950, w: 520, h: 600, atT: 81.85 },
      { type: "photo", photo: "podio1990_albert", x: 2100, y: 950, w: 520, h: 600, atT: 82.1 },
      { type: "photo", photo: "aceno_trofeu_albert", x: 900, y: 1650, w: 520, h: 600, atT: 82.35 },
      { type: "photo", photo: "trofeu_monaco_williams", x: 1500, y: 1650, w: 520, h: 600, atT: 82.6 },
      { type: "photo", photo: "trofeu_monaco_sorriso", x: 2100, y: 1650, w: 520, h: 600, atT: 82.85 },
      { type: "text", text: "5 seguidas", style: "red", size: 170, x: 1500, y: 2250, at: 204 },
      { type: "text", text: "ninguém venceu tanto", size: 95, x: 1500, y: 2600, at: 209 },
      { id: "sch", type: "video", src: 236.4, gray: true, x: 1500, y: 3150, w: 760, at: 214 },
      { type: "label", text: "Michael Schumacher", x: 1500, y: 3420, at: 215 },
      { type: "text", text: "hamilton", style: "outline", size: 180, x: 1500, y: 3750, at: 217 },
      { type: "line", from: [1110, 3760], to: [1890, 3740], sw: 12, at: 217 },
      { type: "text", text: "ninguém.", style: "red", size: 240, x: 1500, y: 4150, at: 218 },
      { id: "tac", type: "video", src: 412.4, speed: 0.8, x: 1500, y: 4800, w: 900, at: 216 } ],
    cam: [ { at: 202, x: 1500, y: 1150, z: 0.5 }, { at: 204, x: 1500, y: 1500, z: 0.55 }, { at: 209, x: 1500, y: 2650, z: 0.85 },
           { at: 214, x: 1500, y: 3200, z: 0.8 }, { at: 217, x: 1500, y: 3700, z: 0.8 }, { at: 218, x: 1500, y: 4050, z: 0.8 }, { atT: 89.9, item: "tac" } ] } },

  // 18 — o garoto de cabeça baixa voltou para tomar o principado (tela dividida 1984 x rei)
  { w: 219, video: W(412.4, { cont: true, speed: 0.8, z0: 1.0, z1: 1.04 }),
    fx: [{ type: "lower", at: 219, until: 222, name: "6 vitórias em Mônaco", role: "1987 · 1989 – 1993", y: 1180 }, { type: "split", at: 222, until: 234, a: { photo: "toleman_acenando84", label: "1984" }, b: { photo: "trofeu_monaco_sorriso", label: "REI" } }] },

  // 19 — o mesmo príncipe teve que entregar a taça
  { w: 234, video: W(9.6, { speed: 0.8, wcx: 0.33, z0: 1.0, z1: 1.05, gray: true,
      cuts: [{ at: 240, photo: "podio1987_rainier", pcx: 0.3, flash: true }, { at: 248, photo: "aceno_trofeu_albert" }] }),
    em: [240, 250],
    titles: [{ at: 250, text: "taça", size: 420, y: 1180, style: "red" }] },

  // 20 — pôster: impossível falar de Mônaco sem Senna
  { w: 254, poster: { photo: "retrato_podio", r: 380, cy: 1000, h: 1550 },
    em: [259, 263],
    titles: [{ at: 256, text: "impossível", size: 230, y: 1150 }, { at: 259, text: "mônaco", size: 330, y: 1120 }, { at: 263, text: "senna", size: 420, y: 1100, style: "red" }] },

  // 21 — cada curva, cada muro, cada metro (faixa vermelha revela a McLaren de costas)
  { w: 265, enter: { type: "band" }, video: { file: "costas", src: 0.5, speed: 1, track: "w", ww: 1750, z0: 1.04, z1: 1.0,
      cuts: [W(322.0, { at: 267 }), W(330.0, { at: 269 }), { at: 273, file: "costas", src: 9.0, speed: 1, track: "w", ww: 1750 }] },
    em: [266, 268, 270, 275],
    fx: [{ type: "streaks", at: 265, until: 277 }],
    titles: [{ at: 275, text: "o nome dele", size: 200, y: 1180, style: "red" }] },

  // 22 — eles o ignoraram uma vez (abafa de novo, flashback do pódio)
  { w: 277, muffle: true, video: W(13.0, { speed: 0.7, z0: 1.0, z1: 1.05, gray: true }) },

  // 23 — ele fez o mundo inteiro nunca mais esquecer
  { w: 282, open: true, video: W(345.0, { z0: 1.05, z1: 1.0, cuts: [W(414.4, { at: 287, speed: 0.8, flash: true })] }),
    em: [287],
    titles: [{ at: 287, text: "nunca mais", size: 250, y: 1180, style: "red" }] },

  // 24 — pôster final: o Rei de Mônaco
  { w: 290, poster: { photo: "trofeu_monaco_sorriso", r: 380, cy: 1000, h: 1600 },
    em: [290, 293],
    titles: [{ at: 290, text: "senna", size: 420, y: 1100 }, { at: 293, text: "rei", size: 560, y: 1050, style: "red" }] },

  { w: 296, end: true },
];
