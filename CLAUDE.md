# Instruções para o Claude

## Animação em estilo palito (regra fixa)

Sempre que o usuário mandar, nesta sessão de animação em estilo palito, qualquer um destes:
- um comando ou pedido de animação;
- um vídeo para replicar;
- um áudio para virar animação;
- um texto para virar animação,

use **sempre** a skill `desenho-animado` e faça um vídeo com **bonecos em 2D** contando a história do material enviado.

- O estilo já está definido como **2D**. Não pergunte se é 2D ou 3D: parta de `templates/pisa/` da skill.
- **Duração = a da narração.** Não corte em 20 s: se a narração tiver 1 min ou mais, o vídeo tem 1 min ou mais
  (`TOTAL` em story.ts = duração da voz × 30 fps). Sem narração definida, ~20 s.
- Com um áudio: use-o como narração (`voice.wav`) e sincronize a animação pelos tempos das palavras.
- Com um texto: use-o como roteiro da narração inteiro (~3,7 palavras/s); a duração sai do tamanho do texto.
- Com um vídeo: replique a história e o ritmo, mas com bonecos, cenas e roteiro próprios no estilo da skill.
- Se a skill não estiver instalada em `~/.claude/skills/desenho-animado/`, instale-a antes a partir de
  https://github.com/davixavier-coder/Animated-23D-Xavier.

## Regras de retenção (aprendidas com o 1º vídeo: 44% saíram aos 2 s, média de 8 s em 105 s)

Aplique em todo vídeo novo:
- **Gancho nos 2 primeiros segundos.** O quadro 1 já tem rosto grande do personagem principal, movimento (zoom/pop)
  e som. Nunca abrir com prédio, paisagem ou boneco pequeno.
- **Texto de gancho na tela desde o quadro 1**, grande e curto, resumindo o fato mais surpreendente
  (ex.: "ERA ESCRITURÁRIO… AGORA VAI COMANDAR A ECONOMIA DO BRASIL").
- **Começar pelo fim / pelo clímax** e depois voltar ao começo da história.
- **Narração:** se o texto/áudio começar devagar, sugira ao usuário uma frase de abertura de impacto (o ponto
  principal nos primeiros 3 s). Se só houver o áudio, reordene trechos para abrir com a frase mais forte.
- **Duração alvo: 35–50 s.** Se a narração for bem mais longa, avise e ofereça uma versão curta além da completa.
- **Nunca ficar parado:** troca de plano ou elemento novo na tela a cada 2–3 s (cartões, números, gráficos, ícones,
  socos de zoom); legenda palavra por palavra em Cal Sans.
- **Capa:** escolha e entregue um quadro com o rosto do personagem + texto forte (não um cenário vazio).
- **Render sem piscar:** vários processos com `--concurrency=1` cada (nunca várias abas no mesmo processo) e
  conferir quadros corrompidos antes de entregar.
- Ao entregar, sugira título curto com curiosidade + 3 a 5 hashtags.

## Fluxo de trabalho: eu escrevo a narração

1. O usuário manda o **tema** (pessoa, fato, notícia).
2. Eu **pesquiso os fatos** (datas, números, nomes) e escrevo o **texto da narração** em português do Brasil:
   - **35–50 s** ≈ 130–180 palavras (~3,7 palavras/s), frases curtas, ritmo de conversa.
   - **Gancho na 1ª frase** (o fato mais surpreendente, o fim da história ou um contraste forte) — nada de "imagine…".
   - Batidas da skill: gancho → cenário → ação subindo em 3–4 batidas → virada → explicação com comparação do dia a dia
     → final com pergunta ou reviravolta que puxe comentário.
   - Uma ideia visual por frase (cada frase vira uma cena/cartão); números redondos e fáceis de mostrar na tela.
   - Sem descrever o que já está na imagem; sem fatos que não consegui confirmar (aviso o que não confirmei).
   - Entrego junto: a lista de fatos com fontes, sugestão de título/hashtags e o plano rápido das cenas.
3. O usuário gera a voz na **ElevenLabs** e manda o **MP3** aqui.
4. Eu faço a animação com a skill `desenho-animado` seguindo as regras de retenção acima.
