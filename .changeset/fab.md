---
"@geminexus/reactify": minor
---

Peça nova `Fab`: o botão de ação flutuante. `<Fab icon={…} label="Novo pedido" onClick={…} />` fica preso a um canto (`position`), acima da área segura do aparelho e da `BottomNav` da casca, ou a um contêiner (`anchor="container"`). `extended` mostra o rótulo (aceita valor por breakpoint); com `actions` (`ActionConfig`), abre uma pilha de ações acima dele (o "speed dial"), com `backdrop` opcional; `draggable` deixa a pessoa arrastá-lo até a borda que preferir, e `storageKey` guarda a posição.
