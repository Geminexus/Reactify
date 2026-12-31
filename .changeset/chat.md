---
"@geminexus/reactify": minor
---

Peça nova `Chat`: a conversa, com a lista de mensagens que acompanha a mais nova (e o botão de voltar ao fim quando a pessoa rolou para cima) e o campo de escrever preso embaixo. Mensagens por dados (`id`, `role`, `content`, `status`, `createdAt`, `author`, `attachments`, `actions`), em grupos por autor e com a marca do dia; resposta chegando aos poucos (`status: "streaming"`, pelo `Markdown` do kit), pontos de “escrevendo” (`busy`), Parar (`onStop`), falha com Tentar de novo (`onRetry`), vazio com perguntas prontas (`suggestions`), anexos, limite de caracteres e ações por mensagem. A lista é um registro com nome; a mensagem nova é anunciada uma vez, e a resposta em stream, só quando termina. Papéis de ícone novos: `send`, `stop` e `attach`.
