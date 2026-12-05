---
name: tdd
description: Ciclo red→green deste repositório. Use ao escrever teste, ao construir feature ou corrigir bug test-first, ao mencionar TDD ou red-green-refactor, e sempre que a mudança precisar de cobertura nova. O que testar e o que é proibido está em docs/testing-policy.md.
---

# TDD

**A autoridade sobre o que testar é `docs/testing-policy.md`** — leia antes de
escrever o primeiro teste da área. Este skill só conduz o ciclo.

## O ciclo

1. **Vermelho.** Escreva um teste do próximo comportamento, pela interface
   pública (o componente pelo que o usuário vê e faz). Rode e **veja falhar**
   pelo motivo esperado (não por typo ou import). Teste que passa de primeira
   está testando o que já existe.
2. **Verde.** Escreva só o código que faz esse teste passar. Nada de antecipar
   teste futuro nem feature especulativa.
3. **Suíte.** Rode a camada e confira que o resto continua verde:
   - unit: `make test:unit`;
   - stories (render, `play`, a11y): `make storybook:tools ARGS="test run <arquivo>"` ou
     `make storybook:tools ARGS="test run --changed"`; antes de terminar, `make test:stories`.
4. Repita, **uma fatia vertical por vez**: um teste → uma implementação. Testes
   em lote antes do código fixam comportamento imaginado.

Layout e medida (algo cortado, fora da moldura, coberto) só se provam no
navegador: o teste vai no `play` da story, medindo caixas no Chromium, não no
jsdom.

Refatorar fica fora do loop: é etapa de revisão, com a suíte verde.

## Correção de bug

Começa pelo teste que reproduz o bug e falha. O caminho até ele é o skill
`diagnosticar`.
