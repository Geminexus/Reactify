---
name: component-docs
description: Use esta skill quando a pessoa perguntar sobre as props, a API ou o uso de um componente. Ela consulta os componentes do Reactify pelo Storybook, com props e exemplos de uso como o Storybook os documenta, para responder ou para reaproveitar o que já existe em vez de criar duplicata.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao Reactify: nada roda no host, todo comando passa pelo `make` da raiz. Ver AGENTS.md. -->

O Storybook 11 está instalado em `apps/storybook` (config em `apps/storybook/.storybook`), e as stories ficam em `apps/storybook/stories` (os componentes, em `packages/reactify/src`). Nada roda no host: todo comando do Storybook passa pelo `make`, na raiz do repositório.

Rode `make storybook:skills ARGS="component-docs"` num comando próprio antes de ler o código de qualquer componente, e siga a saída: ela lista os comandos que mostram os componentes do kit, as props e os exemplos de uso, e quando usar cada um.

A saída escreve esses comandos como `npx storybook tools <args>`. Rode cada um como `make storybook:tools ARGS="<args>"` (por exemplo, `make storybook:tools ARGS="docs show --id ações-button"`). Leia a saída inteira, sem `head` nem `tail`.

O `make storybook:tools` acha a vitrine pelo registro de instâncias em `.cache/storybook-state`. Suba a vitrine com `make storybook:up` (http://localhost:16106) se ela não estiver de pé.
