---
"@geminexus/reactify": minor
---

Campo novo `TreeSelectField` (no `FormBuilder`, `type: "tree-select"`): a escolha numa hierarquia. O gatilho, na moldura dos campos, abre um painel com a `TreeView` do kit; o valor é o `id` do nó ou, com `multiple`, a lista dos ids (caixa por nó, o pai marca os filhos e fica em traço com parte deles). `leafOnly` (só as folhas são valor), `searchable` (busca no painel), `maxLabels`, `clearable` e `defaultExpanded`. O gatilho resume a escolha como o `SelectField`, e o pai com tudo marcado aparece no lugar dos filhos.
