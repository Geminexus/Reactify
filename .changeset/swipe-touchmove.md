---
"@geminexus/reactify": patch
---

`useSwipeGesture`: com o gesto decidido, o `touchmove` do navegador é cancelado. Antes, o navegador rolava o eixo livre junto e a inércia dessa rolagem comia o próximo toque: depois de abrir a `Drawer` arrastando, o primeiro toque num item ou no fundo não agia.

O motor também ouve o `touchmove` sem ser passivo desde que o gesto liga: o navegador decide no `touchstart` se o toque pode ser cancelado, e o ouvinte criado só no `pointerdown` às vezes chegava tarde.
