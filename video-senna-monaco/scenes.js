// Cenas do vídeo, na ordem da narração.
// Cada cena começa na palavra `w` do roteiro (índice em timing.json) e vai até a próxima.
// lines: cada linha é "X texto" ou uma lista de grupos ["X texto", "Y texto"].
//   Estilos (X): s = conectivo pequeno, m = médio negrito, B = gigante sans black,
//   I = gigante serifa itálica, R = gigante vermelho, U = gigante com sublinhado vermelho.
//   O número de palavras exibidas tem de bater com o roteiro (o texto pode mudar de caixa).
// zone: onde o texto fica: "top" (gráfico embaixo), "bottom" (gráfico em cima) ou "full".
// fx: elementos gráficos; `at` é o índice da palavra que dispara a entrada.
window.SCENES = [
  { w: 0, zone: "top", video: { src: 0.0, speed: 1, z0: 1.12, z1: 1.0 },
    lines: ["s Até hoje", "s eu não consigo", "B entender", "s como as pessoas conseguem", "I normalizar"] },

  { w: 11, zone: "top",
    lines: [["s o que", "B Ayrton Senna"], ["s fez em", "I Mônaco,"], "s em", "R 1988."],
    fx: [
      { type: "card", at: 13, src: 0.0, speed: 1, x: 90, y: 1060, w: 620, h: 420, rot: -6, from: "left" },
      { type: "card", at: 16, src: 6.0, speed: 0.5, x: 380, y: 1260, w: 600, h: 400, rot: 5, from: "right", pull: true },
      { type: "year", at: 17, end: 19, from: 1960, to: 1988, x: 540, y: 1770 },
    ] },

  { w: 20, zone: "top", video: { src: 5.2, speed: 1, z0: 1.0, z1: 1.12, ramp: [27, 30, 0.35] },
    lines: ["s Estamos falando de um dos circuitos", ["s mais", "B difíceis"], ["s e", "I desafiadores"], "m da Fórmula 1."],
    fx: [
      { type: "reticle", at: 25, until: 32, label: "MÔNACO · 1988", sub: "3,328 km de rua · 78 voltas", x: 150, y: 1000, w: 780, h: 560 },
    ] },

  { w: 33, zone: "top", video: { src: 10.5, speed: 0.55, z0: 1.15, z1: 1.02 },
    lines: ["s E Senna simplesmente", "m abriu mais de", "B 50 segundos", "s de vantagem"],
    fx: [
      { type: "counter", at: 37, end: 41, to: 50, prefix: "+", suffix: "s", label: "DE VANTAGEM", x: 540, y: 1640 },
    ] },

  { w: 43, zone: "top",
    lines: [["s sobre", "B Alain Prost,"], "s seu companheiro de equipe,", ["s em", "I carros idênticos."]],
    fx: [
      { type: "versus", at: 47, x: 540, y: 1330, src: 4.0 },
    ] },

  { w: 53, zone: "full",
    lines: ["s E não estamos falando de", "U qualquer", "B piloto."] },

  { w: 60, zone: "bottom",
    lines: [["s Prost era uma", "I lenda,"], "B bicampeão", "s mundial naquela época, considerado", "s um dos", "m maiores pilotos da história."],
    fx: [
      { type: "ring", at: 64, end: 66, dots: 48, lit: 48, number: "2", sub: "TÍTULOS", label: "1985 · 1986", x: 540, y: 470, r: 250 },
    ] },

  { w: 75, zone: "top", video: { src: 1.5, speed: 0.5, z0: 1.15, z1: 1.0 },
    lines: ["s Anos depois,", "m Prost resumiu", "s a intensidade daquela", "R rivalidade", "s com uma frase", "I impressionante:"] },

  { w: 87, zone: "full", quote: true,
    quoteLines: [
      "“Ele não queria apenas me vencer.",
      "Queria me *humilhar.*",
      "Queria mostrar às pessoas que era muito mais forte, muito melhor do que eu.”",
    ],
    author: "— Alain Prost" },

  { w: 110, zone: "top", video: { src: 3.0, speed: 1, z0: 1.0, z1: 1.15, ramp: [119, 122, 0.3] },
    lines: ["s E o mais", "I absurdo", "s é que Senna ainda tinha", "B muito mais", "s para entregar naquele dia."],
    fx: [
      { type: "chip", at: 119, html: "LÍDER · <b>+50 s</b> SOBRE PROST", x: 540, y: 1780, from: "left" },
    ] },

  { w: 125, zone: "top",
    lines: [["s Mas, na", "B volta 67,"], "s quando tinha a vitória", "U praticamente garantida,"],
    fx: [
      { type: "ring", at: 126, end: 128, dots: 78, lit: 67, count: true, number: "67", sub: "DE 78 VOLTAS", label: "VOLTA", x: 540, y: 1370, r: 300 },
    ] },

  { w: 135, zone: "top",
    lines: [["s acabou", "R batendo"], ["s na curva", "I Portier"], "s e abandonou a corrida."],
    fx: [
      { type: "card", at: 135, src: 10.0, speed: 0.5, freeze: 139, x: 120, y: 1150, w: 840, h: 540, rot: 3, from: "right" },
      { type: "window", at: 135, click: 139, x: 540, y: 1260 },
      { type: "stamp", at: 141, text: "ABANDONO", x: 540, y: 1650 },
    ] },

  { w: 144, zone: "full", bigMark: "?",
    lines: ["s E fica a pergunta:", "s se não tivesse perdido a", "U concentração,", "s até onde ele", "I teria chegado?"] },

  { w: 159, zone: "top", video: { src: 12.5, speed: 0.45, z0: 1.2, z1: 1.0 },
    lines: ["s Mas existe algo", "s ainda mais", "B impressionante", "s nessa história."] },

  { w: 167, zone: "full",
    lines: ["s Ao falar sobre sua atuação em Mônaco,", "m Senna descreveu", "s uma experiência que parecia estar", "I além", "s da própria", "B consciência.", "s Nas palavras dele:"] },

  { w: 188, zone: "full", quote: true, tunnel: true,
    quoteLines: [
      "“De repente, percebi que já não estava mais pilotando conscientemente.",
      "Estava guiando por uma espécie de *instinto,* como se estivesse em outra *dimensão.*”",
    ],
    author: "— Ayrton Senna" },

  { w: 211, zone: "top", tunnel: true,
    lines: ["s Ele explicou que o circuito inteiro", ["s parecia um", "B túnel"], "s e que simplesmente continuava", "R acelerando,", ["s encontrando", "I limites"], "s que nem ele sabia que poderia alcançar."],
    fx: [
      { type: "card", at: 219, src: 7.0, speed: 0.5, x: 170, y: 1230, w: 740, h: 480, rot: 0, from: "zoom", pull: true },
    ] },

  { w: 234, zone: "full",
    lines: ["s E talvez essa seja", "s uma das maiores", "I lições", "s que podemos tirar dessa história:"] },

  { w: 247, zone: "top",
    lines: [["B treinar", "s tanto,"], ["B repetir", "s tanto"], ["s e", "B aperfeiçoar"], "s tanto uma atividade"],
    fx: [
      { type: "counter", at: 247, end: 255, to: 10000, prefix: "", suffix: "", label: "REPETIÇÕES", x: 540, y: 1430, thousands: true },
    ] },

  { w: 256, zone: "full",
    lines: ["s que, em determinado momento,", ["s a", "I excelência"], "s deixa de depender do", "m pensamento consciente", "s e passa a fazer parte do seu próprio", "R instinto."] },

  { w: 277, zone: "top", video: { src: 7.0, speed: 1.5, z0: 1.0, z1: 1.2 },
    lines: ["s Porque o que Senna demonstrou", "s naquele fim de semana", "s não foi apenas", "B velocidade."],
    fx: [
      { type: "reticle", at: 286, label: "SENNA", sub: "McLaren MP4/4 · 1988", x: 150, y: 1000, w: 780, h: 560 },
    ] },

  { w: 290, zone: "full",
    lines: ["s Foi o que acontece quando", ["s o", "I talento"], "s encontra uma", "B dedicação", "s levada ao", "R extremo."] },

  { w: 303, zone: "full", end: true },
];
