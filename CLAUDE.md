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
