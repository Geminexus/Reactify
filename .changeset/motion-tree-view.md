---
"@geminexus/reactify": patch
---

`TreeView`: os filhos abrem e fecham animando a altura (abre na duração base, fecha na rápida), como o `Accordion` e o `Collapsible`. O nó fechado segue sem filhos no DOM: a lista desmonta depois da saída. Com movimento reduzido, a troca é direta.
