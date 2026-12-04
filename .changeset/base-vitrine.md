---
"@geminexus/reactify": minor
---

Correções de layout e um campo de segredo mais simples.

- `NumberField`: os passos − e + ficam dentro da moldura mesmo numa coluna estreita.
- **Quebra:** `AppShell`: no celular, o rodapé e o fim do conteúdo ficam acima da `BottomNav`. A folga da navegação saiu do `main` e foi para a raiz: quem a trocava com um `pb-*` em `classNames.main` passa a usar o `className` da raiz.
- **Quebra:** campo `secret` sem o modo `configured` ("Definido" e "Substituir"). O campo é uma senha só de escrita, com `revealable` opcional. Saem também as mensagens `secretSet`, `secretReplace` e `secretKeep` e o ícone `secret` de `icons`: quem os passava em `messages` ou `icons` tira as chaves (senão o TypeScript acusa propriedade em excesso).
