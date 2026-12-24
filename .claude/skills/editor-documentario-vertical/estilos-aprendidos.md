# Estilos aprendidos (o usuário treina a skill com vídeos de referência)

Cada vez que o usuário mandar um vídeo de estilo ("gostei desse estilo, usa no meu vídeo"):
1. Analise: folha de contato (1 quadro/s), cortes por segundo (`select='gt(scene,0.3)'`), quadros de perto das legendas
   e dos gráficos, fontes, cores, posição do texto, como as coisas entram e saem, e os sons (picos de áudio).
2. Escreva aqui uma entrada nova: **de onde veio, o que copiar (técnicas, não o material), como fazer no motor**.
3. Aplique as partes principais no próximo vídeo, junto com o que já foi aprovado. Nunca copie marca, logo ou
   imagens do vídeo de referência; só a técnica.
4. Se a técnica nova contradiz uma regra da SKILL.md (ex.: itálico), pergunte ou siga a regra e avise.
5. Atualize a SKILL.md quando o usuário aprovar ou recusar algo, e faça commit.

---

## 1. Pôster suíço / editorial (vídeo de referência do Senna, "tem que ficar exatamente nesse estilo")
- Recortes sem fundo sobre círculo vermelho; palavras gigantes atrás do sujeito; texto limpo em dois tamanhos
  (linha pequena em cima, grande embaixo) revelado palavra por palavra; micro-UI (linhas, código de barras, micro-texto).
- No motor: `poster:` em `scenes.js`, `titles` com `behind`, HUD.

## 2. Legenda dinâmica do CapCut (gravação de tela "legendas cap cut")
- 1–3 palavras; ligação fina em cima, principal enorme e grossa embaixo; cada palavra sobe ao ser falada;
  texto pode ficar atrás da mão/sujeito. Fonte escolhida pelo usuário: **Poppins**.
- A referência usava destaque em itálico com serifa: **não usar** (o usuário proibiu itálico).
- No motor: `renderSubs` em `engine.js`, CSS `.subs` v5/v6 em `index.html`.

## 3. Vídeos de "sound effects breakdown" (10 vídeos, banco de 126 sons)
- Sons reais gravados em vez de sintetizados; um som para cada ação visível (whoosh no corte, catraca no contador,
  shutter/flash no congelamento, riser antes da revelação, thunder no impacto).
- No motor: `sfx_banco.py` (CORTES) → `assets/sfx/`, mapa `MAPA` em `sfx.py`, eventos `ev(t, "nome")` no `engine.js`.
- Vídeos-fonte (o usuário reenvia quando a máquina é trocada; identifique pelo visual e passe nesta ordem ao `sfx_banco.py`):
  1 "SOUND EFFECTS BREAKDOWN" fundo azul (click, ratchet, shutter, whoosh) · 2 "Sound effects" grade preta com faixas
  vermelhas (gear, iphone typing, cinematic whoosh, digital counting) · 3 "sfx edit" fundo creme (phone tap, soft/harsh
  whoosh, keyboard) · 4 "SOUND EFFECTS" fundo branco com faixa verde (short/hollow/attack/low/quick/blast whoosh) ·
  5 aura.fx, ondas cinzas em fundo escuro (glass shine, inertia ramp, camera flash, glitch, camera charge, riser, low
  rise, thunder) · 6 "Efeitos Sonoros Parte-11" cidade ao pôr do sol (paper, digits, film, lens capture, camera shutter,
  whoosh low/fast, metallic riser, paper crumble) · 7 "SOUND EFFECTS PART-3" (riser, shutter, game menu, good idea,
  keyboard press, punch, windows error, whoosh, wrong answer, swoosh, fast forward) · 8 "FREE SFX VOL 1" (riser metallic,
  button scrolling, camera charging, mechanical keyboard, mouse click, latex glove, flash whoosh, lens adjust, digital
  counting, iphone notification) · 9 "SOUND EFFECTS PART-02" (bloop, message, censor, cash ting, click, rake whoosh,
  sudden suspense, short whoosh, counting, riser 1/2, heavy object hit, bottle cork, shot light energy, pop) ·
  10 papel/celular cinza de @edittomm (papel_1..9: UI, zoom, página, destaque).
- Os WAVs **não vão para o Git** (repositório público e som de terceiros). Guarde em `jojofragoso/videos-materiais`
  (privado) quando o acesso for liberado; até lá, peça os vídeos de novo e rode `sfx_banco.py`.

## 4. Primeira referência de motion (estilo "documentário de arquivo" do plugin edit-labs-ai)
- Câmera sempre se movendo (zoom lento, deriva), whip pan entre cenas, contadores de número, mapa animado.
- Janela de sistema com cursor clicando: **recusada** pelo usuário.

## 5. Motion graphics do Pinterest (gravação de tela "motion graphics", dez/2026)
Referências: Thomas Edison ("a genius wasn't at first"), "Progress is quiet", "Great founders don't just build".
- Fundo de **papel cinza texturizado**, foto **recortada em P&B** no meio, muito espaço vazio em volta.
- Palavras **grandes entrando uma a uma**, com pesos misturados (fina pequena + grossa enorme), **atrás e na frente** do
  recorte. O usuário não quer itálico nem cursiva: use só os pesos retos da Poppins/Anton.
- **Anotações desenhadas à mão**: seta curva e círculo que "se desenham" (traço animado) apontando para a palavra ou rosto.
- **Foto dentro de foto**: uma moldura pequena com outra imagem aparece dentro da cena e cresce até virar a tela cheia.
- Objetos reais recortados entrando na cena (ampulheta, papel preso no varal com número 1, 2, 3 contando etapas).
- Câmera sempre andando devagar (zoom/deriva) e cortes no ritmo da fala.

## 6. Transições de fusão (pedido do usuário, dez/2026)
"Uma imagem entra dentro da outra, se fundindo, completando a outra."
- **Zoom através de um detalhe**: dá zoom no visor do capacete, no troféu ou numa janela da foto e a próxima cena já está
  lá dentro, crescendo até a tela cheia.
- **Máscara do recorte**: a próxima filmagem aparece dentro da silhueta do piloto (máscara YOLO) e depois se expande.
- **Moldura que cresce**: cartão com a próxima imagem entra pequeno e vira a tela cheia (como no estilo 5).
- **Reflexo no retrovisor** (o usuário adorou): zoom no retrovisor, no visor do capacete ou na lataria e a próxima
  imagem aparece refletida ali dentro (espelhada, com brilho), depois cresce e vira a tela cheia. Também vale reflexo
  em poça d'água, vidro e troféu dourado.
- **Fusão com escala**: as duas imagens se sobrepõem por 8–12 quadros, a de baixo crescendo e a de cima sumindo; casar
  formas parecidas (carro → carro, rosto → rosto) para parecer que uma completa a outra.
- Som: whoosh ou riser na entrada e impacto quando a nova imagem ocupa a tela; o motor da cena nova já entra junto.

## 7. Objeto em estúdio com planta técnica (Bohdan Dubovyi, "this is the iPhone")
- Fundo **grafite escuro com vinheta**, objeto real recortado no centro visto de cima, sombra suave embaixo.
- **Linhas de planta técnica**: réguas, cotas, mira circular, marcas de medida que se desenham em volta do objeto.
- **Terminal digitando** texto monoespaçado com cursor piscando (">> long enough to become it"), com som de teclado.
- Palavras empilhadas ao lado do objeto, uma por linha; o objeto **troca de versão** no mesmo lugar (evolução).
- No Senna: evolução dos carros e capacetes (Toleman 84 → Lotus 87 → McLaren 88/93) com cotas e ano em cada um.

## 8. Tipografia com objetos reais (Aslan.mov, "You're making 1 million dollar")
- Fundo **cinza claro** liso, **objetos reais com sombra** entrando pelos cantos (notas, lanterna), **sombra de folhas**
  projetada, linhas finas diagonais de construção cruzando a tela.
- Texto sans-serif cinza escuro: linha fina pequena + palavra/número grande ("1 MILLION") que conta ou cresce.
- No Senna: troféus, capacete e pneus como objetos, com "6 VITÓRIAS" crescendo; luz e sombra suaves.

## 9. Gravura retrô em vinho (EarnEdits, "They didn't invent aging")
- Fundo **vinho/bordô escuro**, retratos em **gravura P&B de alto contraste (halftone)**, granulado de papel.
- **Rosto dividido**: metade da pessoa, metade outra imagem (caveira, versão mais velha); **faixa vermelha ondulada**
  atravessa o rosto e mostra outro rosto dentro dela (imagem dentro da imagem).
- Linhas pontilhadas vermelhas desenhando sobre o rosto; serifada **reta** grande espalhada ("DECADES 1941", "AND").
  Pode serifa, mas **nunca itálica**.
- No Senna: Senna de 84 (estreante) dividido com o Senna de 93 (rei); faixa vermelha revelando o pódio.

## 10. Talking head com texto neon (Hermes, editor de vídeos)
- Texto **verde neon com brilho**, pesos misturados ("só **existe** porque as pessoas **precisam** de"), números em
  **fonte de relógio digital** ("às 02:00"), objeto recortado brilhando na frente da pessoa.
- Rosto em **halftone P&B** dentro de cartão, com a cabeça "abrindo" e ícones saindo (ideia, educação).
- Cor de destaque única por vídeo (verde, vermelho ou amarelo) aplicada no texto e num overlay leve.

## Como escolher o estilo
Não use um só estilo por vídeo. Monte cada vídeo com **um estilo-base** e 2–3 estilos de apoio, conforme o tema:
- história de superação / injustiça → gravura retrô (9) + pôster (1) + fusões (6);
- técnica, carro, recorde, números → objeto com planta técnica (7) + tipografia com objetos (8);
- frase, lição, motivação → motion do Pinterest (5) + tipografia com objetos (8);
- fala de alguém → falas em tela cheia escurecida (SKILL.md) ou talking head neon (10).
Troque de estilo nas viradas da narração; a mudança de visual ajuda a segurar quem está assistindo.

## Narração "rivalidade" (2 vídeos de referência: Senna x Schumacher, dez/2026)

Vídeos em espanhol, 576x1024, ~2 min, que o usuário mandou como inspiração de **narração** (tom, não texto):
- Abre com a tese em uma frase curta e um paradoxo ("durou três corridas. Senna fez as três poles, Schumacher
  ganhou as três. O que perdemos?").
- Frase de efeito filosófica cedo ("às vezes o que mais dói numa história não é como acaba, é o que nunca começou").
- Contraste de personagens: o rei consolidado x o jovem de olhar frio que pede espaço; gesto marcante (Senna pondo a
  mão no peito do Schumacher em Magny-Cours 92) contado como "lição de mestre", não briga.
- Ímola tratada com respeito e elipse (sem descrever o acidente); depois, o luto do rival (pódio sem champanhe,
  dormia 3 horas por noite).
- Clímax emocional: Monza 2000, Schumacher iguala as 41 vitórias e chora em público. O usuário tem essa filmagem.
- Fecho em tríade curta ("Um duelo que não se viu. Uma última corrida que não se correu. Uma pergunta sem resposta.").
- Fluxo combinado: o usuário manda os vídeos pelo Drive primeiro; a narração é escrita **depois**, a partir do material.

## Colagem na base de corte verde (referência "Usain Bolt", aprovada como alvo do Senna x Schumacher)
- Fundo: base de corte verde quadriculada (linhas brancas finas a cada 40 px, mais grossas a cada 200 px), grão leve
  e vinheta escura. Versão escura (#1c1d1f) para trechos tristes (Ímola, Monza).
- Impressos: foto ou vídeo dentro de um cartão com borda branca de papel, inclinado (-7° a 7°), sombra forte,
  caindo na mesa (escala 1,5 → 1 com mola). Vídeo continua rodando dentro do cartão.
- Adesivos: cabeça do piloto recortada com borda branca grossa e corte irregular no pescoço (`tools/sticker.py`),
  balançando de leve. Só com recorte perfeito.
- Bandeiras dos países como adesivos (Brasil, Alemanha, França, Itália, Espanha, Inglaterra).
- Texto empilhado palavra por palavra, cada palavra entra com escala e desfoque no instante em que é falada,
  tamanhos misturados (fina pequena em cima, palavra forte enorme). Números gigantes (1991, 3×, 41, 2º).
- Câmera sempre andando pela mesa; no fim, mergulha num impresso, que vira a tela cheia (sem corte seco).
- Ritmo: alterna colagem ↔ tela cheia a cada frase; cortes internos dão "soco" de zoom e flash.


## Compilado narrado em 16:9 (referência: criador de automobilismo no TikTok, Verstappen em Interlagos)
Vídeo 1024x576, 61 s. Análise:
- **16:9 inteiro**, sem zoom e sem borda borrada; o TikTok mostra assim e fica bom.
- Grade de cor **cinematográfica fria** (azul-petróleo, pouco saturada, contraste alto), chuva e névoa.
- **Narração curta no começo** (0–16 s: "Aquela foi uma das melhores pilotagens que o mundo já viu...") com a
  **música abafada** por baixo (passa-baixa). Na virada a música **abre limpa e cheia** e vem o **compilado**:
  muitos clipes de ~1 s (onboard, aéreas, curvas, ultrapassagens, mecânicos), cortes no tempo da batida, com o som
  original dos clipes (motor) e efeitos. Depois a narração volta, e o ciclo repete.
- Legenda 1–3 palavras **no centro da tela**, branca, palavra-chave em vermelho. Nome do piloto pequeno embaixo
  à esquerda ("VERSTAPPEN / RED BULL").
- A legenda da referência é itálica: **não copiar isso** (regra: só fonte reta). Use a legenda Poppins aprovada,
  alternando: **palavra-chave em MAIÚSCULAS** (grande) e o resto em minúsculas.
- **O que copiar desta referência (decisão do usuário): só a proporção 16:9 sem bordas borradas e o jeito do som**
  (narração com música abafada que abre limpa na virada). **Não copiar a estética** (cor, legenda, nome no canto).
  A **música toca corrida, do começo ao fim, sem cortar nem pular trechos**; só o filtro abafado/limpo e o volume mudam.

## Foco que viaja na foto (ideia do usuário, foto do Max com o troféu)
Foto em tela cheia, legenda no meio. Começa com **foco no rosto** (resto levemente desfocado); a câmera **desliza
até o troféu** com desfoque de movimento (whoosh no meio do movimento) e o **foco "puxa" para o troféu** (rosto
desfoca). Efeito sonoro acompanhando: whoosh no movimento, brilho/shine quando o troféu fica nítido.
Implementação: duas cópias da foto (nítida com máscara radial na região em foco + desfocada atrás), centro da máscara
e da câmera interpolados do rosto ao troféu, blur de movimento na cópia de cima durante o deslize.
