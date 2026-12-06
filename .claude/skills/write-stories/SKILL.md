---
name: write-stories
description: As regras para escrever stories do Storybook no Reactify. Cobrem quais estados ganham story, os imports, as funções play e os mocks de requisições e de módulos.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao Reactify: nada roda no host, todo comando passa pelo `make` da raiz. Ver AGENTS.md. -->

O Storybook 11 está instalado em `apps/storybook` (config em `apps/storybook/.storybook`), e as stories ficam fora do pacote, em `apps/storybook/stories/<seção>/`, importando o kit pelos caminhos públicos (`@geminexus/reactify…`). Nada roda no host: todo comando do Storybook passa pelo `make`, na raiz do repositório.

Rode `make storybook:skills ARGS="write-stories"` num comando próprio, sem `head` nem `tail`, antes de escrever um componente ou uma story, e siga a saída: as regras das stories do kit, com imports, funções `play` e mocks.

As regras do próprio kit valem por cima dessa saída; leia o `AGENTS.md` da raiz (regras do kit) e o "Padrão de story" em `docs/agents/componente-novo.md` (exemplos de domínio genérico, stories variadas, breakpoints de tela documentados).
