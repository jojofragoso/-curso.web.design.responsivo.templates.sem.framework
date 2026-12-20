// Cenas do vídeo, na ordem da narração (v2: filmagem real em tela cheia em todas as cenas).
// Cada cena começa na palavra `w` do roteiro (índice em timing.json) e vai até a próxima.
// lines: "X texto" ou ["X texto", "Y texto"]. Estilos: s pequeno, m médio, B gigante, I gigante amarelo,
//   R gigante vermelho, U gigante sublinhado. Todas as fontes são retas (sem itálico).
// video: { src: segundo na fonte (assets/fonte.mov), speed, cx: centro do recorte vertical (0..1),
//          z0/z1: zoom, ramp: [palavra, palavra, velocidade], cuts: [{ at: palavra, src, speed, cx }], dim }
// speaker: fala de piloto (vídeo escurecido e desfocado + nome + legenda palavra a palavra).
window.SCENES = [
  { w: 0, zone: "top", video: { src: 0.6, speed: 1, z0: 1.1, z1: 1.0 },
    lines: ["s Até hoje", "s eu não consigo", "B entender", "s como as pessoas conseguem", "I normalizar"] },

  { w: 11, zone: "top", video: { src: 4.6, speed: 1, z0: 1.0, z1: 1.12, cuts: [{ at: 17, src: 165.1, speed: 0.6, cx: 0.5 }] },
    lines: [["s o que", "B Ayrton Senna"], ["s fez em", "m Mônaco,"], "s em", "R 1988."],
    fx: [{ type: "year", at: 17, end: 19, from: 1960, to: 1988, x: 540, y: 1700 }] },

  { w: 20, zone: "top", video: { src: 214.3, speed: 1, z0: 1.15, z1: 1.0, cuts: [{ at: 27, src: 184.5, speed: 0.6, cx: 0.45 }] },
    lines: ["s Estamos falando de um dos circuitos", ["s mais", "B difíceis"], ["s e", "I desafiadores"], "m da Fórmula 1."],
    fx: [{ type: "reticle", at: 22, until: 27, label: "MÔNACO", sub: "3,3 km de ruas · 78 voltas", x: 150, y: 1050, w: 780, h: 520 }] },

  { w: 33, zone: "top", video: { src: 9.4, speed: 0.8, z0: 1.15, z1: 1.02 },
    lines: ["s E Senna simplesmente", "m abriu mais de", "B 50 segundos", "s de vantagem"],
    fx: [{ type: "counter", at: 37, end: 41, to: 50, prefix: "+", suffix: "s", label: "DE VANTAGEM", x: 540, y: 1600 }] },

  { w: 43, zone: "top", video: { src: 153.2, speed: 0.8, cx: 0.55, cuts: [{ at: 50, src: 166.0, speed: 0.6, cx: 0.5 }] },
    lines: [["s sobre", "B Alain Prost,"], "s seu companheiro de equipe,", ["s em", "I carros idênticos."]],
    fx: [{ type: "chip", at: 50, html: "McLAREN <b>MP4/4</b> · MESMO CARRO", x: 540, y: 1760, from: "left" }] },

  { w: 53, zone: "top", video: { src: 170.4, speed: 0.6, z0: 1.2, z1: 1.05 },
    lines: ["s E não estamos falando de", "U qualquer", "B piloto."] },

  { w: 60, zone: "top", video: { src: 136.5, speed: 0.6, cx: 0.74, z0: 1.0, z1: 1.12 },
    lines: [["s Prost era uma", "I lenda,"], "B bicampeão", "s mundial naquela época, considerado", "s um dos", "m maiores pilotos da história."],
    fx: [{ type: "ring", at: 64, end: 66, dots: 48, lit: 48, number: "2", sub: "TÍTULOS", label: "1985 · 1986", x: 540, y: 1430, r: 250 }] },

  { w: 75, zone: "top", video: { src: 147.6, speed: 1, cx: 0.3, z0: 1.15, z1: 1.0 },
    lines: ["s Anos depois,", "m Prost resumiu", "s a intensidade daquela", "R rivalidade", "s com uma frase", "m impressionante:"] },

  { w: 87, video: { src: 140.5, speed: 0.9, cx: 0.47, dim: true, z0: 1.05, z1: 1.15, cuts: [{ at: 96, src: 143.2, speed: 0.9, cx: 0.3 }] },
    speaker: { name: "Alain Prost", role: "Bicampeão mundial", em: [95, 104, 106] } },

  { w: 110, zone: "top", video: { src: 100.3, speed: 1, ramp: [119, 122, 0.4] },
    lines: ["s E o mais", "I absurdo", "s é que Senna ainda tinha", "B muito mais", "s para entregar naquele dia."],
    fx: [{ type: "chip", at: 119, html: "LÍDER · <b>+50 s</b> SOBRE PROST", x: 540, y: 1780, from: "left" }] },

  { w: 125, zone: "top", video: { src: 172.3, speed: 0.8, cuts: [{ at: 129, src: 174.3, speed: 0.6 }] },
    lines: [["s Mas, na", "B volta 67,"], "s quando tinha a vitória", "U praticamente garantida,"],
    fx: [{ type: "ring", at: 126, end: 128, dots: 78, lit: 67, count: true, number: "67", sub: "DE 78 VOLTAS", label: "VOLTA", x: 540, y: 1400, r: 300 }] },

  { w: 135, zone: "top", video: { src: 27.6, speed: 0.7, cx: 0.5, z0: 1.0, z1: 1.15, cuts: [{ at: 140, src: 21.0, speed: 0.8, cx: 0.6 }] },
    lines: [["s acabou", "R batendo"], ["s na curva", "B Portier"], "s e abandonou a corrida."],
    fx: [{ type: "stamp", at: 141, text: "ABANDONO", x: 540, y: 1600 }] },

  { w: 144, zone: "top", bigMark: "?", video: { src: 35.6, speed: 0.8, cx: 0.58, z0: 1.15, z1: 1.0 },
    lines: ["s E fica a pergunta:", "s se não tivesse perdido a", "U concentração,", "s até onde ele", "I teria chegado?"] },

  { w: 159, zone: "top", video: { src: 44.4, speed: 1, cx: 0.6, z0: 1.05, z1: 1.15 },
    lines: ["s Mas existe algo", "s ainda mais", "B impressionante", "s nessa história."] },

  { w: 167, zone: "top", video: { src: 48.2, speed: 1, cx: 0.62, z0: 1.15, z1: 1.0 },
    lines: ["s Ao falar sobre sua atuação em Mônaco,", "m Senna descreveu", "s uma experiência que parecia estar", "I além", "s da própria", "B consciência.", "s Nas palavras dele:"] },

  { w: 188, video: { src: 292.2, speed: 1, dim: true, z0: 1.05, z1: 1.15 },
    speaker: { name: "Ayrton Senna", role: "Mônaco · 1988", em: [196, 204, 210] } },

  { w: 211, zone: "top", video: { src: 254.5, speed: 0.8, cx: 0.38, z0: 1.15, z1: 1.0, cuts: [{ at: 224, src: 221.0, speed: 1, cx: 0.5 }] },
    lines: ["s Ele explicou que o circuito inteiro", ["s parecia um", "B túnel"], "s e que simplesmente continuava", "R acelerando,", ["s encontrando", "I limites"], "s que nem ele sabia que poderia alcançar."] },

  { w: 234, zone: "top", video: { src: 66.3, speed: 0.5, cx: 0.5, z0: 1.0, z1: 1.15 },
    lines: ["s E talvez essa seja", "s uma das maiores", "I lições", "s que podemos tirar dessa história:"] },

  { w: 247, zone: "top", video: { src: 240.2, speed: 1, cuts: [{ at: 249, src: 266.2, speed: 1 }, { at: 252, src: 283.0, speed: 1 }] },
    lines: [["B treinar", "s tanto,"], ["B repetir", "s tanto"], ["s e", "B aperfeiçoar"], "s tanto uma atividade"],
    fx: [{ type: "counter", at: 247, end: 255, to: 10000, prefix: "", suffix: "", label: "REPETIÇÕES", x: 540, y: 1480, thousands: true }] },

  { w: 256, zone: "top", video: { src: 277.0, speed: 1, ramp: [266, 268, 0.5], cuts: [{ at: 275, src: 162.2, speed: 0.6 }] },
    lines: ["s que, em determinado momento,", ["s a", "I excelência"], "s deixa de depender do", "m pensamento consciente", "s e passa a fazer parte do seu próprio", "R instinto."] },

  { w: 277, zone: "top", video: { src: 2.0, speed: 1.3, z0: 1.0, z1: 1.2 },
    lines: ["s Porque o que Senna demonstrou", "s naquele fim de semana", "s não foi apenas", "B velocidade."],
    fx: [{ type: "reticle", at: 286, label: "AYRTON SENNA", sub: "McLaren MP4/4 · 1988", x: 210, y: 1050, w: 660, h: 520 }] },

  { w: 290, zone: "top", video: { src: 58.6, speed: 1, cx: 0.62, z0: 1.15, z1: 1.0, cuts: [{ at: 299, src: 300.2, speed: 0.7, cx: 0.5 }] },
    lines: ["s Foi o que acontece quando", ["s o", "I talento"], "s encontra uma", "B dedicação", "s levada ao", "R extremo."] },

  { w: 303, zone: "full", end: true },
];
