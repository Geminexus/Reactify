---
"@geminexus/reactify": patch
---

Correções do backlog de uso: a caixa (`Dialog` com `mobile="dialog"`) aberta de dentro de outro diálogo ou do bottom sheet fecha ao tocar fora; o `Dialog` aberto por toque pelo `trigger` do kit ou por `open` controlado põe o foco no diálogo, não no primeiro campo (o teclado do celular não sobe sozinho); o `ref` do `SearchField` e do `AutocompleteField` é o campo visível, não o input escondido; o `icon` da opção volta a aparecer nos campos de escolha (se perdia na leitura das `options`), inclusive no `RadioField` em cartões; no `SwitchField`, a área de toque extra do interruptor não vaza mais da linha.
