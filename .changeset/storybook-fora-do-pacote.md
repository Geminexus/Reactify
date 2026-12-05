---
"@geminexus/reactify": patch
---

As stories, os exemplos e as fixtures saem do pacote e passam a morar na
bancada de estados (`apps/storybook`), que importa o kit pelos caminhos
públicos. As páginas de Fundamentos também saem do pacote (voltam no site de
docs). O pacote fica sem a exceção de isolamento das stories. Nada muda na
API: `exports`, tipos, CSS e o subcaminho `./storybook/*` continuam iguais. Só
o TSDoc de `KitDocsPage` e `ThemedDocsContainer` passa a dizer que são para o
Storybook de quem consome o kit.
