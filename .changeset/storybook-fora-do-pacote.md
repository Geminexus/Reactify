---
"@geminexus/reactify": patch
---

As stories, os exemplos da vitrine, as fixtures e as páginas de Fundamentos
saem do pacote e passam a morar na vitrine de estados (`apps/storybook`), que
importa o kit pelos caminhos públicos. O pacote fica sem a exceção de
isolamento das stories. Nada muda no `dist`: `exports`, tipos, CSS e o
subcaminho `./storybook/*` continuam iguais.
