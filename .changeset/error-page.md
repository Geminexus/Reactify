---
"@geminexus/reactify": minor
---

Peça nova `ErrorPage`: a tela inteira de um estado do app (404, sem acesso, falha do servidor, sem conexão, manutenção). `<ErrorPage status={404} />` já sai com título, descrição e "Voltar ao início" das mensagens do kit; `error` lê o tipo e o detalhe de um erro capturado, `code` mostra o número grande, `onRetry` liga o "Tentar de novo" e `actions`, `media` e `children` trocam o resto.
