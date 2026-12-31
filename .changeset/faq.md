---
"@geminexus/reactify": minor
---

Peça nova `Faq`: a seção de perguntas frequentes de uma página de apresentação. O título fica ao lado das perguntas no contêiner largo e em cima delas no estreito (`layout`), num acordeão que abre uma por vez. Cada pergunta tem link direto (`#faq-<id>`, que abre e rola até ela), `searchable` põe a busca nas perguntas e nas respostas, e `structuredData` escreve os dados `FAQPage` (JSON-LD), só com texto. Os helpers `faqStructuredData` e `jsonLdScriptText` saem em `helpers`, para quem monta o bloco no `<head>`.
