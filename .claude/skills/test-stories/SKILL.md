---
name: test-stories
description: Rode os testes das stories do Reactify no Storybook, com as checagens de acessibilidade.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao Reactify: nada roda no host, todo comando passa pelo `make` da raiz. Ver AGENTS.md. -->

O Storybook 11 está instalado em `apps/storybook` (config em `apps/storybook/.storybook`), e as stories ficam em `packages/reactify/src`. Nada roda no host: todo comando do Storybook passa pelo `make`, na raiz do repositório.

Rode `make storybook:skills ARGS="test-stories"` num comando próprio, sem `head` nem `tail`, e leia a saída: ela explica como usar o comando que roda os testes das stories.

A saída escreve esse comando como `npx storybook tools test run <args>`. Rode-o como `make storybook:tools ARGS="test run <args>"`, com os arquivos relativos a `packages/reactify` (por exemplo, `make storybook:tools ARGS="test run src/components/actions/button --changed"`). Ele roda num container que tem o Chromium.

Esse comando é a checagem rápida durante o trabalho. Antes de terminar, rode a suíte inteira com `make test:stories`: cada story no tema claro (o contraste do escuro fica no `contrast.test.ts` dos tokens).
