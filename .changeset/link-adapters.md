---
"@geminexus/reactify": minor
---

`createLinkRenderer(Link, opções)` (em `helpers`): cria o `linkRenderer` do `KitProvider` a partir do `Link` do router, sem escrever a função à mão. Destino interno vai pelo `Link` e o externo fica num `<a>` comum; `router` aceita `"react-router"` (padrão), `"next"` e `"tanstack"` (parte o destino em `to`, `search` e `hash`), e `linkProps(href)` cobre outro router ou rota tipada. `splitHref(href)` parte um destino interno em caminho, busca e âncora.
