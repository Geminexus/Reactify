---
"@geminexus/reactify": minor
---

`QueryState`: `filtered` troca o vazio pelo de busca sem resultado (`emptyFiltered`, com "Limpar filtros" quando há `onClearFilters`), e `refreshing="fade"` esmaece o conteúdo durante a nova busca no lugar da marca "Atualizando" (`"none"` não mostra nada). `emptyFiltered` e `refreshing` aceitam padrão pelo `KitDefaults`.
