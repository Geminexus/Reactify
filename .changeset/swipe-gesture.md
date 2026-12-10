---
"@geminexus/reactify": minor
---

Motor de arrasto público, `useSwipeGesture` (em `helpers`): gesto num sentido por Pointer Events, com trava de eixo, folga, faixa de borda, velocidade e decisão ao soltar, sem render por quadro e com movimento reduzido. A `Drawer` temporária passa a usá-lo para abrir e para fechar: arrastar o painel aberto para o lado de onde veio a fecha (aberta pelo gesto ou pelo botão). Corrige o toque no fundo depois de abrir arrastando, que às vezes precisava de dois toques para fechar: com qualquer drawer aberta, o gesto de abrir não escuta mais toque nenhum.

O arrasto não começa em elemento com arrasto próprio (toast, slider, alça do sheet, painel de sobreposição): arrastar um toast para dispensá-lo não abre mais a drawer. Outro elemento que arrasta sozinho pede `data-swipe-ignore`.
