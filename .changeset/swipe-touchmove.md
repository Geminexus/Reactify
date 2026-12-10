---
"@geminexus/reactify": patch
---

`useSwipeGesture`: com o gesto decidido, o `touchmove` do navegador é cancelado. Antes, o navegador rolava o eixo livre junto e a inércia dessa rolagem comia o próximo toque: depois de abrir a `Drawer` arrastando, o primeiro toque num item ou no fundo não agia.
