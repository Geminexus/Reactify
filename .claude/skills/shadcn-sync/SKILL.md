---
name: shadcn-sync
description: Roteiros dos primitivos sobre o shadcn — atualizar o shadcn, converter um primitivo legado antes de editá-lo e trazer um primitivo novo do shadcn. Use em "atualizar o shadcn", "converter primitivo", "primitivo novo do shadcn", `primitives:check` e `primitives:sync`.
---

# Primitivos sobre o shadcn

Os primitivos são o shadcn com a camada do kit por cima: a cópia em
`packages/reactify/src/vendor/shadcn/` (nunca se edita), a nossa camada em
`src/primitives/` e o registro em `src/primitives/registry.json`. As
camadas, a escada de customização e as formas da camada estão na seção
"Primitivos e a cópia do shadcn" de `docs/agents/componente-novo.md`: leia-a
antes.

## 1. Atualizar o shadcn

1. `make primitives:check`: uma linha por primitivo `converted` (`sem
   mudança`, `mudou (estrutura/comportamento)` ou `mudou (visual: pede o sim
   do dono)`), o aviso das partes `remounted` e o comando para trazer o que
   mudou.
2. Branch `chore/shadcn-sync-<AAAA-MM-DD>` e
   `make primitives:sync NAMES="…"` com os que mudaram.
3. Em cada parte `remounted` avisada, leia o que o shadcn mudou na cópia
   (`git diff`) e porte à mão para a nossa camada o que fizer sentido.
4. `make check:fast`, `make test:unit` e a API gerada do site
   (`pnpm --filter @geminexus/reactify-docs run api`, em container) sem
   diferença de props nem de padrão que o kit não queira.
5. Algum saiu `visual`? Capturas de antes e depois das páginas que mostram o
   primitivo (`make docs:shots STATIC=1 PAGES="/primitivos/<família>"`, na
   `main` e na branch), PR com as capturas e **pare: só mescle com o sim
   explícito do dono, dado na hora**. A permissão geral de mesclar PRs não
   cobre este caso. Sem mudança visual, o PR segue o fluxo normal (skill
   `git-workflow`, com changeset `patch`).

## 2. Converter um legado antes de editá-lo

Só usar um primitivo `legacy` não obriga a converter; **editar**, sim.

1. `make primitives:check NAME=<x>`: o diff entre o legado e o shadcn atual.
2. Classifique cada diferença num degrau da escada: classe na raiz
   (`withClasses`), parte remontada, prop ou padrão, evento. Divergência
   grande demais para acompanhar é `owned` (pergunte ao dono antes).
3. `make primitives:sync NAMES=<x>`.
4. Reescreva `src/primitives/<x>.tsx` como camada: as mesmas exportações e o
   mesmo TSDoc de antes, nas formas da seção do guia. Parte remontada entra
   em `remounted` no registro.
5. Prove que nada mudou: a API gerada do site igual à de antes (gere-a antes
   de começar e compare com `diff -r`) e as capturas das páginas do
   primitivo e das peças do kit que o usam.
6. Só então faça a mudança que a tarefa pedia, na nossa camada.

## 3. Primitivo novo do shadcn

1. `make primitives:sync NAMES=<x>`: a cópia e o registro, já `converted`.
2. `src/primitives/<x>.tsx` reexporta a cópia (TSDoc do kit na parte
   principal) e entra no `src/primitives/index.ts`.
3. A página da família de primitivos no site (`apps/docs/content/pt-BR/primitivos/`),
   pelo guia `docs/agents/site-de-docs.md`.
