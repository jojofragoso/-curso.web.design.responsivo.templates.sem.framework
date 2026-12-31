---
name: editor-documentario-vertical
description: Edita vídeos verticais (TikTok, Reels, Shorts) em estilo documentário editorial a partir de uma narração MP3 do usuário, com filmagem em tela cheia, recortes de fotos, motion graphics, legenda dinâmica em Poppins e efeitos sonoros gravados. Use sempre que o usuário mandar uma narração, filmagem, fotos ou pedir um vídeo novo, uma nova versão, capa, legenda/hashtags de post ou análise de desempenho de um vídeo da página (Senna Fanpage).
---

# Editor de documentário vertical (Senna Fanpage)

Tudo o que o usuário já pediu, aprovou ou recusou na edição dos vídeos. O motor fica em `video-senna-monaco/`
(HTML + Playwright + ffmpeg); use-o como modelo para cada vídeo novo (copie a pasta e troque `scenes.js`).
Detalhes do motor e dos comandos: [referencia-motor.md](referencia-motor.md).
Estilos que o usuário já ensinou com vídeos de referência: [estilos-aprendidos.md](estilos-aprendidos.md).

**Esta skill é treinada pelo usuário.** Quando ele mandar um vídeo de estilo de edição dizendo que gostou, analise o
vídeo, registre as técnicas em `estilos-aprendidos.md` (passo a passo lá), aplique as partes principais nos próximos
vídeos e atualize esta página com o que ele aprovar ou recusar. Faça commit da skill a cada aprendizado.

## Regras que não mudam

- **Entrada:** o usuário manda **um MP3 de narração** por vídeo; o vídeo segue a voz palavra por palavra.
- **Duração:** o vídeo final **tem de passar de 1 minuto** (monetização do TikTok). Se a narração tiver menos,
  avise antes de montar. Ideal: entre 1:02 e 1:15 (vídeos longos demais perdem retenção, veja "Lições do TikTok").
- **Formato:** 1080x1920, 30 fps, H.264 (crf 16, preset slow) + AAC 256k, volume final em -14 LUFS (pico -1,5).
- **Idioma:** tudo em português do Brasil. O usuário escreve por voz: "Cena Fanpage" = **Senna Fanpage**,
  "Skol" = skill, "Sonnet" = Senna, "Ricksfield" = Higgsfield.
- **Repositório público:** narração, filmagem, fotos, banco de efeitos, máscaras e vídeos finais **nunca** vão para o Git
  (já estão no `.gitignore`). Só código.
- **Arquivos se perdem:** a sessão roda em máquina temporária. Logo no começo, confira se `assets/` tem a mídia; se não
  tiver, peça para o usuário reenviar (ou baixar do link público do Drive dele). Sugira guardar a mídia no repositório
  privado `jojofragoso/videos-materiais` (falta o usuário liberar o app do Claude nele).

## Estilo visual (aprovado)

- **Filmagem em tela cheia é prioridade.** Se ficar "só legenda e vídeo" ou "só texto" o usuário acha cru ("PDF de escola").
  Alterne: **pôster editorial com recorte → corte seco para filmagem em tela cheia**, com gráficos por cima.
- **Pôster editorial** (referência que o usuário mandou): fundo papel claro, **círculo vermelho**, piloto **recortado sem
  fundo** (com contorno branco fino), **palavras gigantes atrás do piloto**, micro-textos, anéis tracejados, linhas finas.
- **Com e sem fundo:** use fotos inteiras (com fundo) e também o piloto **recortado sem fundo** nas transições e pôsteres.
  **O recorte tem de ficar perfeito, sem borda** (o usuário reparou em bordas estranhas): use modelo de recorte fino
  (BiRefNet/IS-Net via `rembg`), não a máscara do YOLO; ajuste a borda (erodir 1–2 px, suavizar 1 px, tirar a cor do fundo
  que vaza na borda) e **confira cada recorte ampliado 2x sobre fundo vermelho e sobre fundo branco** antes de usar.
  Cabelo, boné e troféu são os pontos que mais falham. Se não ficar limpo, use a foto com fundo. Script: `tools/recorte.py` (uma foto por vez: o modelo usa muita memória).
  Apague à mão pedaços de outras pessoas que o modelo deixar grudados (ombro de outro piloto, mão no troféu).
- **Vários estilos por vídeo:** escolha um estilo-base e 2–3 de apoio conforme o tema (`estilos-aprendidos.md`,
  "Como escolher o estilo").
- **Palavras gigantes atrás do sujeito** também nas cenas de filmagem (camada recortada com a máscara YOLO por cima).
- **Cor permitida** (não precisa ser preto e branco): grade leve `contrast 1.07, saturation 0.92`. Vermelho `#e3261b` / `#ff2a1f`
  para destaques.
- **Sujeito sempre no centro:** rosto do piloto ou o carro no meio da tela. Rastreamento automático (YOLOv8-seg) e,
  quando o detector erra (pega outra pessoa), recorte fixo `track: "x"` com o `cx` certo. Depois de renderizar, rode a
  checagem de centro (`build/center_check.py` na referência) e corrija os trechos com o sujeito a mais de 14% do meio.
- **McLaren de costas (abertura):** imagem nítida no centro com **bordas desfocadas** (cópia borrada atrás), **nunca faixas
  pretas** em cima e embaixo. A imagem nítida acompanha o carro (`wx_` nos tracks).
- **HUD discreto** de arquivo: "MONACO GRAND PRIX / data" no topo, contador de cena, código de barras, timecode.
- **Transições de fusão** (pedido do usuário): uma imagem entra dentro da outra (reflexo no retrovisor/visor/troféu, zoom
  pelo detalhe, máscara do piloto, moldura que cresce, fusão com escala). Detalhes em `estilos-aprendidos.md` (estilos 5 e 6). Use várias por vídeo.
- Contadores (ex.: "+50s DE VANTAGEM"), anel de voltas ("VOLTA 67 / DE 78"), mapa do circuito com a curva marcada,
  carimbo "ABANDONO", congelamento com contorno branco na batida.
- **Falas de pilotos** (citações): vídeo ou foto do piloto em tela cheia, escurecido e levemente desfocado, nome e
  função embaixo (lower third) e aspas vermelhas grandes; a fala vai na legenda.

### Retorno do vídeo "O garoto que Mônaco ignorou" (v1 → v2)

- **Vídeo limpo e suave:** nada de moldura, código de barras, timecode, contador de cena ou microtexto nos cantos e
  bordas (o HUD saiu). Poucas informações ao mesmo tempo na tela; legenda + no máximo um gráfico.
- **Sons suaves:** nada de soco/pancada (punch, heavy hit, energy shot, blast, thunder). Use whooshes suaves, pops de
  interface e o banco "Just Sfx" (`js_*`). Impacto, quando houver, é um whoosh grave.
- **Câmera que não corta o sujeito:** filmagem no modo `w` (imagem inteira nítida no meio, cópia desfocada atrás),
  zoom no máximo 6%, rastreamento suavizado; nada de recorte 9:16 apertado que corta cabeça ou carro.
- **Recorte (sem fundo) só de foto em que o sujeito está inteiro** (cabeça, carro, troféu não podem encostar na borda
  da foto). Se encostar, a "cabeça cortada" aparece como linha reta: use outra foto ou a foto inteira num cartão.
- **Imagem tem de combinar com a frase**: nada de "relance" de outra época sem relação com o que está sendo dito.
- **Motion graphics "de verdade"** (o que ele mais pediu): **mural com câmera contínua** — fotos, vídeos e textos
  espalhados num papel grande; a câmera desliza de um para o outro conforme a narração, uma informação por cima da
  outra, e no fim **mergulha num vídeo do mural, que vira a tela cheia** (cena `board` + `cont: true` na seguinte).
  Também: recorte entrando sobre a filmagem (`cutin`), linhas de velocidade (`streaks`), fotos voando em cartões,
  tela dividida antes × depois (`split`), faixa vermelha revelando a cena (`band`), palavras que deslizam devagar.
- **Transição de retrovisor/reflexo: recusada** ("aquele retrovisor também não").
- **Recusados também:** mural de papel branco com vídeo pequeno no lugar de cena que podia ser tela cheia (o pódio com
  príncipe e princesa fica em tela cheia com o nome embaixo); linhas de velocidade (`streaks`, "película"); o círculo
  vermelho rabiscado à mão. No lugar do círculo: **quadrado de câmera seguindo o rosto** (`facebox`, cantos vermelhos).
- **Aprovados:** recorte do Senna de capacete sobre círculo vermelho com "AYRTON SENNA" embaixo; "elite / tentando a
  sorte"; "invisível"; "1988 / +1,427s / uma eternidade"; legenda em cima da cabeça nos pôsteres (nunca no rosto).
- **Desfoque das bordas:** tem de existir, mas leve (blur 18 px, brilho .72), não escuro demais.
- **Modo cinema** (fundo desfocado, Senna nítido, como a câmera do iPhone) em alguns planos em que ele é o centro:
  `bokeh: <x do Senna na fonte>` no vídeo; máscaras com `python3 tools/bokeh.py` depois de `render.mjs --needs`.
  Confira o quadro: se o detector não achar a pessoa (plano tremido), tudo fica borrado; tire o `bokeh` desse plano.
- **Música dá ritmo:** volume alto o bastante para ser ouvida o tempo todo (ducking ~45%), batidas alinhadas aos
  cortes e a música "respira" em cada whoosh/impacto (sidechain) — os dois se ligam.
- **Nitidez:** entregue em 4K (2160x3840, lanczos + unsharp leve + hqdn3d) e lembre o usuário de ligar
  "upload em alta qualidade" no TikTok. Não prometa detalhe que a filmagem antiga não tem.
- **Animar foto com IA (braço mexendo): não.** Use imagem real: quadro da filmagem congelado e recortado que volta a
  ser vídeo.

### Proibido (o usuário recusou)

- **Estética "cara de IA"**: rótulo de nome com linha vermelha embaixo, letras maiúsculas bem espaçadas e subtítulo
  minúsculo em caixa alta. Nome de pessoa/lugar: Poppins 600 em caixa normal ("Ayrton Senna", "Brasil"), sem linha, só sombra.
- Foto do Senna com a balaclava branca puxada no rosto.

- Janela de notificação com cursor clicando ("Erro na curva Portier").
- Cartões de citação, **letra cursiva, itálica ou com serifa deitada**: só fonte reta e profissional.
- Placar / tabela de classificação ("só não conta Prost").
- Faixas pretas na filmagem; trechos com legenda queimada (68–91 s da fonte de Mônaco)
  e logos/sobreposições da F1; foto com marca d'água (Getty).
- Ronco de motor **constante em loop** ("ficou estranho"). Música: só quando o usuário mandar a faixa (ver "Trilha").
- Efeitos sonoros sintetizados ("muito iazão").
- Imagens falsas realistas de pessoas reais geradas por IA.

**Imagem tem de combinar com o roteiro.** Ex.: no vídeo de Mônaco 1988 a corrida foi no seco, então as cenas de chuva
ficaram de fora. Isso não é regra geral: se o roteiro falar de chuva (Donington 93, Mônaco 84...), use chuva à vontade.

## Recortes sem fundo (regra rígida)

- Só recorte foto em que o sujeito está **inteiro**: pode encostar **apenas na borda de baixo** (o recorte se apoia no
  pé da tela). Cabeça, boné, ombro ou braço encostando na borda de cima ou dos lados = foto reprovada para recorte.
- Confira automaticamente a máscara nas bordas (fração opaca nas 3 colunas/linhas da borda: tem de ser 0 em cima,
  na esquerda e na direita) **e** olhe a folha de checagem. Nunca restrinja a região do recorte (`nome:x0-x1`) se isso
  cortar o corpo com uma linha reta.
- Se não der recorte perfeito, troque de imagem ou use a foto **inteira com fundo** (cartão com borda branca no pôster).

## Decisão final do usuário (dez/2026)
- **Formato 9:16 (1080x1920)**, padrão TikTok retrato. (3:4 e 16:9 foram testes descartados.)
- **Estilo da colagem verde do Bolt foi recusado** ("não gostei, queria como você fez antes"): volte ao estilo papel
  claro + círculo vermelho + recorte + palavras gigantes + cartões com borda branca, com filmagem em tela cheia na maior
  parte. Do Bolt ficam só o **efeito profundidade** (desfoque nas trocas, foco no item novo) e a **troca de foco**.
- **Som:** sem som de motor/fundo da filmagem ("zoada feia"). Só narração, música baixa e **muitos efeitos sonoros**
  gravados: corte, cada bloco de legenda, cada palavra grande, cartão, bandeira, número, troca de foco.

### Atualização (mesmo dia)
- Referência de qualidade: **"Rei de Mônaco" v3**. Câmera sempre se mexendo (zoom + deriva leve em toda filmagem).
- **Fundo branco com fotos/cartões: proibido.** Fundo claro só nas cenas de recorte com troca de foco (piloto em foco,
  outro desfocado, palavra gigante desfocada atrás) — essas o usuário quer várias vezes. Sem bandeiras.
- Legenda no meio da tela (top 820), Poppins 62/132, como no Rei de Mônaco.
- **O usuário ama a estética do fundo branco com troca de foco** (recorte nítido na frente, outro desfocado atrás,
  palavra gigante desfocada no fundo; legenda escura logo acima da palavra). Use em **muitas** cenas de todo vídeo
  (uma a cada 15–20 s, intercalando com a tela cheia), também na capa. Pode ser com um piloto só (palavra atrás).
- Fotos dele: Senna de óculos (comparações), Schumacher bravo recortado; **não usar a do Schumacher de camisa branca**.
- Vídeos verticais de baixa resolução (576x1024 com faixa no meio): use em tela dividida, nunca esticados em tela cheia.

## Roteiro (pedido do usuário, dez/2026)
- **Primeiro analise todo o material** (transcreva os áudios, folha de contato dos vídeos, marque ultrapassagens e
  falas), **depois** escreva a narração encaixada no que existe de imagem.
- Linguagem **humana, de conversa**, como se o próprio usuário estivesse contando a corrida para um amigo:
  explica o que aconteceu, com emoção e um pouco de sensacionalismo. **Nada de "frase de efeito" de IA**
  (evite sequências de frases curtas de impacto, "E então veio...", metáforas prontas).
- Deixe espaços para áudios originais marcantes (narração do Galvão, entrevistas) e diga onde entram.
- Corrida com ultrapassagens: faça um **compilado rápido** das ultrapassagens e curvas, com muitos clipes.
- **Vídeo do Verstappen (Interlagos 2016): 16:9 horizontal (1920x1080)**, referência de um criador que o usuário
  segue no TikTok. Filmagem inteira, sem zoom e **sem borrar cantos/bordas** para preencher tela. (Os vídeos de 9:16
  perdiam qualidade com o zoom.)
- **Estrutura em blocos (Verstappen):** narração com música abafada → pausa da voz → música abre limpa →
  compilado de 3–5 s com clipes curtos de ultrapassagens/curvas (tuf-tuf-tuf), som de motor dos clipes e efeitos →
  narração volta. Repetir 3–4 vezes. Legenda no centro, palavra-chave em MAIÚSCULAS, o resto minúsculo.
  **Música corrida, sem cortes nem saltos de trecho** (nada de pular para outra parte da faixa); muda só abafado/limpo e volume.
  Da referência copie só a proporção e o som, não a estética.
- **Motion graphics em peso (pedido enfático do usuário):** muitas cenas de fundo branco com recortes, círculo e
  detalhes em vermelho, números e palavras animados, e a **troca de foco/profundidade com muito mais frequência**
  (camada principal nítida, fundo desfocado; depois a de trás vira a principal). Alternar com os blocos de
  filmagem e compilado. Nunca borrar cantos/bordas.
- Profundidade **também na filmagem**: em frases de destaque, a imagem de fundo desfoca inteira (não só os cantos)
  e a legenda/palavra fica nítida na frente; depois uma transição rápida (desfoque + zoom/whip) devolve a nitidez
  ou leva para o próximo clipe. Câmera sempre em movimento, efeito de movimento nas transições, muito efeito sonoro
  em cada uma. Não precisa ser sempre recorte no fundo branco: varie o estilo.
- **Abertura cinematográfica (Verstappen Interlagos 2016):** imagens aéreas de Interlagos na chuva em tela cheia,
  impacto grave, o nome **"INTERLAGOS"** grande, branco, no meio da tela, sozinho (sem legenda por cima). Só depois
  dele a legenda dinâmica começa, embaixo no centro, seguindo a voz.
- **Enquanto a narração fala, a filmagem da pista corre solta** em tela cheia (o carro dele andando, curvas,
  ultrapassagens), trocando de clipe no ritmo; gráficos e troca de foco só como pausa entre os blocos.

## Retorno do Senna x Schumacher (v1 em 16:9, rejeitada: "vídeo podre")
- Formato **3:4 (1080x1440)** para esse tipo de vídeo; nada de faixas desfocadas nas laterais.
- **Narração contínua**: não parar a voz para a música "respirar" (ficou parado). Abafar a música continua valendo.
- **Música bem baixa sob a voz** (o usuário mal ouvia a narração).
- Gancho no segundo 0 com conflito real (Senna enfrentando Schumacher), não imagens soltas.
- Usar muito a filmagem de disputa que o usuário manda (roda a roda), motion graphics o tempo todo, edição rápida.

## Troca de foco (pedido do usuário, "edição linda")
- Fundo claro liso, **palavra gigante desfocada atrás**, dois pilotos recortados (sem borda branca, corte de baixo fora
  da tela): um **em foco na frente**, o outro **desfocado e menor atrás**; na palavra da virada eles **trocam de lugar e de
  foco** (como foco de lente). A palavra de fundo também troca (ex.: DIFERENTES → IGUAIS). Cena `focus` em `scenes.js`,
  recortes por `tools/focus_cut.py`.
- **Efeito profundidade (referência do Bolt, o usuário ama):** a cena inteira perde o foco ao sair e entra desfocada
  ficando nítida; na colagem, os impressos antigos perdem o foco quando chega um novo; palavras e legendas entram e
  saem com desfoque; ícones e nomes acompanham o foco do piloto. Use em tudo: imagem, ícone, legenda, efeito.
- **Nunca bordas borradas** em volta da filmagem (o usuário acha feio). Desfoque só no fundo, atrás do sujeito.

## Legenda (aprovada)

Estilo "legenda dinâmica" do CapCut que o usuário mandou como referência, na fonte **Poppins** (escolha dele):
- **1 a 3 palavras por vez**, perto do meio da tela (top ≈ 820 px).
- Palavras de ligação **finas e menores em cima** (Poppins 500, ~62 px); a palavra principal **enorme e grossa embaixo**
  (Poppins 800, até ~132–150 px, encolhe para caber).
- Cada palavra **sobe de trás de uma linha invisível** no instante exato em que é falada (0,13 s).
- **Nunca** uma palavra fraca (a, o, que, com, uma, de...) sozinha em destaque; não quebre bloco terminando nela.
- Palavras-chave da cena em vermelho. Sem emoji, sem itálico.

## Som

- **Só efeitos gravados** do banco `assets/sfx/` (recortado por `sfx_banco.py` dos vídeos "sound effects breakdown"
  que o usuário mandou: whooshes, clicks, shutter, catraca, gear, digitação, digital counting, e do vídeo aura.fx:
  riser, low rise, inertia ramp, glass shine, camera flash, camera charge, glitch, thunder).
- Mapa: whoosh/whip nos cortes, catraca nos contadores, riser antes do pôster, glass shine quando o recorte entra,
  camera charge + flash no congelamento, thunder baixo no carimbo, digitação no texto da tela final.
- **Muitos efeitos, vídeo dinâmico e impactante** (pedido do usuário no vídeo "Rei de Mônaco"): efeito em todo corte,
  transições sonoras (whoosh, riser → impacto), sempre abaixo da voz (ducking ~45% onde há voz) e casando com a imagem.
- **Abuse do áudio original da filmagem** (motor passando, troca de marcha, público): é o diferencial. Corte o som junto
  com a imagem, faça o motor "puxar" a transição (sobe antes do corte, corta seco na cena nova) e deixe o motor
  aparecer forte nas pausas da narração.
- **Som abafado → abre** (pedido do usuário): em momentos de tensão o áudio da cena fica abafado (filtro passa-baixa,
  ~400–800 Hz, como ouvido de dentro do capacete) e, no corte ou na revelação, abre de uma vez para o som cheio, junto
  com um impacto. Use também na abertura e antes das viradas da história. Implementação: em `sfx.py`, filtro
  passa-baixa variável no tempo (scipy `sosfilt` por blocos, ou dois trechos com crossfade de 60 ms).
- **O vídeo não pode ficar mudo por baixo da voz.** Use o **som original do material** que o usuário mandar
  (motor do carro passando, público, box), **sincronizado com a imagem**: só enquanto aquela filmagem está na tela,
  baixo sob a voz, subindo um pouco nas pausas e nos cortes, com fade curto entre cenas. Não é um ronco fixo em loop
  (isso ele recusou), é o som da própria cena. Em fotos e pôsteres, deixe só os efeitos.
  Implementação: em `sfx.py`, para cada trecho de `video:` (evento `eng` com `src`/`speed`/`file`), extraia o áudio
  da fonte no mesmo tempo (`ffmpeg -ss src -t dur`, `atempo` se `speed` ≠ 1, silêncio em câmera lenta forte) e mixe
  a ~-24 dB sob a voz.
- Efeitos novos que o usuário mandar: recorte e guarde no banco; use só se couber ("se não precisar, deixa pro outro vídeo").

## Trilha (quando o usuário manda a música)

O usuário dá autonomia total para tratar a música: tom, volume, cortes. Receita usada em `sfx.py` (`MUSIC`):
- **Música em estéreo, no tom original, sem eco e sem saturação** (mudar tom, eco, mono e soft-clip deixaram a
  música "baixa e rouca" — recusado). Volume alto o bastante para dar ritmo; "respiração" nos whooshes bem leve (15%).
- Começa na introdução calma, **abafada** (passa-baixa) junto com as cenas `muffle`; **pula para a parte cheia** da
  faixa num impacto (`jump`), escondendo a emenda.
- **Some antes da virada** (`drop`: a música cai até quase o silêncio, só a voz) e volta com tudo no corte seguinte.
- **Cresce** nos momentos de glória (`swell`); fade no final.
- Fica bem abaixo da voz (ducking ~60%); o som original da filmagem abaixa um pouco para dar espaço.
- Batimento cardíaco: usar um gravado (biblioteca Epidemic Sound pelo conector Higgsfield) — precisa do site
  `pdn.epidemicsound.com` liberado no ambiente. Nunca sintetizar.

## Volumes e música (pedido do usuário no vídeo de Abu Dhabi 2021)

- **Níveis fixos:** música **30**, narração do MP3 **50**, narração original do vídeo (Band, Galvão, rádio) **100**.
  A música fica num volume constante o vídeo inteiro, também por baixo das narrações (dá emoção). Não abaixe nem
  abafe a música sob a voz, só no gancho de abertura.
- **A parte mais forte da música cai no momento mais forte da corrida** (ex.: a ultrapassagem da última volta).
  O usuário manda print da letra para indicar o trecho; ache o segundo com transcrição da música + energia.
- **Legenda da narração sempre, do começo ao fim.** Cuidado: a camada `.subs` precisa de z-index acima de todas as
  cenas (as cenas ganham z = 2 + índice; com mais de 38 cenas a legenda sumia).
- Cards de dados: card translúcido escuro (o usuário gosta), com entrada e saída animadas (nasce de uma linha fina,
  abre, balança de leve; fecha de volta numa linha). Números com espaço no lugar da vírgula ("395 5").
  Sem bandeiras, sem tabela da transmissão.

## Final do vídeo

Tela escura com barra de busca digitando **"Senna Fanpage"** (com som de digitação e clique).

## Lições do TikTok (análise do vídeo de Mônaco: 1 mil views, retenção média 18%, 2,4% assistiram até o fim)

- A maioria saiu em **0:01**: o primeiro quadro estava **escuro e desfocado** (efeito de foco na entrada) com texto
  pequeno. **O quadro 0 tem de ser nítido, claro e com o gancho escrito grande na tela**, antes até da voz.
- **Comece pelo fato mais forte** (ex.: "50 segundos na frente do Prost, com o mesmo carro"), não por "até hoje eu
  não consigo entender...". Sugira isso ao usuário ao ver o roteiro.
- Algo muda na tela a cada 2–3 s nos primeiros 10 s (corte, número, recorte).
- **Receita da abertura (0–3 s)**, aprovada pelo usuário para o vídeo "O garoto que Mônaco ignorou":
  quadro 0 já com a cena mais forte, nítida, em tela cheia, com **pergunta ou frase de choque escrita grande** antes da
  voz; **círculo vermelho se desenhando** em volta do sujeito; som cheio no quadro 0 (impacto + motor ou público, nunca
  silêncio); em 1–1,5 s um **relance do final** (0,4 s do momento de glória, com flash) e volta para a história; primeiro
  corte até 1,5 s; câmera já andando desde o quadro 0 (zoom lento). Nada de tela preta, desfoque, logo ou título lento.
- **Voz:** o usuário achou que a voz de IA pode ter feito o público pular (vídeo 2 teve 1,6 mil views). Prefira a voz
  dele, natural, contando como para um amigo; na abertura, falar já forte na primeira sílaba.
- Público real da página: Brasil (84%), homens (80%), 18–44 anos. Curtidas e salvamentos bons: o conteúdo agrada,
  o problema é segurar no começo.

## Capa e post

- **Capa** 1080x1920 (`capa.html` → screenshot Playwright): fundo da filmagem escurecido e desfocado, kicker
  "MÔNACO • 1988", título em Poppins ("O dia em que Senna entrou no **MODO FLOW**", palavra-chave em vermelho),
  faixa branca com o número forte, piloto recortado sobre círculo vermelho, palavra gigante translúcida atrás.
  Texto na metade de cima (embaixo e à direita ficam os botões do TikTok).
- **Legenda do post**: **sem emoji**; 2–3 frases com o fato, a citação e uma pergunta para comentário, "Siga a
  @sennafanpage" (confirme o @ com o usuário) e 12–16 hashtags (#ayrtonsenna #senna #formula1 #f1 #monaco ...
  #fy #fyp).

## Material pelo Google Drive e temas novos

- O usuário manda **links do Drive** com vídeos e imagens, e uma **narração MP3**; com isso você monta o vídeo inteiro.
  Pode ser **qualquer tema**, não só Senna: mantenha o estilo aprovado e troque textos, HUD, capa e o nome do final se ele pedir.
- Baixar link público do Drive (o link precisa estar em "Qualquer pessoa com o link"; se vier página de login, peça
  para ele liberar):
  ```bash
  ID=<id do link>; curl -sL -c c.txt "https://drive.usercontent.google.com/download?id=$ID&export=download" -o p.html
  # arquivo grande: a página traz um formulário com uuid; refaça com &confirm=t&uuid=<uuid> e -b c.txt
  ```
  Pasta do Drive: peça os links dos arquivos um a um (ou que ele compacte em .zip).
- Copie a pasta `video-senna-monaco/` para `video-<tema>/` em cada tema novo e reaproveite o motor.

## Fluxo de trabalho

1. Confira a mídia em `assets/` (narração, `fonte.mov`, fotos em `assets/fotos/`, vídeos extras, `assets/sfx/`).
2. `roteiro.txt` com o texto exato; `HF_HUB_DISABLE_XET=1 python3 align.py assets/narracao.mp3` → `timing.json`.
   Avise se a narração tiver menos de 1 minuto.
3. Analise a filmagem (folha de contato a cada 4 s + detecção de cortes) e anote o que serve: priorize as cenas que o
   usuário pediu (ex.: McLaren de costas 0–16 s; Senna saindo do carro, tirando capacete/balaclava/protetores 20–66 s).
4. Escreva `scenes.js` alternando pôster ↔ tela cheia, com o gancho no quadro 0.
5. `node render.mjs --needs` → `python3 frames.py assets/fonte.mov` → `python3 photos.py`.
6. Confira quadros soltos (`node stills.mjs <pasta> t1 t2 ...`, monte uma folha) antes do render completo: centro do
   sujeito, legendas sem colidir com contadores, nada borrado.
7. `node render.mjs build/video_sem_audio.mp4 --workers 4` (~11 min para 1:48) → `python3 sfx.py ...` → loudnorm -14.
8. Mande o vídeo (SendUserFile), diga o que mudou, faça commit/push só do código.
9. Ofereça capa e legenda do post.

Trabalhe em segundo plano nas etapas longas e dê notícias curtas ao usuário. Ele prefere respostas diretas, em
português simples, sem jargão técnico.
