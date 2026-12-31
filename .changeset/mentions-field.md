---
"@geminexus/reactify": minor
---

Campo novo `MentionsField` (tipo `mentions` no `FormBuilder`): texto longo com menções. Digitar um gatilho (`@`) no começo de uma palavra abre a lista de sugestões junto ao texto, que filtra sem caixa nem acento; setas andam, Enter ou Tab escolhe, Esc fecha. `options` dá as sugestões do `@` (opções, textos ou a função que as busca no servidor) e `triggers`, as de outros gatilhos (`{ "#": pedidos }`). A menção fica realçada; apagar qualquer parte dela a apaga inteira. O valor é um texto só, com cada menção escrita como `@[Ana Lima](ana)`: os helpers novos `parseMentions` (o texto à vista e quem foi mencionado) e `formatMention` (escreve uma menção num texto inicial) leem e montam esse formato.
