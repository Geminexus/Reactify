---
"@geminexus/reactify": minor
---

`List`: `reorderable` e `onReorder`. Cada linha ganha uma alça que arrasta com mouse e toque e, pelo teclado, pega (espaço ou Enter), anda (setas, Home e End), solta e cancela (Esc), com cada passo anunciado. O `onReorder` entrega o item, a posição de antes, a nova e os `items` na ordem nova; sem o app gravar, a lista guarda a ordem até os dados mudarem. Parte nova `handle` e estados `data-grabbed`, `data-dragging` e `data-drop` no item. O arrasto do `Kanban` passou a usar o mesmo motor interno, sem mudança de comportamento.
