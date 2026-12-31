# AGENTS.md — Reactify (desenvolvimento do kit)

Instruções para quem desenvolve o kit. O `CLAUDE.md` só importa este arquivo:
edite aqui. O guia de quem **usa** o pacote é
`packages/reactify/AGENTS.md` (vai no tarball publicado).

O Reactify é um kit de UI genérico para React (`@geminexus/reactify`):
componentes, tema e vitrine, prontos para qualquer app. Só depende de pacotes
npm, nunca de rota, API ou domínio de quem o usa.

Este arquivo traz só o que vale em toda tarefa. O resto mora em guias sob
demanda: **leia o guia antes de mexer na área dele**.

| Ao mexer em                                               | Leia                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| Componente novo ou mudado, stories                        | [`docs/agents/componente-novo.md`](docs/agents/componente-novo.md) |
| `apps/docs` (páginas, exemplos, infra do site)            | [`docs/agents/site-de-docs.md`](docs/agents/site-de-docs.md)       |
| Bancada, skills do Storybook, página de revisão de UI     | [`docs/agents/storybook.md`](docs/agents/storybook.md)             |
| Scripts da raiz, hooks, changeset, publicação, reextração | [`docs/agents/release.md`](docs/agents/release.md)                 |
| Testes (o que testar e o que é proibido)                  | [`docs/testing-policy.md`](docs/testing-policy.md)                 |
| Primitivos, cópia do shadcn, atualizar o shadcn           | skill `shadcn-sync` e a última seção de `componente-novo.md`       |

## Mapa do repositório

- `packages/reactify/`: o pacote publicado (`src/`, `package.json`,
  `README.md`, `AGENTS.md` do consumidor, `LICENSE`, `CHANGELOG.md`); fora do
  tarball, `DESIGN.md` (sistema visual) e `PRODUCT.md` (produto).
- `apps/docs/`: o site de docs (React Router com pré-renderização):
  `content/<idioma>/`, `examples/`, `app/`, `scripts/` (API) e `e2e/`.
- `apps/storybook/`: a bancada de estados (Storybook 11): `.storybook/` e
  `stories/<seção>/`.
- `apps/playground/`: app consumidor que resolve o pacote só pelo `exports`
  do `dist`.
- `.claude/`: agentes `impeccable-*`, hooks (formatam o arquivo editado e
  rodam `make check:fast` ao encerrar o turno, se a sessão alterou código) e
  as skills (lista gerada de `.claude/skills/` pelo `make docs:refs`):

<!-- gerado:skills -->

  `component-docs`, `diagnosticar`, `git-commit`, `git-workflow`, `impeccable`, `playwright-cli`, `release`, `shadcn-sync`, `tdd`, `test-stories`, `ui-review`, `vercel-react-best-practices`, `write-stories`

<!-- /gerado -->

- `docs/`: `testing-policy.md` e os guias de `docs/agents/`.
- `CONTRIBUTING.md`, `.github/`, `docker/` (imagem de ferramentas),
  `scripts/` (scripts da raiz) e o `Makefile` (a porta única de trabalho).

Dentro de `packages/reactify/src/`: `components/<seção>/<nome>/` (a API do
kit, com o componente e, quando há lógica, o teste), `primitives/`
(a camada do kit sobre o shadcn, API pública), `vendor/shadcn/` (a cópia
do shadcn que ela reexporta, gerada pelo `make primitives:sync`; não se
edita), `foundations/` (tokens, tipografia, contraste, movimento,
vocabulário), `styles/theme.css`, `lib/` e
`hooks/` (internos, exceto o que `helpers.ts` e os `lib/…` de setup expõem),
`storybook/` (blocos da vitrine para o Storybook do consumidor) e `test/`
(utilitários de teste). As stories ficam em `apps/storybook/stories/<seção>/`;
a tabela de partes (`partsByKey`) mora em `apps/docs/app/api/parts.ts`.

## Comandos

**O que roda o projeto vai em container, pelo `make`, na raiz**: node, pnpm,
testes, build, lint, scripts. Não há node, pnpm nem python no host, de
propósito. Comando de shell comum fica livre no host: ler e procurar (`cat`,
`head`, `tail`, `grep`, `sed -n`, `awk`, `ls`, `find`, `wc`, `diff`), além de
`git`, `gh`, `curl`, `docker` e o launcher da `impeccable`. Nunca rode `make`
de dentro de um pacote.

Os alvos seguem o formato `escopo:ação`; `make help` lista todos. Os do dia a
dia:

- `make check:fast` (o ciclo de cada edição, ~10 s: formata o que mudou e roda
  lint, tipos, `docs:check` e os testes do que não foi commitado; `REF=origin/main`
  cobre a branch; `PATHS="a b/"` restringe formato, lint, erros de tipo e
  testes aos seus caminhos, o modo de **subagente** que divide a árvore com
  outro), `make fmt:changed`, `make code:verify` (formatação, lint e
  tipos de tudo), `make test:changed`
  (unitários do que o diff não commitado afeta; `REF=origin/main` cobre a
  branch), `make test:unit`.
- `make storybook:up` (bancada em http://localhost:16106),
  `make storybook:tools ARGS="test run --changed"`, `make test:stories`,
  `make storybook:browser BROWSER=firefox ARGS="stories/data"` (as stories no
  Firefox ou no WebKit, sob pedido; o gate roda só o Chromium).
- `make docs:up` (site em http://localhost:16108), `make docs:build`,
  `make test:docs` (build do site e as jornadas e2e; reprova o guia do
  agente fora de sincronia), `make docs:agent-guide` (regrava o guia do
  agente, gerado das páginas de componente, no `AGENTS.md` do pacote).
- `make code:build`, `make test:exports`, `make test:pack`,
  `make test:types-consumer` (a fronteira do pacote).
- **Ver a tela** (sem escrever script): `make docs:shots PAGES="/componentes/page"`
  captura cada página em 390/820/1440, claro e escuro, em `.cache/shots/`,
  com os exemplos em iframe carregados e a página longa também cortada em
  telas (`…-p1.png`), e lista página vazia, rolagem lateral, rolagem dupla,
  conteúdo cortado em silêncio, área que rola na horizontal sem sinal
  (sem esmaecimento, barra nem botão), miniatura do catálogo que estoura o
  quadro, contêiner (`@container`) encolhido sem largura (também dentro dos
  exemplos) e erro de console. Antes, espera o site
  responder estável (`WAIT`, padrão 90 s); `KIT_SIZE=x-large` grava o tamanho da
  interface antes da página abrir (o degrau entra no nome do arquivo);
  `STATIC=1` captura sobre o build
  estático, sem o dev (a verificação de fim de task, ~1 min); `make browser:cli ARGS="…"` é o
  navegador de agente para clicar, ler o snapshot e o console (skill
  `playwright-cli`; `make browser:down` no fim).
- `make gate:forbidden` (termo proibido), `make gate:secrets` (segredo no
  histórico, gitleaks), `make gate:plays` (story com `play`
  removida exige o teste que cobre citado no commit), `make docs:refs` (alvo
  do make e caminho citados nos guias existem; `ARGS=--write` regenera as
  listas geradas), `make gate:full` (o gate completo:
  só no fim do PR, antes do push, com a árvore limpa; não há CI, é este que
  vale). Entre commits, só o afetado (`make test:changed`). O `gate:full`
  verde com a árvore limpa grava o selo `.cache/gate-ok`: o `pre-push` não o
  roda de novo na mesma árvore e, se desde então só mudou `*.md` de texto
  (menos o `packages/reactify/AGENTS.md`), roda o `make gate:light` (termos,
  segredos, changeset e referências). Pulo explícito do dono:
  `GATE_SKIP="motivo" git push`.
- `make fmt-file FILE=<caminho>`, `make repo:shell`, `make repo:status`.
- **Fila e teto de memória.** Os alvos pesados (testes, build, tipos,
  `check:fast`, `docs:shots`, `storybook:tools` com `test`) entram numa fila da
  máquina: no máximo `HEAVY_SLOTS` (padrão 2) ao mesmo tempo, os outros
  esperam (`scripts/heavy-slot.sh`). A fila é da máquina, comum a todos os
  usuários (`/tmp/reactify-heavy-slots`, modo 1777); `HEAVY_WAIT=<s>` dá prazo
  à espera (desiste com o código 75 e diz por quê), e lugar que não abre
  avisa a causa e roda sem fila. Travas de uma pasta da árvore ficam na
  árvore, não no /tmp (o `docs:build` usa `.cache/docs-build.lock`: dois ao
  mesmo tempo esperam um pelo outro). Todo container tem teto de memória
  (`TOOLS_MEMORY`, padrão 8g; o `test:stories`, que chega a ~7,5 GB, tem
  `STORIES_MEMORY`, padrão 10g), inclusive a bancada e o site de dev (o teto
  vale a partir do próximo `make storybook:up`/`docs:up`); o
  `storybook:tools ARGS="test …"` roda sem a bancada e leva o Chromium junto
  ao terminar. Vários agentes na mesma árvore podem rodar
  juntos sem derrubar o host.

Portas: bancada **16106**, playground **16107**, site **16108**. Conflito de
porta é erro: não mude uma em um arquivo só.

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
    `formatCount`, `formatBytes`, `formatPlural` e `compareText` já ligados
    ao `locale` e à `currency` do provider.
  - Texto com contagem escolhe a forma por `formatPlural(contagem, formas,
    locale)` (`#` vira a contagem; a chave `0` vence a categoria), nunca por
    `=== 1`.
  - As funções puras de `helpers` recebem o locale como argumento, sem
    padrão: `formatNumber(formato, valor, { locale, currency })`,
    `formatDate(valor, "date" | "datetime" | "time", locale)`,
    `formatCount(valor, locale)`, `formatBytes(bytes, locale)` e
    `compareText(a, b, locale)` (ordem do `Intl.Collator`, sem caixa nem
    acento, números na ordem natural).
  - Formatos de número: `integer`, `currency` (a moeda dada, com as casas
    dela; sem moeda, lança erro), `duration` (milissegundos) e `compact`
    (contagem exata abaixo de 10 mil e compacta acima, como "48,2 mil").
- **Mecanismos únicos.** Anúncio ao leitor de tela por `useAnnounce` (nunca
  `aria-live` próprio montado junto com o texto), cópia por `useCopy`,
  espera da digitação por `useDebouncedValue`/`useDebouncedCallback`, plural
  por `formatPlural`, tempos que a pessoa percebe em
  `KitDefaults.Timing` e props de subpeça por `slotProps` (`SlotProps`,
  `mergeSlotProps`, de `lib/customization`). Visibilidade na tela por `useInView` (`observeIntersection` interno), nunca `IntersectionObserver` próprio; rolador e rolar ao topo por `useShellGeometry`.
- **Estado que muda com frequência** (rota, aberto/fechado, seleção, hover) fica
  em contexto próprio ou store com seletor, nunca no contexto geral lido por
  muitas peças (`KitContext`, `AppShellContext`): uma mudança pequena não
  renderiza a interface inteira. A rota sai do `useCurrentPath()`, não do
  `useKit()`.
- **Família de dados.** As peças de dados usam os mesmos nomes: `items`,
  `getItemId` e `onItemClick` (e `itemHref` para outra página); "row" fica só
  na parte visual (`row`, `rowClassName`). Peça com busca, ordem ou página no
  cliente usa o motor de dados (`useCollection`, `lib/use-collection.ts`),
  nunca um filtro ou paginação na mão.
- **Breakpoints.** Medida de largura de tela ou de tamanho de elemento usa a
  engine de breakpoints (`useDisplay`, `useBreakpoint`, `useContainerDisplay`,
  `useElementSize`, `useResponsiveValue`, `useElementMeasure`; interno:
  `observeResize`), sem `matchMedia` de `min-width` nem `ResizeObserver`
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
  (`lib/active-path.ts`, público em `helpers`, com o `matchActivePath`); não
  escreva outra regex.
- **Qual Button e qual `cn`.** Código novo usa o Button de `components/actions`;
  `primitives/button` é o primitivo. `cn` vem de `lib/utils` (e de `helpers`
  para o consumidor), nunca do pacote `cn` direto (o lint barra). Primitivo
  do shadcn entra por `make primitives:sync NAMES=<x>`, que já reescreve os
  imports.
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
    estado ou adaptador. Para cada parte visível da peça, cubra os casos
    frequentes: mudar uma instância só (prop no item ou na coluna), todas
    (slot ou `KitDefaults`), acrescentar conteúdo (ícone, dica, selo) e
    trocar o desenho inteiro mantendo o comportamento do kit (slot com
    `renderDefault`). Só o útil, sem prop por detalhe.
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
  (`renderSlot`, `resolvePartClass`, `mergeSlotProps`) moram em
  `lib/customization`, ao lado dos tipos (`ClassNames`, `Slots`), e saem pela raiz e por `./lib/customization`;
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

## Testes

`docs/testing-policy.md` é a régua na escrita e na revisão: o que testar, o
que é proibido e a pirâmide da lib. Bug corrigido leva o teste que o
reproduz, visto falhar antes.

## Commits

Commits em pt-BR, no formato `tipo(escopo) descrição`, até 72 caracteres, sem
atribuição de coautoria; `git add` por caminho; nunca `--no-verify`. Termo
proibido em texto público é barrado por `make gate:forbidden` (e, na mensagem,
pelo hook `commit-msg`). PR que muda `packages/reactify` leva changeset
(`gate:changeset`, no gate); ao fim de uma entrega, o agente pergunta ao dono se
quer lançar (skill `release`). **Mesclar o PR "Version Packages"
(`changeset-release/main`) publica no npm, o que é irreversível**: o agente só
o mescla com o sim explícito do dono, dado na hora; a permissão geral de mesclar
PRs não o cobre. O resto (hooks, release, publicação) está em
[`docs/agents/release.md`](docs/agents/release.md).
