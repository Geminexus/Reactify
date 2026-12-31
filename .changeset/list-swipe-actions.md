---
"@geminexus/reactify": minor
---

`List`: `swipeActions` dá a cada item uma ação de deslizar por lado (`start` e `end`). No toque, a linha acompanha o dedo, mostra a faixa da ação e, solta além do limiar, a executa; a mesma ação entra sozinha no menu do item, para o mouse, o teclado e o leitor de tela. O item que sai da lista com o foco dentro entrega o foco ao vizinho. `useSwipeGesture` ganha `moveOnReducedMotion`, para o gesto que segue o dedo também com movimento reduzido.
