# Storybook e skills

Guia sob demanda do `AGENTS.md` da raiz: leia ao mexer em stories, na
bancada ou ao criar a página de revisão de UI.

As 4 skills do Storybook (`component-docs`, `write-stories`, `test-stories` e
`ui-review`) ficam em `.claude/skills/`. Cada uma manda imprimir o texto
completo com `make storybook:skills ARGS="<skill>"`. Esse texto escreve os comandos como
`npx storybook tools <args>`: rode-os como `make storybook:tools ARGS="<args>"`. Caminho
absoluto vai como o container o vê: `/repo/packages/reactify/src/...` para
componente (como no `stories find-by-component`) e `/repo/apps/storybook/stories/...`
para story. Arquivo de story em `test run` vai relativo a `apps/storybook`
(`stories/actions/button.stories.tsx`).

Para toda mudança visual (criar, mudar ou apagar componente, story, estilo,
tema ou token), siga em ordem; invoque as skills dos passos 1 e 2 antes de
editar qualquer arquivo:

1. `/component-docs`: ache as peças a reutilizar
   (`make storybook:tools ARGS="docs list"`, depois `make storybook:tools ARGS="docs show --id <id>"`).
2. `/write-stories`: todo componente criado ou mudado ganha stories.
3. Teste as stories. No trabalho, o recorte rápido:
   ```sh
   make storybook:tools ARGS="test run [arquivos...]"   # todas, ou estes arquivos de story
   make storybook:tools ARGS="test run --changed"       # as afetadas pela mudança
   ```
   O `test run` roda sem a bancada (`--no-attach`), no próprio container: o
   Chromium morre com ele, e a bancada não acumula navegador de rodada em
   rodada. Não precisa da bancada de pé.
   Antes de terminar, a suíte inteira: `make test:stories`.
   Em outro motor, sob pedido (o gate segue só no Chromium):
   ```sh
   make storybook:browser BROWSER=firefox ARGS="stories/data"   # ou BROWSER=webkit
   ```
   `ARGS` são arquivos ou pastas de story, relativos a `apps/storybook`; sem
   `ARGS`, todas. Rode ao mexer em arrasto, foco, rolagem, medida de elemento
   ou CSS recente, que é onde os motores divergem. O projeto
   `browsers-<motor>` só existe com `STORIES_BROWSER` no ambiente (o alvo o
   põe), então o `test run` e o `make test:stories` não mudam. Roda um
   arquivo por vez (a rodada inteira leva de 4 a 6 min); na primeira vez
   depois de dependência nova, o cache do Vite ainda frio pode reprovar com
   `error loading dynamically imported module`: rode de novo.
4. Depois de uma mudança visível, avise a pessoa da skill `/ui-review`: "Use a
   skill /ui-review para ver no Storybook os componentes que mudaram".

## Página de revisão de UI

1. Suba a bancada em segundo plano com `make storybook:up`, se ela não responder em
   `curl -sf http://localhost:16106`, e deixe-a rodando.
2. Ache as stories: `make storybook:tools ARGS="stories changed"` (e
   `stories find-by-component` para um arquivo que ele não pegou). Use só ids
   que esses comandos devolveram.
3. Crie a revisão:
   `make storybook:tools ARGS="review create --input '{\"title\": ..., \"description\": ..., \"collections\": [{\"title\": ..., \"rationale\": ..., \"storyIds\": [...]}], \"changedFiles\": [...]}'"`.
   Os quatro campos são obrigatórios. Não use `'`, `$` nem crase nos textos: o
   shell do host os interpreta dentro das aspas do `ARGS`. O comando imprime
   três linhas com o link (`/?path=/review/`); termine a resposta com elas.

O `tools` acha a bancada pelo registro de instâncias em `.cache/storybook-state`.
Se `review create` apontar para uma bancada que não está de pé (o `docker stop`
deixa o registro para trás), apague `.cache/storybook-state` e suba
`make storybook:up` de novo.

O servidor MCP do Storybook não está ligado: as skills e o `storybook tools`
dão as mesmas ferramentas sem a bancada de pé. A automigração `skills` de um
upgrade do Storybook instala skills e uma seção no `AGENTS.md` com `npx`:
adapte o que ela instalar para o `make` e não deixe a seção. `vitest`,
`@vitest/browser` e `@vitest/browser-playwright` ficam na mesma versão e sobem
juntos.

Se o `make test:stories` estourar os 10 minutos (a rodada normal leva cerca
de 50 s), apague `apps/storybook/node_modules/.vite/vitest` (cache de deps do Vite
velho) e rode de novo. Timeout isolado numa máquina com carga: rode de novo uma
vez; não aumente timeout nem retries.
