# AGENTS.md — ui-kit

O específico do pacote `packages/ui-kit/`. O `CLAUDE.md` daqui só importa este
arquivo. O kit é genérico, como um UI kit externo, e vai sair deste repositório
como pacote próprio: tudo o que ele precisa (config, testes, Storybook, docs,
skills e estas instruções) fica dentro de `packages/ui-kit/`.

## Comandos

Nada roda no host (nem `npx`, `pnpm` ou node): todo comando passa pelo `make`,
na raiz do repositório, e roda num container. Nunca rode `make` de dentro do
pacote.

| Para                                       | Comando                                    |
| ------------------------------------------ | ------------------------------------------ |
| Subir a vitrine em http://localhost:16006  | `make kit:docs`                            |
| Gerar a vitrine estática                   | `make kit:build`                           |
| Testes unitários                           | `make test:unit WS=ui-kit`                 |
| Stories como testes (claro e escuro, a11y) | `make kit:test-stories`                    |
| Ferramentas de agente do Storybook         | `make kit:tools ARGS="docs list"`          |
| Texto de uma skill do Storybook            | `make kit:skills ARGS="component-docs"`    |
| Formato, lint e tipos                      | `make code:verify`                         |
| Formatar um arquivo                        | `make fmt-file FILE=packages/ui-kit/<...>` |

## Onde fica cada coisa

- Peças: `src/components/<seção>/<nome>/`, com o componente, a story
  (`<nome>.stories.tsx`) e, quando há lógica, o teste. Primitivos (API pública)
  em `src/primitives/`; tokens em `src/foundations/`.
- Utilitários públicos: `src/helpers.ts`, só reexport nomeado. Helper novo
  público entra lá e no `helpers.test.ts`; o que não está lá é interno.
- Páginas de Fundamentos da vitrine: `src/docs/*.mdx`. Os recursos da vitrine e
  o inventário do Storybook 11 estão em `src/docs/showcase.mdx`.
- Config do Storybook: `.storybook/`. Config dos testes: `vitest.config.ts`.
- Organização, padrão de story (CSF 4), vocabulário de props e como adicionar
  um componente: `README.md`. Customização em camadas: README e
  `src/docs/customizacao.mdx`.

## Regras do kit

- Stories em CSF 4: `preview.meta({ ... })` e `meta.story({ ... })`, sem
  `Meta`/`StoryObj`. O padrão completo está no README ("Padrão de story").
- Exemplos (stories, MDX, dados de teste, TSDoc) usam domínio genérico:
  pedidos, clientes, produtos, faturas, tarefas, entregas, estoque. Nunca o
  domínio do produto que consome o kit.
- Peça nova ou tocada ganha exemplos variados (com mídia, texto longo, vazio,
  muitos itens, ações). A que muda por largura de tela diz na documentação em
  qual corte e o que muda.
- Não feche caminho de customização: repasse `className` e props nativas,
  aceite `ReactNode` onde cabe conteúdo e use só tokens.
- O kit só importa de si mesmo, por caminho relativo, e de pacotes npm.

## Storybook

As skills oficiais do Storybook 11 ficam em `.claude/skills/` deste pacote:
`component-docs`, `write-stories`, `test-stories` e `ui-review`. Cada uma manda
imprimir o texto completo com `make kit:skills ARGS="<skill>"`. Esse texto
escreve os comandos como `npx storybook tools <args>`: rode-os como
`make kit:tools ARGS="<args>"`. Caminho absoluto vai como o container o vê
(`/w/packages/ui-kit/...`); arquivo de story, relativo ao pacote.

Para toda mudança no visual (criar, mudar ou apagar componente, story,
estilo, tema ou token), siga estes passos, em ordem. Invoque as skills dos
passos 1 e 2 antes de editar qualquer arquivo.

1. `/component-docs`: ache as peças a reutilizar, com as props e os exemplos
   (`make kit:tools ARGS="docs list"`, depois
   `make kit:tools ARGS="docs show --id <id>"`).
2. `/write-stories`: todo componente criado ou mudado ganha stories, pelas
   regras do Storybook e pelas do kit acima.
3. Teste as stories. Durante o trabalho, o recorte rápido:
   ```sh
   make kit:tools ARGS="test run [arquivos...]"   # todas, ou estes arquivos de story
   make kit:tools ARGS="test run --changed"       # as afetadas pela mudança
   ```
   Antes de terminar, a suíte inteira: `make kit:test-stories`.
4. Sempre avise a pessoa da skill `/ui-review` depois de uma mudança visível:
   "Use a skill /ui-review para ver no Storybook os componentes que mudaram".

### Página de revisão de UI

A vitrine em dev (`make kit:docs`) tem uma página de revisão: um agente monta
nela as stories de uma mudança, em grupos com o motivo de cada um, e a pessoa
vê as peças renderizadas.

1. Suba a vitrine em segundo plano com `make kit:docs`, se ela não estiver de
   pé (`curl -sf http://localhost:16006` não responde), e deixe-a rodando.
2. Ache as stories: `make kit:tools ARGS="stories changed"` (e
   `stories find-by-component` para um arquivo que ele não pegou). Use só ids
   que esses comandos devolveram.
3. Crie a revisão:
   `make kit:tools ARGS="review create --input '{\"title\": ..., \"description\": ..., \"collections\": [{\"title\": ..., \"rationale\": ..., \"storyIds\": [...]}], \"changedFiles\": [...]}'"`.
   Os quatro campos são obrigatórios. Não use `'`, `$` nem crase nos textos:
   o shell do host os interpreta dentro das aspas do `ARGS`. O comando imprime três linhas com o link
   (`/?path=/review/`); termine a resposta com elas, sem mudar nada.

O `kit:tools` acha a vitrine pelo registro de instâncias do Storybook, que o
`kit:docs` grava em `node_modules/.cache/storybook-state` do kit, e fala com
ela pela rede do host. Se `review create` apontar para uma vitrine que não
está de pé (o `docker stop` deixa o registro para trás), apague
`packages/ui-kit/node_modules/.cache/storybook-state` e suba `make kit:docs`
de novo.

### MCP

O servidor MCP do Storybook (`@storybook/addon-mcp`) não está ligado. As skills
e o `storybook tools` dão as mesmas ferramentas sem a vitrine de pé, e a
documentação do Storybook recomenda as skills no lugar do MCP.

### Upgrade do Storybook

A automigração `skills` instala as skills e uma seção no `AGENTS.md` da raiz
do repositório, com `npx`. No próximo upgrade, mova o que ela instalar para
este pacote e adapte de novo para o `make`; não deixe a seção na raiz.

`vitest`, `@vitest/browser` e `@vitest/browser-playwright` ficam fixos na
mesma versão e sobem juntos: o modo navegador recusa versões diferentes.

### Stories como testes travadas

O `make kit:test-stories` para em 10 minutos (a rodada normal leva cerca de
50 s). Se estourar, apague `packages/ui-kit/node_modules/.vite/vitest` (cache
de deps do Vite velho depois de dependência nova) e rode de novo.

## Acoplamentos com o repositório atual

O que a extração do kit para um repositório próprio vai ter de refazer:

- O `make` da raiz: os alvos `kit:*`, `test:unit` e `code:verify` vivem no
  `Makefile` do monorepo, e este arquivo, as quatro skills de
  `.claude/skills/` e o README mandam usá-los.
- O `playwright` 1.62.1 (devDependency fixa do kit) casa com
  `PLAYWRIGHT_VERSION`/`PLAYWRIGHT_IMAGE` do `Makefile` da raiz: o Chromium das
  stories como testes vem dessa imagem.
- A montagem `/w` do `DOCKER_RUN` da raiz: os caminhos `/w/packages/ui-kit/...`
  da skill `ui-review` e deste arquivo, e o `KIT_SB_STATE` do `Makefile`.
- O lockfile e a guarda `minimumReleaseAge` são os do workspace pnpm da raiz.
