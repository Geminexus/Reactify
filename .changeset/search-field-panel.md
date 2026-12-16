---
"@geminexus/reactify": minor
---

`SearchField`: `backdrop="content"` escurece e desfoca só o conteúdo do `AppShell` com o painel aberto; `removable` no item e `onItemRemove` tiram uma sugestão da lista (o X da linha ou a tecla Delete); `emptyText` troca o texto do painel sem sugestões. Novas partes `remove` e `backdrop`. `AppShell`: o `main` isola o `z-index` da página, que não passa mais por cima das barras.
