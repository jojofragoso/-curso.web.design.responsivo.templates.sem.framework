# Guia de estilo: Motion Clean

Este guia saiu da análise quadro a quadro e do áudio de 11 referências do usuário. São shorts de 10 a 90 s de editores de motion graphic, entre eles clean.creator, rehmaneditor, miraclestudios, gustaf.design, johan.mttz, eosum.motion, luchhoedita, justdodani e ardian.

Nas referências também aparecem coisas que **não** se copiam:
- logos, @ e cartões finais do TikTok ("Descubra mais criadores");
- produtos e marcas de cada um (uOS, Reload, CapCut);
- as cenas e personagens deles (Zootopia, Breaking Bad).

O estilo é a **linguagem**: fundo, tipografia, objetos, câmera e som.

## 1. Fundo e profundidade

- **Claro (padrão):** `#ecedf0`, com luz radial no centro e bordas um pouco mais escuras.
- **Escuro** (drama, "virada"): `#0c0c0e`, com o mesmo brilho central.
- **Formas gigantes desfocadas** nas bordas e cantos, em primeiro plano. São as hélices/asteriscos pretos das refs 4 e 11 (blur de 30–40 px), derivando devagar. É a "assinatura".
- **Outros enfeites opcionais:**
  - bolinhas cinza desfocadas (ref 5);
  - grade fina (refs 4 e 11);
  - linhas finas de guia.
- **Profundidade de campo:** objetos "na frente" ficam bem desfocados, no meio ficam nítidos e atrás um pouco desfocados.

## 2. Objetos 3D flutuando

São renders foscos em preto, branco e cinza, às vezes com uma cor de destaque. Têm **sombra suave projetada na parede** e giram devagar. Exemplos das refs:
- cérebro, relógio, cadeado, lente de câmera, pílula;
- celular, ampulheta, globo, esfera de pontos;
- moeda, banco, peão, cubo.

**Regra:** o objeto é a **imagem literal** da palavra-chave que está sendo falada.

## 3. Pessoa

- **Recortada** (sem fundo) sobre o fundo claro, com sombra. Pode ficar grande embaixo, com o texto em cima.
- **Texto ATRÁS da pessoa:** palavra gigante atrás da cabeça, no efeito "text behind" da ref 2.
- **Cartão com cantos arredondados** e sombra, com zoom lento (refs 9 e 11). Às vezes dentro de um celular ou de um player.
- **Close P&B em tela cheia** nas frases de impacto.
- Fotos de referência em P&B recortadas (rostos famosos, estátuas) **só se o usuário mandar**.

## 4. Tipografia (a alma do estilo)

- **Mistura de duas famílias na mesma frase:**
  - **sans pesada** (Inter Display Bold/Black, espaçamento apertado) para as palavras comuns;
  - **serifa itálica elegante** (Instrument Serif Italic) para a palavra-chave, **maior**.

  Exemplos: "Parece una *tontería*", "Tu *cerebro*", "esa misma EMPRESA".
- **Entrada de cada palavra** no tempo da fala: sobe com desfoque de movimento, surge do desfoque ou aumenta de escala com desfoque (refs 5 e 11).
- **Hierarquia:** linha pequena em cima, palavra gigante no meio, complemento embaixo. Sempre centralizado.
- **Marcações:**
  - marca-texto amarelo `#ffe14d` atrás da palavra;
  - risco;
  - sublinhado à mão;
  - círculo tracejado.

## 5. Interface (UI) como linguagem

- **Cursor** que entra, clica (anel expandindo) e seleciona.
- **Caixa de seleção** tracejada com alças em volta de um texto, como no editor (ref 4).
- **Chips numerados** em lista (ref 5: "1 Disciplina, 2 Motivação, 3 Trabalho duro") e cards arredondados com sombra.
- **Janela de diálogo** com botões (ref 11: "Eliminar Productos? Cancelar/Eliminar").
- **Barra de busca** digitando, **interruptores** (liga/desliga), **barras de progresso**, **contadores**.

## 6. Câmera e transições

- **Corte com "zoom blur"** a cada plano: a cena entra ampliada (1,35 para 1) com desfoque de movimento em 0,3 s.
- Dentro do plano há sempre um movimento lento: zoom de 1 para 1,05 ou uma deriva leve.
- Troca de tema claro e escuro nos momentos de virada.
- **Um plano novo a cada 0,6–2,5 s.** É ritmo de short.

## 7. Som (medido nos espectrogramas)

- Nas 11 refs há de **3 a 6 transientes agudos por segundo** e de **1 a 5 graves por segundo**.
- **swish** agudo e curto (ruído acima de ~5 kHz, 0,15–0,3 s) **em cada texto ou elemento que entra**. É o som mais frequente (ref 7).
- **whoosh** mais cheio (0,5–0,8 s, filtro varrendo) nas trocas de plano.
- **click** de mouse junto com o cursor, **pop/blip** tonal (1,2–2,4 kHz) quando ícone ou objeto aparece (em sequência, subindo o tom).
- **impact** grave (sub 45–60 Hz) na palavra-chave ou revelação, **riser** antes dela.
- **shimmer** nos destaques, **typing** em texto digitado, **tick** com relógio.
- **Trilha ambiente/lo-fi** discreta por baixo da voz.
- O kit `sfx_motion.py` sintetiza tudo isso, sem usar arquivos de terceiros.
