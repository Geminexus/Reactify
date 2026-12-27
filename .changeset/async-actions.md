---
"@geminexus/reactify": minor
---

`ActionConfig`: o `onSelect` pode devolver uma promessa. A ação fica em andamento sozinha (desabilitada, com o indicador) na `ActionBar`, no `ActionMenu`, no `ContextMenu` e na `CommandPalette` até a promessa terminar, sem `useState` no app. Se rejeitar, o kit avisa o erro num toast (o `errorMessage` da ação, senão o detalhe do erro, senão o texto genérico); `successMessage` avisa o fim bom.
