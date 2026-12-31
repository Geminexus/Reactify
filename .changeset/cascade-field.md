---
"@geminexus/reactify": minor
---

Campo novo `CascadeField` (`type: "cascade"` no `FormBuilder`): escolher um caminho numa hierarquia (categoria, subcategoria e produto; estado, cidade e bairro), com uma coluna por nível no painel. O valor é o caminho, a lista dos `value` da raiz à opção escolhida. O gatilho mostra o caminho inteiro (`separator`), `changeOnSelect` aceita um nível intermediário e `loadChildren` busca os filhos sob demanda. No celular, o painel mostra uma coluna por vez, com "Voltar". Teclado de árvore: setas, Enter, Home, End e busca por letra.
