---
"@geminexus/reactify": minor
---

`Dialog`: `closable` aceita valor por breakpoint (`closable={{ mobile: false }}` tira o X só no celular, também pela chave `Dialog` do `KitDefaults`). Resolvido por CSS: o X fica montado e some, e o respiro do cabeçalho some junto; segue a tela ou, com `breakpointsOf="container"`, a caixa. Esc, clique fora e gesto não mudam.
