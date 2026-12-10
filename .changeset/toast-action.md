---
"@geminexus/reactify": minor
---

`Toast`: o botão de ação segue o tamanho do app (`KitDefaults.Button.size`) em vez de `sm` fixo. Nova `actionPlacement` (`"start"` padrão ou `"end"`, no fim da linha, abaixo da descrição) nas opções do `toast(...)`, no `Toaster` (`toaster={{ actionPlacement }}`) e na chave `Toast` dos padrões; o cartão expõe `data-action-placement`.

- O padrão `Toast.actionPlacement` do `KitDefaults` entra no mapa de valores (o build quebrava sem ele).
