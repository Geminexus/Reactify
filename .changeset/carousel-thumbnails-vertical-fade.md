---
"@geminexus/reactify": minor
---

`Carousel`: miniaturas, vertical e troca por opacidade. `thumbnails` põe uma faixa de miniaturas (uma por slide, no lugar dos pontos), embaixo ou ao lado (`thumbnailsPosition`, por breakpoint), que rola sozinha para mostrar a do slide à vista. `orientation="vertical"` anda de cima para baixo, com a altura em `--carousel-height`. `transition="fade"` troca os slides no lugar, por opacidade, com gesto de deslizar no toque. O progresso da troca automática aparece também no contador e na miniatura do slide à vista. Estados novos na raiz: `data-orientation`, `data-transition` e `data-thumbnails`.

Correção: com `align="center"` e vários slides por vez, a seta andava uma página inteira: os slides do meio nunca paravam no centro e cada ponta mostrava um buraco no lugar de um slide. Agora cada slide tem a sua parada e o seu ponto, e os vizinhos inteiros à vista levam `data-active`.
