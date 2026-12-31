---
"@geminexus/reactify": patch
---

`Banner`: ao fechar, a faixa recolhe a altura e some em 150 ms, com a curva de saída, e só então sai da árvore (o que vem abaixo sobe sem salto). Estado novo `data-closing` na raiz; com movimento reduzido, a troca é direta.
