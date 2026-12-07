# Site de docs

Guia sob demanda do `AGENTS.md` da raiz: leia ao mexer em `apps/docs`
(páginas, exemplos, infra do site).

O site (`apps/docs`) é a documentação pública: React Router com
pré-renderização (um HTML por rota), busca pelo Pagefind e publicação no
Pages pela branch `gh-pages` (o `release.yml` e o `make docs:publish`). A bancada (`apps/storybook`) fica para os estados e
os testes das stories; o site é onde mora o guia.

- **Conteúdo** em `content/<idioma>/<seção>/`. Texto corrido é MDX, com
  frontmatter `title`, `description`, `section` e `order`. Página de
  componente é `componentes/<slug>.doc.tsx`, com `defineComponentDoc`; família
  de primitivos é `primitivos/<slug>.doc.ts`, com `definePrimitiveFamily`. O
  menu lê `name`, `slug`, `category`, `summary`, `title` e o `name` de cada
  membro (`members[].name`) do código sem rodá-lo: todos são texto literal.
- **Molde da página** (`app/doc/define.ts`). Toda página de componente leva
  `thumbnail` (e `thumbnailScale`, opcional): a peça viva que o catálogo
  desenha em HTML estático no build, inerte, e reduz no navegador até caber
  no quadro (`thumbnailScale` é só o teto; a miniatura que ainda estoura, o
  `make docs:shots PAGES="/componentes"` acusa); página sem ela, ou com um `<a>`
  ou um `<h1>` nela, reprova o build (sem `href`; título por
  `slots.title`). `members` são as peças agrupadas, um `###` cada e também
  listadas em `api`, com `thumbnail` própria ou a da página; `related` é o
  "Veja também". Casca no Uso usa `usage` em objeto literal, com
  `usage.layout: "app"` (texto literal) e `usage.codeProps` (as props fixas
  do preview, em código); esse Uso desenha no iframe de `/_uso/<slug>`, com
  os valores dos controles por `postMessage`. No `make docs:up`, a página que
  ganha ou perde esse Uso reinicia o servidor sozinha (a lista de rotas muda). Nenhum Uso ou Anatomia
  desenha um segundo `<h1>`, e a Anatomia da casca não desenha um segundo
  `main` nem link de pular: a `Page` ali usa `slots.title`, e a casca vira
  uma grade de regiões em `div`. Na Anatomia, a peça com contêiner de largura
  (`@container`, na raiz ou dentro) ganha a largura do quadro, e
  `anatomy.width` (px) fixa outra (a da tabela, não a do cartão, na
  DataTable); não embrulhe a peça num `div` de largura fixa. Sem
  `anatomy.width`, a largura do quadro só chega ao hidratar: dê a largura à
  peça com `@container` para o HTML pré-renderizado não sair encolhido. No
  Uso, o controle `segment` com `code: false` vale só no preview (o estado
  de uma busca, que no app vem de `query`): o código não escreve a prop.
- **Exemplos** em `examples/<slug>/<nome>.example.tsx`, com `export default`
  de um componente; o id é `<slug>-<nome>`. A página os importa com `?raw` e
  os monta com `exampleRef(id, arquivos, { layout, width, height })`:
  `layout: "app"` desenha sempre no `iframe` de `/_exemplo/<id>`, com
  `height` `"fill"` (padrão: 640 px, para a casca e a raiz `h-full`) ou
  `"content"` (até o conteúdo, com teto de 640 px), e `width` (`"mobile"`,
  `"tablet"` ou `"desktop"`, o padrão) é a largura com que a moldura abre. O
  kit entra só por `@geminexus/reactify` (ou `/primitives`), como no app de
  quem copia o código, sem classe de breakpoint do Tailwind (use as props
  `Responsive`). Os outros arquivos da pasta são dados e peças do exemplo;
  o arquivo mostrado como outro modo da mesma tela (o `schema.tsx` dos
  campos) também é `.example.tsx`, para ter a rota dele. O loader de
  `/_exemplo/<id>` desenha cada exemplo uma vez no build: o que quebra ao
  desenhar, ou suspende e não resolve em 5 s, reprova o build, com o id e o
  arquivo. Por isso o exemplo desenha no servidor: nada de `window`,
  `localStorage` ou `matchMedia` no corpo do render (só em efeito). A prova
  cobre o render, não os efeitos nem os eventos. Datas, preços e contagens
  ficam coerentes entre os arquivos do exemplo e com o texto da página.
- **Trecho de código no texto** nunca é colado à mão: marque o trecho no
  exemplo com `// #region nome` e `// #endregion` (em JSX,
  `{/* #region nome */}`; em CSS, `/* #region nome */`) e escreva no MDX a
  cerca vazia ` ```tsx file=examples/<pasta>/<arquivo>#nome ` (` ```css ` para
  um `.css` da pasta). O build a preenche com o código real, na página e no
  `.md`, e reprova região que não existe e cerca com código escrito (ele seria
  trocado sem aviso); a aba do exemplo mostra o arquivo sem as marcações
  (`app/lib/code-region.ts`). A região fecha o que abre: um pedaço de JSX
  com tag aberta, ou um lado só de um ternário, sai quebrado na página. Só
  um esboço com `…` (a forma de uma grade, por exemplo) fica escrito. No
  `make docs:up`, o MDX depende dos arquivos que as cercas citam: mudar só a
  região no exemplo atualiza a página.
- **Afirmação sobre a API** nunca é escrita de memória. O padrão, os valores
  e os slots ou partes de uma peça saem da API gerada, no MDX:
  `<ApiDefault of="Page.width" />`, `<ApiValues of="Page.width" />`,
  `<ApiSlots of="DataTable" />` e `<ApiParts of="Card" />` viram o texto em
  código na página e no `.md`, e nome que não existe reprova o
  `make docs:check` e o build (`app/api/api-facts.ts`). No `.doc.tsx`, a
  mesma marcação vai dentro do texto (`text: 'O padrão é <ApiDefault
of="Card.variant" />.'`, nas notas, no `whenToUse`): o build a troca no
  fonte pelo fato, em código Markdown. Em string de aspas duplas, escape as
  do `of` (`of=\"Card\"`). Fora do `summary`, que o menu lê sem a API (o
  build o reprova). Prop sem padrão literal na API ganha `@default` no TSDoc. O que não cabe
  neles (o que uma prop faz) se confere no código do kit antes de ir para o
  texto; lista que não é completa diz "por exemplo" e aponta a página de API
  (`/api/<Nome>`).
- **Textos da interface** em `app/i18n/<idioma>.ts`; nada fixo no componente
  do site.
- **Categorias** em `componentCategories` (`app/catalog/categories.ts`): peça
  pública nova sem categoria reprova o build, e a categoria da página tem de
  ser a mesma do mapa.
- **Lock do typegen.** O `react-router typegen` (no `dev` e no typecheck)
  segura `.react-router/.typegen.lock` enquanto gera os tipos; quem espera
  desiste em 30 s. O `apps/docs/scripts/typegen-lock.mjs` roda antes e apaga
  o lock com mais de 60 s, de processo que caiu, tomando-o por `rename` para
  não apagar o lock vivo de outro `make` ao mesmo tempo.
- **API** gerada por `scripts/build-api.mjs` (antes do `dev` e do `build`), dos
  tipos e do TSDoc do pacote: `generated/api/` para o site e `public/api/`
  para agentes, ambos fora do git. `@internal` no TSDoc de uma peça exportada
  a tira da lista "Todos os componentes" e das listas para agentes. A API só
  é gerada ao subir: mudou prop ou TSDoc no kit, reinicie o `make docs:up`.
- **O kit pelo fonte.** O site resolve `@geminexus/reactify…` no
  `packages/reactify/src` pelo `kitAlias` da bancada
  (`apps/storybook/.storybook/kit-alias.ts`), com `paths` iguais no
  `tsconfig.json`; o eslint só deixa passar subcaminho público.
- **Textos para agentes**: `llms.txt`, `llms-full.txt` e
  `llms-components.txt` na raiz e o `.md` de cada página. A API em JSON:
  `/api/<Nome>.json` (e `/api/<Nome>.md`) por componente,
  `/api/primitives/<Nome>.json` por primitivo (sem página própria),
  `/api/types/<chave>.json` por tipo citado na API e o índice
  `/api/index.json` (`version`, que muda quando o formato quebra,
  `components`, `primitives` e `types`). O `llms.txt` anuncia os quatro.
- **Guia do agente** (`/guia-do-agente.md`, citado no `llms.txt`): a tabela
  "qual peça usar para quê" (peça, `summary` da página, import) e o exemplo
  mínimo de cada peça (o código do Uso no estado inicial), gerados das
  páginas de componente (`app/llms/agent-guide.ts`). Na página de família
  (com `title` e `members`), a linha da peça principal sai da 1ª frase do
  TSDoc dela. O mesmo texto fica no `AGENTS.md` do pacote, entre
  `<!-- guia-do-agente:inicio -->` e `<!-- guia-do-agente:fim -->`: mudou
  `summary`, Uso, `members` ou `agent` de uma página, rode
  `make docs:agent-guide`; o `make test:docs` reprova o `AGENTS.md` fora de
  sincronia. O `make check:fast` avisa (sem reprovar) quando uma página de
  componente mudou: com um `make docs:build` mais novo que as páginas, compara
  o guia de verdade e a correção é `make docs:agent-guide FROM=build`
  (segundos, sem outro build).
  - **O código do Uso tem de compilar no app de quem copia.** O build
    reprova o Uso que não escreve uma prop obrigatória da peça (`required`
    no `ApiDoc`; `children` conta pelo conteúdo entre as tags) e diz o
    arquivo e a prop. A correção é pôr a prop em `usage.codeProps` (ou
    `usage.children`): o preview desenha o mesmo, e o código mostrado no
    site também melhora. Spread (`{...props}`) não conta como prop escrita,
    porque o build não sabe o que o objeto leva: escreva a prop na tag.
  - **`agent`** dá ao guia o que o Uso não dá. `agent.usage` é o código do
    exemplo mínimo no lugar do Uso, quando o Uso desenha outra coisa;
    `agent.usage: false` tira o exemplo (o host que o `KitProvider` já
    monta, como o `Toaster`). `agent.extras` são as funções e classes
    públicas sem página que a página ensina (`toast`, `confirm`,
    `FormSubmitError`), cada uma com `name`, `text` (a frase da tabela) e
    `usage` (o exemplo); o build reprova o `name` que não sai da raiz do kit.
- **Idioma de teste.** O `test:docs` gera o `build-e2e` com
  `DOCS_TEST_LOCALE=1`, que liga o `en` de teste (`app/i18n/test-en.ts`) para
  as jornadas de idioma, e a base `/Reactify/`. Esse build não é o
  publicável: o do Pages sai do `make docs:build`. Os unitários do site rodam
  no `make test:unit` e no `make test:changed`, junto dos do pacote.

Para dar página a um componente:

1. Confira a categoria dele em `componentCategories`.
2. Escreva os exemplos em `examples/<slug>/`, com dados plausíveis do domínio
   genérico.
3. Crie `content/pt-BR/componentes/<slug>.doc.tsx` com `defineComponentDoc`
   (modelo: `button.doc.tsx`): `name`, `slug`, `category`, `summary`, a
   `thumbnail`, o playground (`usage`, com as props obrigatórias no código
   por `codeProps`), as peças da `api` (e os `members`), a anatomia, o guia
   com os exemplos, o `related` e, quando o Uso não serve de exemplo para o
   agente ou a página ensina uma função sem página, o `agent`.
4. Rode `make check:fast` a cada edição (inclui o `make docs:check`) e veja
   com `make docs:shots PAGES="/componentes/<slug>"` (390, 820 e 1440, claro e
   escuro; o resumo acusa página vazia, corte, rolagem e erro de console). O
   `make docs:build` (cerca de 30 s) fica para o fim da task, junto da
   captura sobre o build estático (`make docs:shots STATIC=1 PAGES="…"`, que
   não depende do dev estar estável); mexeu numa jornada, também
   `make test:docs`.

## Publicação no GitHub Pages

O `release.yml` publica o site em `gh-pages` depois de cada publicação no
npm (e à mão, pelo `workflow_dispatch` com `site_only`). O plano B é pela
máquina do dono, com `make docs:publish`, na `main` limpa e igual ao `origin/main` (o alvo recusa
antes de qualquer efeito se não for). O build roda em container, em
`apps/docs/build-pages/` (pasta própria, sob a trava do `docs:build`), com
`DOCS_BASE=/Reactify/` e `DOCS_SITE_URL=https://geminexus.github.io`, os mesmos
valores do `release.yml`. No host, o `scripts/publish-docs.sh` copia
`build-pages/client` para um worktree temporário da branch `gh-pages`
(`.cache/gh-pages-worktree`, removido em qualquer saída; na primeira vez a
branch nasce órfã), acrescenta `.nojekyll`, commita
`chore(docs) site em <sha curto da main>` e faz o push.

- `make docs:publish DRY_RUN=1` ensaia na branch atual: pula as recusas, o
  commit e o push, e diz o que faria.
- O `pre-push` roda o gate em todo push, mas deixa passar sem ele o push que
  leva só a `gh-pages` (só HTML gerado, sem código). Push com qualquer outra
  ref roda o gate; `--no-verify` segue proibido.
- Passo único do dono, depois do primeiro push: no GitHub, em Settings →
  Pages, a fonte "Deploy from a branch", branch `gh-pages` e pasta `/ (root)`.
  Não mude a fonte para GitHub Actions: o `release.yml` empurra em `gh-pages`.
