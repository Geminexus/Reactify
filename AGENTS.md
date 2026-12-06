# AGENTS.md — Reactify (desenvolvimento do kit)

Instruções para quem desenvolve o kit. O `CLAUDE.md` só importa este arquivo:
edite aqui. O guia de quem **usa** o pacote é
`packages/reactify/AGENTS.md` (vai no tarball publicado).

O Reactify é um kit de UI genérico para React (`@geminexus/reactify`):
componentes, tema e vitrine, prontos para qualquer app. Só depende de pacotes
npm, nunca de rota, API ou domínio de quem o usa.

## Mapa do repositório

| Caminho                                   | O que é                                                                                                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/reactify/`                      | O pacote publicado: `src/`, `package.json`, `README.md`, `AGENTS.md` (guia do consumidor), `LICENSE`, `CHANGELOG.md`; e, fora do tarball, `DESIGN.md` (o sistema visual) e `PRODUCT.md` (o produto)           |
| `apps/docs/`                              | O site de docs (React Router com pré-renderização): `content/<idioma>/` (páginas), `examples/` (exemplos vivos), `app/` (casca, i18n, catálogo, API), `scripts/` (geração da API) e `e2e/` (jornadas)         |
| `apps/storybook/`                         | A bancada de estados (Storybook 11): `.storybook/` (config, alias do kit), `stories/<seção>/` (stories, exemplos e fixtures) e `legacy/` (MDX antigas, matéria-prima do site, fora do build)                  |
| `apps/playground/`                        | App consumidor que resolve o pacote só pelo `exports` do `dist`; o e2e mede estilo computado                                                                                                                  |
| `.claude/skills/`                         | As 4 skills do Storybook (`component-docs`, `write-stories`, `test-stories`, `ui-review`), as de processo (`tdd`, `diagnosticar`, `git-commit`, `git-workflow`) e a `impeccable` (desenho e acabamento de UI) |
| `.claude/agents/`                         | Os agentes `impeccable-*` (revisão de acabamento, de motion e afins)                                                                                                                                          |
| `.claude/settings.json`, `.claude/hooks/` | Hooks do agente: formatam o arquivo editado do pacote e dos apps e rodam `make code:verify` antes de encerrar o turno, se a sessão principal alterou código                                                   |
| `docs/`                                   | `testing-policy.md`                                                                                                                                                                                           |
| `CONTRIBUTING.md`, `.github/`             | O fluxo de trabalho (spec e plano fora do repo, PR, checklist), templates de PR e de issue, e os workflows                                                                                                    |
| `docker/`                                 | Imagem de ferramentas (node, pnpm, Chromium)                                                                                                                                                                  |
| `scripts/`                                | Scripts da raiz, cada um com o alvo do `make` que o roda (tabela abaixo)                                                                                                                                      |
| `Makefile`                                | A porta única de trabalho (`make help`)                                                                                                                                                                       |

Dentro de `packages/reactify/src/`: `components/<seção>/<nome>/` (a API do
kit, com o componente e, quando há lógica, o teste), `primitives/`
(peças sobre `@base-ui/react`, API pública), `foundations/` (tokens,
tipografia, contraste, movimento, vocabulário), `styles/theme.css`, `lib/` e
`hooks/` (internos, exceto o que `helpers.ts` e os `lib/…` de setup expõem),
`storybook/` (blocos da vitrine para o Storybook do consumidor) e `test/`
(utilitários de teste). As stories não moram no pacote: ficam em
`apps/storybook/stories/<seção>/`. A tabela de partes (`partsByKey`) mora no
site, em `apps/docs/app/api/parts.ts`.

## Comandos

**Todo comando roda em container, pelo `make`, na raiz.** Não há node, pnpm nem
python no host, de propósito. No host rodam só `git`, `gh`, `curl`, `make` e
o launcher da `impeccable` (`.claude/skills/impeccable/scripts/impeccable`,
binário autocontido).
Nunca rode `make` de dentro de um pacote.

Os alvos seguem o formato `escopo:ação` (`setup`, `deps`, `code`, `test`,
`gate`, `storybook`, `docs`, `playground`, `release`, `repo`); `make help` lista por
escopo. Alvo sem `##` (como `fmt-file`, `fmt-check-staged`,
`check-forbidden-msg` e `tools-image`) é interno: hooks e outros alvos o
chamam. A imagem de ferramentas se constrói sozinha quando falta;
`make tools-image-rebuild` força.

| Para                                                                        | Comando                                                                             |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Primeiro uso: hooks de git, imagem e dependências                           | `make setup:init`                                                                   |
| Só instalar as dependências                                                 | `make deps:install`                                                                 |
| Formatação, lint e tipos do pacote e dos apps (o rápido)                    | `make code:verify` (ou `make code:lint`, `make code:typecheck`, `make code:format`) |
| Testes unitários                                                            | `make test:unit` (só o que o diff afeta: `make test:changed`)                       |
| Subir a bancada (Storybook) em http://localhost:16106                       | `make storybook:up`                                                                 |
| Gerar a bancada estática                                                    | `make storybook:build`                                                              |
| Stories como testes (tema claro, a11y; o escuro fica no `contrast.test.ts`) | `make test:stories`                                                                 |
| Subir o site de docs em http://localhost:16108                              | `make docs:up`                                                                      |
| Gerar o site estático (`DOCS_BASE=/Reactify/` para o Pages)                 | `make docs:build`                                                                   |
| Build do site para o e2e e as 5 jornadas críticas                           | `make test:docs`                                                                    |
| Build do pacote em `packages/reactify/dist`                                 | `make code:build`                                                                   |
| Fronteira: subcaminhos, tarball e consumidor de tipos                       | `make test:exports`, `make test:pack`, `make test:types-consumer`                   |
| Playground em http://localhost:16107                                        | `make playground:up`                                                                |
| Build do playground e e2e                                                   | `make test:playground`                                                              |
| Termo proibido no texto público                                             | `make gate:forbidden`                                                               |
| Branch que muda o pacote sem changeset                                      | `make gate:changeset`                                                               |
| Gate completo, antes do push (não há CI: é este que vale)                   | `make gate:full`                                                                    |
| Os 15 unitários mais lentos                                                 | `make test-durations`                                                               |
| Formatar um arquivo                                                         | `make fmt-file FILE=packages/reactify/<...>` (ou `apps/<...>`)                      |
| Ferramentas de agente do Storybook                                          | `make storybook:tools ARGS="docs list"`                                             |
| Texto de uma skill do Storybook                                             | `make storybook:skills ARGS="component-docs"`                                       |
| Shell na imagem de ferramentas                                              | `make repo:shell`                                                                   |
| Estado do repo, sincronizar com `origin/main`, limpar artefatos             | `make repo:status`, `make repo:sync`, `make repo:clean`                             |
| Ligar os hooks de git (uma vez por clone)                                   | `make setup:hooks`                                                                  |
| Criar e ver changesets                                                      | `make release:changeset`, `make release:status`                                     |
| actionlint nos workflows do GitHub                                          | `make code:lint-workflows`                                                          |
| Testes dos scripts da raiz                                                  | `make test:scripts`                                                                 |
| Primeira publicação no npm (dono, uma vez)                                  | `NPM_TOKEN=<token> make release:npm-bootstrap`                                      |

Portas: bancada **16106**, playground **16107**, site **16108**. Conflito de
porta é erro: não mude uma em um arquivo só.

O `make gate:full` roda o `make test:docs` em paralelo aos outros passos (ele
lê o fonte do kit, não o `dist`), com o log em `.cache/gate-docs.log`, e
reprova se um dos dois lados falhar. O `docs:build` não entra: o build do
`test:docs` já pré-renderiza toda rota dele, na base do Pages.

Scripts da raiz (`scripts/`):

| Script                      | O que faz                                                                                                          | Alvo                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `check-forbidden.sh`        | Gate de termos proibidos no repo ou numa mensagem de commit                                                        | `make gate:forbidden`, `make check-forbidden-msg` (hook `commit-msg`) |
| `check-staged-format.sh`    | Confere o prettier do conteúdo staged, sem reescrever                                                              | `make fmt-check-staged` (hook `pre-commit`)                           |
| `release-guard.mjs`         | Antes do `changeset publish`: pacote inexistente no npm reprova com orientação                                     | `pnpm ci:publish` (no `release.yml`)                                  |
| `bootstrap-npm-package.mjs` | Primeira publicação do pacote, com token, e os comandos da tag para o host                                         | `make release:npm-bootstrap`                                          |
| `extract-from-monorepo.sh`  | Reextrai o histórico do pacote do monorepo de origem                                                               | à mão (seção abaixo)                                                  |
| `check-changeset.mjs`       | Branch que muda `packages/reactify` sem `.changeset/*.md` novo reprova                                             | `make gate:changeset` (fora do `gate:full` até a publicação)          |
| `test-durations.mjs`        | Lista os arquivos de unitário mais lentos, do reporter JSON do Vitest                                              | `make test-durations`                                                 |
| `*.test.mjs`                | Testes de `check-forbidden.sh`, `check-changeset.mjs`, `release-guard.mjs` e `bootstrap-npm-package.mjs`, sem rede | `make test:scripts`                                                   |

## Padrões do kit

- **Customização num formato único.** `className` na raiz e, para as partes de
  dentro, `classNames` (`ClassNames<Parte>`, de `lib/customization`); conteúdo
  trocável por parte em `slots` (com `renderSlot`); padrões por componente em
  `KitDefaults` (`lib/kit-defaults.tsx`); ícones por papel em `icons`
  (`lib/icons.tsx`). Não feche caminho de customização: repasse `className` e
  props nativas, aceite `ReactNode` onde cabe conteúdo e use só tokens.
- **Estado, rota, forma e aviso.** Estado controlado e não controlado sai do
  `useControllableState` (`value`/`defaultValue`/`onChange`/`name`), nunca de
  um par `useState` na mão. O item ativo sai do `currentPath` do
  `KitProvider` (`findActiveNavId`, `matchActivePath`), nunca de um id do app.
  A forma tem nome próprio (`layout`, `type`, `direction`), e `variant` fica
  só para estilo. Aviso de dev usa `warnOnce` (`lib/dev-warning.ts`, interno)
  e `warnRenamedProp` para prop renomeada.
- **Vocabulário de props** comum: `variant`, `color`, `density`, `rounded`,
  `loading`, `prependIcon`/`appendIcon`, `disabled`/`readonly`, em
  `foundations/vocabulary.ts`. `variant` vale `flat`, `tonal`, `outlined`,
  `text` ou `plain` (estilo, nunca papel); `color` é um tom do kit ou uma cor
  CSS livre. Os resolvedores `surfaceProps`, `densityClass` e `roundedClass`
  traduzem as props em classes: use-os em vez de repetir o mapa. Toda prop de
  ícone recebe um `ReactNode` (`icon={<PlayIcon aria-hidden />}`), de
  qualquer biblioteca; o kit dimensiona o ícone por CSS.
- **Tokens, nunca valor solto.** Cor, tipografia, raio, sombra e movimento vêm
  de `foundations/tokens.css`; use o papel (`text-body`, `bg-primary`). Todo
  par texto/fundo passa AA nos temas claro e escuro; números e durações usam
  `tabular-nums`; fonte mono só em código e identificadores.
- **Campos do formulário.** Campo novo são duas peças: o renderizador
  (`*Renderer`, interno, recebe `config` e `FieldRendererProps` com `disabled`,
  `readonly` e `required`) e o invólucro convencional (`TextField`…), que vem
  da camada `fields/conventional.tsx` (controlado ou não, `onChange(valor)`,
  nunca o evento). Entra na tabela do guia do consumidor, no `src/index.ts` e
  em `field-registry.tsx`. O vazio de texto é `undefined` no formulário (no
  `onSubmit` também); o campo solto entrega `undefined` ao limpar, e `null`
  vale como vazio só na entrada.
- **Formatação** de número, moeda, data, tamanho e ordem de texto sai das
  funções de `helpers` (`lib/format.ts`), ligadas ao `locale` e à `currency`
  do `KitProvider` por `useFormat()`. Componente não cria o próprio `Intl.*`.
  - Nos componentes, `useFormat()` entrega `formatNumber`, `formatDate`,
    `formatCount`, `formatBytes` e `compareText` já ligados ao `locale` e à
    `currency` do provider.
  - As funções puras de `helpers` recebem o locale como argumento, sem
    padrão: `formatNumber(formato, valor, { locale, currency })`,
    `formatDate(valor, "date" | "datetime" | "time", locale)`,
    `formatCount(valor, locale)`, `formatBytes(bytes, locale)` e
    `compareText(a, b, locale)` (ordem do `Intl.Collator`, sem caixa nem
    acento, números na ordem natural).
  - Formatos de número: `integer`, `currency` (a moeda dada, com as casas
    dela; sem moeda, lança erro), `duration` (milissegundos) e `compact`
    (contagem exata abaixo de 10 mil e compacta acima, como "48,2 mil").
- **Família de dados.** As peças de dados usam os mesmos nomes: `items`,
  `getItemId` e `onItemClick` (e `itemHref` para outra página); "row" fica só
  na parte visual (`row`, `rowClassName`). Peça com busca, ordem ou página no
  cliente usa o motor de dados (`useCollection`, `lib/use-collection.ts`),
  nunca um filtro ou paginação na mão.
- **Breakpoints.** Medida de largura de tela ou de tamanho de elemento usa a
  engine de breakpoints (`useDisplay`, `useBreakpoint`, `useContainerDisplay`,
  `useElementSize`, `useResponsiveValue`; internos: `observeResize` e
  `useElementMeasure`), sem `matchMedia` de `min-width` nem `ResizeObserver`
  próprios. No CSS, `md:` para a tela e `@kit-md:` para o contêiner.
  - Prop por breakpoint resolve por CSS, com tabelas estáticas de tela e de
    contêiner (`useResponsiveClasses`, `responsiveClasses`; `hideClass` para
    o `hide`); por JS (`useResponsiveValue`) só o que muda a árvore. No
    servidor vale a `base`.
  - Escopo: os painéis do `SplitLayout` e a `Drawer` são contêiner sozinhos;
    `Card` e `Dialog`, só com `breakpointsOf="container"`; o conteúdo em
    portal segue a tela. A peça lê o escopo, nunca a tela direto.
  - Precedência única: o valor local vence o padrão inteiro; só
    `{ mobile: v }` compõe com o padrão em vigor. Peça com chave por
    breakpoint passa `pieceDefaults` ao `useKitDefaults`.
  - A peça lista as props que aceitam breakpoint em
    `<peça>ResponsiveProps` e os `data-*` em `<nome>States`, ao lado de
    `<nome>Parts`.
- **Texto cortado** usa `TruncatedText`, que abre o texto inteiro num tooltip
  no mouse e no foco; nunca `title` nativo, que não abre no teclado nem no
  toque.
- **Botão de ação e erro mostrado.** O motivo do desabilitado mora no `Button`
  (`disabled="motivo"`: focável, dica no foco e no toque, descrição
  acessível); peça nova que precisa dele usa o `Button` ou as peças internas
  de `components/actions/button/button-parts.tsx`. O botão de um `ActionConfig`
  (vazio do `QueryState`, ação do toast) sai do `ActionButton`
  (`components/actions/action-bar/action-button.tsx`), e toda ação (barra,
  menu, menu de contexto, paleta) roda pelo `runAction`
  (`components/actions/action-menu/run-action.ts`), que confirma antes do
  `onSelect` quando há `confirm`. O erro mostrado ao usuário sai do
  `errorDetail` (`lib/error-detail.ts`), nunca da `message` crua.
- **Link externo.** Saber se um `href` sai do app é o `isExternalHref`
  (`lib/active-path.ts`); não escreva outra regex.
- **Qual Button e qual `cn`.** Código novo usa o Button de `components/actions`;
  `primitives/button` é o primitivo. `cn` vem de `lib/utils` (e de `helpers`
  para o consumidor), nunca do pacote `cn` direto (o lint barra). Primitivo
  trazido pelo `shadcn add` chega com `from "cn"`: troque o import antes de
  commitar.
- **Exemplos** (stories, exemplos do site, dados de teste, TSDoc) usam domínio genérico:
  pedidos, clientes, produtos, faturas, tarefas, entregas, estoque. Peça nova
  ou tocada ganha exemplos variados (com mídia, texto longo, vazio, muitos
  itens, ações); a que muda por largura de tela diz em qual breakpoint e o que muda.
- **Isolamento.** O pacote só importa de si mesmo, por caminho relativo, e de
  pacotes npm. Nada de alias, nem `../` que saia de `packages/reactify`, sem
  exceção. A regra está no `eslint.config.js` do pacote. Se o kit precisa de
  algo do app, o app passa por props: o kit não busca.
- Idioma: pt-BR em README, AGENTS, TSDoc, stories, site e commits; código (nomes de
  arquivo, identificadores) em inglês.

## Regras de API (toda peça nova ou mudada)

O kit serve a dois públicos: quem usa a tela e quem programa com o kit (gente
e agente de IA). As duas experiências pesam igual. Antes de fechar a API de
uma peça, passe por estas regras; a revisão de código as cobra.

O `useControllableState` (`lib/use-controllable-state.ts`, público em
`helpers`) e o `currentPath` (do `KitProvider`, lido com `useKit()`) citados
abaixo existem: use-os.

1. **O caso comum cabe em uma linha.** Escreva primeiro o uso mínimo (o
   `@example` do TSDoc) e conte as props: obrigatório é só o que não tem
   como ter padrão. Compare com o equivalente de uma lib de UI madura; se
   ela faz em menos, a API está pesada.
2. **Estado controlado e não controlado.** Peça com estado aceita `value` +
   `onValueChange` (ou `open` + `onOpenChange`) **e** `defaultValue` (ou
   `defaultOpen`), pelo `useControllableState`. Ninguém precisa de
   `useState` para o uso comum.
3. **Navegar é `href`.** Tudo que leva a outra página aceita `href` e passa
   pelo `linkRenderer`; o ativo sai da rota (`currentPath`), nunca de um id
   calculado pelo app.
4. **Um formato por ideia.** Ação é `ActionConfig`; `variant` é só estilo
   (forma ou layout tem nome próprio); `readonly`, `disabled`, `loading`,
   `density`, `color` vêm do vocabulário; peças da mesma família usam os
   mesmos nomes. Tipo fechado onde dá: valor inválido não compila.
5. **Nada falha em silêncio.** Uso inválido (prop obrigatória ausente,
   combinação impossível, valor fora das opções) gera `console.error` em
   dev dizendo como corrigir. `children` aceito pelo tipo nunca é
   descartado.
6. **O conteúdo controla a peça.** Onde cabe conteúdo, aceite `ReactNode`; e
   o conteúdo de dentro consegue agir na peça (fechar o diálogo, fechar o
   menu, ir à próxima etapa) por função com estado ou contexto, sem estado
   no app.
7. **Estados completos e responsivos.** Carregando, vazio, erro, desabilitado
   (com o motivo) e somente leitura, quando fazem sentido; layout que muda
   por largura segue o contêiner quando a peça vive dentro de colunas. Nada
   cortado em 390, 820 e 1440.
8. **Teclado e leitor de tela.** Papel e estado ARIA corretos, foco
   previsível (uma parada de Tab por grupo, setas dentro), campo liga o
   `ref` ao controle para o foco de erro.
9. **Idioma e formato pelo provider.** Texto em `messages`, número e data por
   `useFormat`; o `locale` muda tudo junto (textos, calendário, validação).
   Nada fixo em pt-BR no código.
10. **Setup sem adivinhação.** Nada que o consumidor precise descobrir
    sozinho (caminho de arquivo, script, componente global a montar): o
    provider monta o que é global, e o guia do pacote diz o resto.
11. **Mecanismo interno útil ao dev vira ferramenta pública.** Mecanismo
    interno útil ao dev vira ferramenta pública em `helpers`, parametrizável
    e otimizada; o trivial ou preso a uma peça fica interno.
12. **Simples de usar, customizável quando precisa.** O caso comum pede pouco
    código do app; o padrão do dev entra por parâmetro, `KitDefaults` ou CSS,
    sem fork. Helper novo é curto de chamar e não obriga o app a montar
    estado ou adaptador.
13. **Crítica de UX antes de entregar.** Toda peça visual nova ou mudada passa
    por uma crítica de UX (skill `impeccable`: critique e polish) nas stories:
    hierarquia, alinhamento, espaço sobrando, densidade, AA, toque e corte em 390. Defeito de layout se corrige no componente, não só no exemplo; os
    refinamentos pequenos contam. Captura feita para avaliar não fica no
    repositório.
14. **Condição por três portas.** Toda condição que a peça avalia (largura,
    estado) sai por prop ou padrão declarativo, por helper público e por
    `data-*` estável. O formato é único: `T | { base, sm, md, lg, xl, mobile }`.
    Para comportamento básico (esconder, só ícone, largura toda), prefira
    prop comum a componente invólucro.

## Fronteira pública

O que o consumidor pode importar é o `exports` do `packages/reactify/package.json`,
sempre apontando para o `dist`:

- `.` (`src/index.ts`): `export *` dos componentes da tabela do guia do
  consumidor, de `helpers`, dos `lib/…` de setup e os tipos do vocabulário;
  nunca primitivos, `storybook/*` nem CSS. Componente novo entra lá. Nome
  repetido entre dois `export *` é o TS2308 (o `make code:typecheck`
  reprova): resolva com reexport nomeado e uma linha de comentário, sem
  renomear a API. Peça pesada (`react-markdown`, `shiki`) carrega por
  `import()`: o `exports.test.ts` reprova import estático dela a partir da
  raiz;
- `./primitives` (`src/primitives/index.ts`, `export *` de cada primitivo),
  `./components/*`, `./primitives/*`, `./foundations/*` (e
  `./foundations/*.css`), `./styles/*.css`, `./storybook/*`;
- `./helpers`: único ponto dos utilitários públicos (`src/helpers.ts`, só
  reexport nomeado). Helper novo público entra lá e no `helpers.test.ts`; o que
  não está lá é interno. Exceção: as funções do formato de customização
  (`renderSlot`, `resolvePartClass`) moram em `lib/customization`, ao lado dos
  tipos (`ClassNames`, `Slots`), e saem pela raiz e por `./lib/customization`;
- os `./lib/…` de setup: `kit-provider`, `kit-defaults`, `theme`, `messages`,
  `messages/en-US`, `icons`, `customization`, `data-state`, `highlighter`.

Fora do `dist` (excluídos do build): `*.test.*` e `src/test`. Stories, exemplos e fixtures moram na bancada, não no
pacote; os padrões `*-examples.*`, `*.fixture.*` e `*.fixtures.*` seguem no
build só como guarda. Subcaminho
público novo exige atualizar `exports`, o `exports.test.ts`, a tabela do guia
do consumidor (`packages/reactify/AGENTS.md`) e a lista de permitidos do
`apps/storybook/eslint.config.js`.

Os `files` do pacote são `dist` (sem `.map`), `README.md`, `AGENTS.md`,
`LICENSE` e `CHANGELOG.md`; o `make test:pack` confere.

## Como adicionar um componente

1. Crie `src/components/<seção>/<nome>/<nome>.tsx` e, na bancada,
   `apps/storybook/stories/<seção>/<nome>.stories.tsx`. A seção segue a
   lateral da bancada; se a peça é só um bloco de construção, vai em `primitives/` (e a
   story em `stories/primitives/`). Desenhe a API pelas [Regras de API](#regras-de-api-toda-peça-nova-ou-mudada)
   antes de escrever o componente.
2. Construa sobre `@base-ui/react`, com imports só relativos e de pacotes npm.
3. Customização no formato único: `export const <nome>Parts = [...] as const`,
   o tipo `<Nome>Part = (typeof <nome>Parts)[number]` e
   `classNames?: ClassNames<<Nome>Part>`, cada parte com
   `cn(base, classNames?.<parte>)`. Ponha a chave em `KitComponentDefaults`
   (`lib/kit-defaults.tsx`) e leia as props por `useKitDefaults("<Nome>", props)`.
   A lista de partes entra em `partsByKey` (`apps/docs/app/api/parts.ts`, no
   site); chave nova sem linha ali não compila (o `make code:typecheck` checa
   o site). A página de API (`/api/<Nome>`) sai sozinha dos tipos e do TSDoc.
   Peça com estado (aberto, selecionado, ativo, carregando, desabilitado)
   emite `data-*` estáveis (booleano presente só quando verdadeiro; não
   renomeie o que o Base UI já emite), lista-os em
   `export const <nome>States = [...] as const satisfies readonly StateAttribute<<Nome>Part>[]`
   e declara o estado das classes (`ClassNames<<Nome>Part, <Nome>ClassState>`,
   com os nomes dos `data-*`): toda parte passa por `resolvePartClass` e a
   chave entra em `classStateComponents` (`lib/kit-defaults-classes.ts`).
   Prop de forma que aceita breakpoint (`Responsive<T>`) entra em
   `export const <nome>ResponsiveProps = [...] as const`, também ao lado de
   `<nome>Parts`, e o padrão dela vai no `pieceDefaults`. As duas listas
   alimentam a página de API.
4. Escreva a story em `apps/storybook/stories/<seção>/` pelo padrão abaixo,
   importando o kit por `@geminexus/reactify…`, com uma story `Customizado`
   que usa `classNames` em pelo menos duas partes. Exemplo e fixture que só a
   story usa (`*-examples.tsx`, `*.fixtures.tsx`) ficam ao lado dela.
5. Componente com lógica ganha `<nome>.test.tsx` ao lado, que testa
   comportamento por role e nome acessível. A story também roda como teste,
   mas não substitui o unitário.
6. Dê ao componente a categoria do site em `componentCategories`
   (`apps/docs/app/catalog/categories.ts`): peça pública sem categoria
   reprova o build do site. A página com guia e exemplos segue o
   [Site de docs](#site-de-docs); sem ela, a peça aparece em "Todos os
   componentes" só com a API.
7. Rode `make code:verify`, `make test:unit`, `make test:stories`,
   `make storybook:build` e `make docs:build`; e atualize a tabela do guia do
   consumidor e o `export *` da raiz (`src/index.ts`).

### Padrão de story

1. A story mora em `apps/storybook/stories/<seção>/<nome>.stories.tsx`. CSF 4:
   `preview.meta({ ... })` e `meta.story({ ... })`, sem `Meta`/`StoryObj`;
   `import preview from "../../.storybook/preview"`. O kit entra pelos caminhos
   públicos, como no app: `@geminexus/reactify/components/<...>`,
   `/primitives/<x>`, `/foundations/<...>`, `/lib/<setup>` e `/helpers` (a
   bancada os resolve no fonte, pelo `kitAlias` de `.storybook/kit-alias.ts`).
   Interno sem caminho público não entra na story: use o equivalente público
   ou teste-o no unitário do pacote (o lint da bancada barra o import). Arg
   que não é prop entra por `preview.type<{ args: { ... } }>().meta({ ... })`.
2. `title: "<Seção>/<Componente>"` e `component: X`.
3. `args` completos, com valores realistas, e `argTypes` para toda prop:
   `control` (`inline-radio` para união fechada, `object` para config, `false`
   para `render`), `description` em pt-BR, `table.defaultValue` quando houver
   padrão, callbacks como `{ action: "..." }` ou `fn()`.
4. `parameters.docs.description.component`: uma linha de propósito (o
   `docs show` a entrega às ferramentas). A bancada não gera página de docs:
   sem `docs.page` e sem os blocos "Quando usar", que moram no site. Peça com
   variantes visuais ganha uma story `Variantes` com o quadro de variantes e
   estados (modelo: `stories/actions/button.stories.tsx`). Story antiga que
   ainda traz os blocos perde-os quando for tocada.
5. A primeira story exportada é `Playground`, com todos os controles. Se uma
   combinação exige outra prop (`size="icon"` e `aria-label`), o `render` do
   Playground a deriva.
6. Exemplos como stories objeto: `name` em pt-BR com acento, export em ASCII
   (`SoIcone`), e `parameters.docs.description.story` de uma frase quando o
   exemplo ensina algo.
7. Cubra variantes, carregando, desabilitado (com o motivo), destrutivo com
   confirmação e celular (`globals: { viewport: { value: "celular", isRotated: false } }`);
   componente com dados cobre também vazio e erro.
8. Ícones do `lucide-react` com `aria-hidden`; rótulo com um verbo; dados
   fictícios, sem métrica inventada.
9. Callback dentro de objeto de config não sobrevive à edição pelo painel de
   controles (serializa em JSON). Props herdadas do Base UI ficam fora dos
   `argTypes`, ou entram com `control: false`.
10. O ID no Storybook vira ASCII na URL do iframe
    (`ações-button--só-ícone` vira `a%C3%A7%C3%B5es-button--so-icone`).

## Site de docs

O site (`apps/docs`) é a documentação pública: React Router com
pré-renderização (um HTML por rota), busca pelo Pagefind e publicação no
Pages pelo `pages.yml`. A bancada (`apps/storybook`) fica para os estados e
os testes das stories; o site é onde mora o guia.

- **Conteúdo** em `content/<idioma>/<seção>/`. Texto corrido é MDX, com
  frontmatter `title`, `description`, `section` e `order`. Página de
  componente é `componentes/<slug>.doc.tsx`, com `defineComponentDoc`; família
  de primitivos é `primitivos/<slug>.doc.ts`, com `definePrimitiveFamily`. O
  menu lê `name`, `slug`, `category`, `summary`, `title` e o `name` de cada
  membro (`members[].name`) do código sem rodá-lo: todos são texto literal.
- **Molde da página** (`app/doc/define.ts`). Toda página de componente leva
  `thumbnail` (e `thumbnailScale`, opcional): a peça viva que o catálogo
  desenha em HTML estático no build, inerte; página sem ela, ou com um `<a>`
  ou um `<h1>` nela, reprova o build (sem `href`; título por
  `slots.title`). `members` são as peças agrupadas, um `###` cada e também
  listadas em `api`, com `thumbnail` própria ou a da página; `related` é o
  "Veja também". Casca no Uso usa `usage` em objeto literal, com
  `usage.layout: "app"` (texto literal) e `usage.codeProps` (as props fixas
  do preview, em código); esse Uso desenha no iframe de `/_uso/<slug>`, com
  os valores dos controles por `postMessage`. Nenhum Uso ou Anatomia
  desenha um segundo `<h1>`, e a Anatomia da casca não desenha um segundo
  `main` nem link de pular: a `Page` ali usa `slots.title`, e a casca vira
  uma grade de regiões em `div`.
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
  cobre o render, não os efeitos nem os eventos.
- **Textos da interface** em `app/i18n/<idioma>.ts`; nada fixo no componente
  do site.
- **Categorias** em `componentCategories` (`app/catalog/categories.ts`): peça
  pública nova sem categoria reprova o build, e a categoria da página tem de
  ser a mesma do mapa.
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
   `thumbnail`, o playground (`usage`), as peças da `api` (e os `members`), a
   anatomia, o guia com os exemplos e o `related`.
4. Veja em `make docs:up` (claro e escuro, 390, 820 e 1440) e rode
   `make code:verify` e `make docs:build`; mexeu numa jornada, também
   `make test:docs`.

## Storybook e skills

As 4 skills ficam em `.claude/skills/`. Cada uma manda imprimir o texto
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
   Antes de terminar, a suíte inteira: `make test:stories`.
4. Depois de uma mudança visível, avise a pessoa da skill `/ui-review`: "Use a
   skill /ui-review para ver no Storybook os componentes que mudaram".

### Página de revisão de UI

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

## Testes

`docs/testing-policy.md` é a régua na escrita e na revisão: o que testar, o
que é proibido e a pirâmide da lib. Bug corrigido leva o teste que o
reproduz, visto falhar antes.

## Commits, changesets e release

- Commits em pt-BR, no formato `tipo(escopo) descrição`, até 72 caracteres,
  sem atribuição de coautoria. `git add` por caminho; nunca `--no-verify`.
- Depois da primeira publicação, todo PR que muda `packages/reactify` leva um
  changeset (Changesets). Sem node no host, crie-o com `make release:changeset`
  (interativo, em container). Até lá não há versão a contar: o
  `gate:changeset` fica fora do `gate:full` e se religa na publicação.
- `make setup:hooks` liga os hooks: o `pre-commit` confere a formatação dos staged
  (sem reescrever: se algum precisar, aborta e pede `make fmt-file FILE=…` e um
  novo stage) e roda o lint; o `commit-msg` passa a mensagem pelo gate de
  termos; o `pre-push` roda `make gate:full`.
- Não há CI: o `ci.yml` e o `changeset-check.yml` só rodam com a variável
  `CI_ENABLED` em `true` (desligada; o dono não tem orçamento de Actions). O
  gate é o `make gate:full` local, no `pre-push`.
- A publicação inicial no npm é manual, do dono, uma vez:
  `NPM_TOKEN=<token> make release:npm-bootstrap` (em container, sem `~/.ssh`). O script
  não faz fetch, tag nem push: rode `git fetch origin main` no host antes, e ele
  imprime os comandos da tag para o host no fim. Depois o `release.yml` assume.
  Ao publicar pela primeira vez, volte `gate:changeset` ao `GATE_STEPS` do
  `Makefile`. Os 15 changesets em `.changeset/` são de antes da pausa da
  regra: o primeiro CHANGELOG não lista o que veio depois (como a saída do
  `FormBody` da API pública).
- O `release.yml` e o `pages.yml` só rodam com as variáveis do repositório
  `RELEASE_ENABLED` e `PAGES_ENABLED` em `true`: o dono liga cada uma quando
  publicar.
- Termo proibido em texto público é barrado por `make gate:forbidden` (e, na
  mensagem de commit, pelo hook `commit-msg`).

## Extração do monorepo de origem

O histórico do pacote vem do monorepo de origem, extraído por
`scripts/extract-from-monorepo.sh <ref> <destino> --source <caminho>`: clone
novo, `git filter-repo` (versão fixa) num container descartável, limpeza dos
termos proibidos e das linhas `Co-authored-by:` das mensagens. O trabalho fica
num diretório temporário, apagado na saída; com `--force`, o destino só é
trocado depois de o filtro dar certo. É reaplicável: depois de o monorepo de origem mudar, rode de novo e
reaplique os commits daqui com `git rebase --onto <base-nova> <base-velha>`.
A origem nunca é alterada pelo script.
