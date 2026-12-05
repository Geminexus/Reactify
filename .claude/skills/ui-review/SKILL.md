---
name: ui-review
description: Use esta skill quando a pessoa pedir uma revisão, ou pedir para ver ou mostrar componentes, stories ou seus estados no Storybook. Ela cria uma revisão do Storybook, uma página que mostra as peças renderizadas (uma lista em texto não mostra), com as stories que uma mudança de UI afeta ou os componentes e as stories que a pessoa pediu.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao Reactify: nada roda no host, todo comando passa pelo `make` da raiz. Ver AGENTS.md. -->

O Storybook 11 está instalado em `apps/storybook` (config em `apps/storybook/.storybook`). Nada roda no host: todo comando do Storybook passa pelo `make`, na raiz do repositório.

Rode `make storybook:skills ARGS="ui-review"` num comando próprio, sem `head` nem `tail`, e siga a saída: como usar o servidor de desenvolvimento do Storybook que está de pé e quais comandos acham as stories a mostrar (as de uma mudança ou as dos componentes que a pessoa citou) e criam a revisão.

Adapte a saída a este repositório:

- Ela escreve os comandos como `npx storybook tools <args>`. Rode cada um como `make storybook:tools ARGS="<args>"`. Ponha o JSON de `--input` entre aspas simples dentro das aspas duplas do `ARGS`, com as aspas duplas dele escapadas: `make storybook:tools ARGS="review create --input '{\"title\": \"...\", \"description\": \"...\", \"collections\": [...], \"changedFiles\": [...]}'"`. `title`, `description`, `collections` e `changedFiles` são obrigatórios. Não use `'`, `$` nem crase em nenhum valor (nada de trecho de código em Markdown): o shell do host os interpreta dentro das aspas do `ARGS`.
- Caminho absoluto vai como o container o vê: `/repo/packages/reactify/src/...` para componente (por exemplo, em `stories find-by-component --componentPaths`) e `/repo/apps/storybook/stories/...` para story.
- Quando ela mandar subir o servidor de desenvolvimento, rode `make storybook:up` em segundo plano (serve http://localhost:16106) e deixe-o rodando, a menos que já esteja de pé (`curl -sf http://localhost:16106` responde): um segundo falha ao abrir a porta.
- Se o `review create` apontar para um Storybook que não está de pé, apague `.cache/storybook-state` e suba `make storybook:up` de novo.

Ao criar uma revisão, termine a resposta final com as três linhas que o `review create` imprime, sem mudar nada, e não cite o link da revisão em outro lugar da resposta.
