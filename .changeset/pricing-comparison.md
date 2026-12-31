---
"@geminexus/reactify": minor
---

Peça nova `PricingComparison`: a comparação dos planos linha a linha, para ficar abaixo dos `PricingCard` numa página de preços. Planos nas colunas (`plans`, com preço, descrição, botão e `featured`) e recursos nas linhas (`groups` ou `features`), com `true`/`false`, valor em texto e `hint` por recurso. É uma tabela para o leitor de tela, com o sim e o não ditos em texto. A partir de 768px de contêiner mostra todas as colunas, com o cabeçalho dos planos preso no topo (`stickyHeader`); abaixo disso, um plano por vez, com seletor (`plan`, `defaultPlan`, `onPlanChange`). Slots `plan` e `cell`.
