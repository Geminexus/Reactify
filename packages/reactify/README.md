# @geminexus/reactify

Kit de UI genérico para React: componentes, tema e vitrine, prontos para
qualquer app. Só depende de pacotes npm, nunca de rota, API ou domínio de quem
o usa.

O nome `@geminexus/reactify` é provisório: o pacote vai ganhar repositório e
nome próprios. Até lá, o nome aparece só no `package.json`, na instalação e nos
caminhos de import.

Comandos pela raiz do monorepo (nunca de dentro do pacote):

- `make kit:docs`: sobe a vitrine (Storybook) em <http://localhost:16006>;
- `make kit:build`: gera a vitrine estática (`storybook-static/`);
- `make kit:css`: gera o CSS compilado (`dist/styles.css`, fora do git);
- `make kit:test-stories`: roda as stories como testes (render, `play` e a11y) no
  Chromium, nos temas claro e escuro;
- `make kit:tools ARGS="docs list"`: ferramentas de agente do Storybook
  (`storybook tools`) num container;
- `make kit:skills ARGS="component-docs"`: imprime o texto de uma skill de
  agente do Storybook;
- `make test:unit WS=ui-kit` e `make code:verify`.

## Instalação no monorepo

O pacote é um workspace do pnpm. Quem o usa declara a dependência e instala
pela raiz (`make deps:install`):

```json
{ "dependencies": { "@geminexus/reactify": "workspace:*" } }
```

Não há build de JS: o pacote publica o TypeScript-fonte pelos subcaminhos de
`exports`, e o consumidor precisa de um bundler que compile TS (Vite, por
exemplo). Os subcaminhos são `.`, `./components/*`, `./helpers` (os
utilitários públicos), os nove `lib` de setup (`./lib/kit-provider`,
`./lib/kit-defaults`, `./lib/theme`, `./lib/messages`, `./lib/messages/en-US`,
`./lib/icons`, `./lib/customization`, `./lib/data-state` e
`./lib/highlighter`), `./foundations/*`, `./primitives/*`, `./styles/*.css` e
`./storybook/*` (os blocos da vitrine, para o Storybook do consumidor).

```tsx
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { cn, rules } from "@geminexus/reactify/helpers";
```

`cn`, as máscaras e regras de validação, o mapa de erros, as funções de
formatação, `useFormat` e os helpers de breakpoint saem só por `helpers`. A
lista e um exemplo de cada estão na vitrine, **Fundamentos/Utilitários**
(`src/docs/utilitarios.mdx`).

O TypeScript não completa extensão em alvo de `exports`, então o consumidor
espelha os subcaminhos TS em `compilerOptions.paths` do `tsconfig.json` dele.

## Estilo

### Com Tailwind 4 (a forma principal)

O consumidor importa o Tailwind, aponta um `@source` para o código do kit,
carrega as fontes e importa o tema. Exemplo de CSS de entrada de um app em
`app/src/styles.css`, num monorepo com o kit em `packages/ui-kit/`:

```css
@import "tailwindcss" source(none);
@source "../src";
@source "../../packages/ui-kit/src";
@source not "../../packages/ui-kit/src/**/*.stories.tsx";
@source not "../../packages/ui-kit/src/**/*.test.{ts,tsx}";
@source not "../../packages/ui-kit/src/docs";
@import "@fontsource-variable/public-sans";
@import "@fontsource-variable/jetbrains-mono";
@import "@geminexus/reactify/styles/theme.css";
```

- O `@source` do kit é obrigatório: sem ele o Tailwind não vê as classes dos
  componentes, e eles saem sem estilo. O caminho é relativo ao CSS do consumidor.
  Os `@source not` tiram da varredura as stories, os testes e as páginas da
  vitrine (`src/docs`), que não vão para a página do consumidor.
- `styles/theme.css` traz as variantes `data-*` do `shadcn/tailwind.css`
  (`data-open:`, `data-checked:`… de que os primitivos do Base UI dependem), o
  `tw-animate-css`, os tokens (`foundations/tokens.css`: cor, tipografia, raio,
  sombra e movimento) e os utilitários de movimento (`foundations/motion.css`).
- As fontes (Public Sans e JetBrains Mono, pelos pacotes
  `@fontsource-variable/*`, instalados no consumidor) ficam fora do tema: sem
  elas o texto cai na fonte do sistema.
- O tema vai como classe no `<html>` (`.dark` ou `.light`; sem classe, claro),
  aplicada pelo `KitProvider` (`theme`, `useTheme`, `ThemeScope` em
  `lib/theme.tsx`). Receita sem piscar e tema próprio: Fundamentos/Tema na
  vitrine.

### Sem Tailwind: CSS compilado

`make kit:css` gera `packages/ui-kit/dist/styles.css`, já com os tokens e só as
classes que o código do kit usa. Serve para quem não usa Tailwind: importe o
arquivo uma vez na página, com as duas fontes (os mesmos
`@fontsource-variable/*`), que o compilado não traz.

Quem usa Tailwind **não** importa o compilado: ele traz um Tailwind próprio
(preflight, utilitários, `@theme`) que colide com o do consumidor. Use o tema e
o `@source` da seção anterior.

## `KitProvider`: a fronteira com o app

Duas peças vão uma vez só, na raiz do app consumidor (o componente que monta
a casca, acima das rotas):

- `<Toaster />` (`components/feedback/toast`): o host dos toasts do `toast.*`.
- `<KitProvider>` (`lib/kit-provider.tsx`):
  - monta o host do `confirm()` (`components/feedback/confirm-dialog`), que
    abre o `Dialog` do kit. Sem provider, `confirm()` rejeita explícito;
    não monte outro host.
  - `messages`: troca qualquer texto embutido (`KitMessages`, em
    `lib/messages.ts`); o que não vier fica no padrão pt-BR. Para o kit
    inteiro em inglês, passe `enUSMessages` (`lib/messages/en-US`), que traz
    todas as chaves.
  - `locale`: o locale de toda a formatação do kit; padrão `"pt-BR"`. Seguem
    o `locale` os números, a moeda, as datas e os tamanhos (na DataTable, na
    Metric, nas pílulas de filtro e nos campos), a ordenação de texto da
    DataTable, as mensagens de validação e os campos de data (o formato da
    data digitada e o idioma do calendário). O calendário conhece pt-BR,
    pt-PT, en-US, en e es; outro locale faz o campo de data falhar ao montar.
    O `locale` não troca os textos: esses vêm de `messages`.
  - `currency`: a moeda (código ISO 4217) do formato `currency` dos números
    e o padrão do campo de moeda; padrão `"BRL"`. Código inválido lança erro
    ao formatar.
  - `linkRenderer`: o único tipo de link do kit,
    `LinkRenderer = (href, children, props) => ReactElement`. Espalhar `props`
    (classe, `aria-current`, `aria-label`, `data-testid`, `tabIndex`) no
    `Link` do router é obrigatório; devolva um elemento só. Drawer,
    BottomNav, List, Breadcrumbs e as ações com `href` (ActionBar,
    ActionMenu, CommandPalette) desenham o link por ele.
  - `defaults`: padrões por componente (`KitDefaults`, em
    `lib/kit-defaults.tsx`): `global` (só o vocabulário comum: `variant`,
    `density`, `rounded`) e uma chave por componente, que aceita as props de
    vocabulário dele, as configuráveis (`Tooltip.delay`, `CodeBlock.theme`),
    `className`, `classNames` e, onde há, `slots`
    (`{ Button: { variant: "tonal" }, Card: { classNames: { title: "…" } } }`).
    Para uma subárvore, `<KitDefaults value={…}>`, que aninha. Nas props e nos
    `slots`, vence a instância, depois o `KitDefaults` mais interno, os
    externos, o provider e o padrão do componente; `className` e `classNames`
    somam, de fora para dentro, e no conflito vence o mais interno. Só os
    `defaults` do provider da raiz chegam ao `confirm()`. A precedência
    completa e os exemplos estão na vitrine, Fundamentos/Customização e
    Fundamentos/Padrões.
  - `icons`: troca os ícones que o kit desenha por conta própria, por papel
    (`KitIcons`, em `lib/icons.tsx`: `close`, `check`, `loading`, `prev`…);
    o que não vier fica no padrão (lucide). O valor é um elemento de
    qualquer biblioteca que desenhe um `<svg>` (fonte de ícones não se
    dimensiona). O tamanho é decisão do kit, que dimensiona o `<svg>` por
    CSS em cada lugar: passe o ícone sem tamanho, porque um `size-*` ou
    `width` próprio é ignorado em alguns lugares e vence em outros. Passe um
    objeto estável (constante de módulo ou `useMemo`): um objeto novo a cada
    render recria o contexto do kit e redesenha tudo que o lê. Os primitivos
    que desenham ícone próprio também leem daqui. A tabela das chaves está
    na vitrine, Fundamentos/Ícones do kit.

O kit funciona sem provider: textos em pt-BR e `<a href>` comum, que recarrega
a página.

```tsx
<KitProvider
  linkRenderer={(href, children, props) => (
    <Link to={href} {...props}>
      {children}
    </Link>
  )}
>
  {app}
</KitProvider>
```

## Dados: `DataState`

List, DataTable e QueryState recebem o estado da busca como `DataState`
(`lib/data-state.ts`: `status`, `data`, `error`, `isFetching`, `refetch`), sem
depender da biblioteca que busca. O app consumidor adapta a query dele a esse
formato. Com o TanStack Query, um `toDataState` do app mapeia `status`,
`data`, `error`, `isFetching` e `refetch` da query:

```tsx
const orders = useOrders();

<QueryState query={toDataState(orders)} empty={{ title: "Nenhum pedido ainda" }}>
  {(data) => <OrderList orders={data} />}
</QueryState>;
```

## Formulário: o que bloqueia o envio

`FormBuilder` e `FormDialog` validam com o schema zod do consumidor
(`useFormController`). Além das regras do schema, dois casos seguram o envio:

- **Data em digitação:** o campo de data põe um `Date` inválido no valor
  enquanto o texto não é uma data aceita. Quem barra é o `z.date()` do schema;
  um schema sem `z.date()` na chave deixa a data inválida passar.
- **Arquivo:** enquanto um arquivo do valor está enviando, ou teve o envio
  falho, o campo de arquivo tem erro e o envio não sai.

O detalhe fica no TSDoc de `useFormController`.

## Vocabulário de props

Os componentes falam a mesma língua de props, onde fizer sentido: `variant`
(`flat`, `tonal`, `outlined`, `text`, `plain`; estilo, nunca papel), `color`
(um tom do kit ou cor CSS livre), `density`, `rounded`, `loading`,
`prependIcon`/`appendIcon`, `disabled`/`readonly`. Tipos e resolvedores
(`surfaceProps`, `densityClass`, `roundedClass`) ficam em
`foundations/vocabulary.ts`; a tabela completa, os tons e as escalas de
densidade estão na página **Fundamentos/Vocabulário** da vitrine
(`src/docs/vocabulario.mdx`).

```tsx
<Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
  Criar pedido
</Button>
```

Toda prop de ícone recebe um `ReactNode` (`icon={<PlayIcon />}`), de qualquer
biblioteca; o kit dimensiona o ícone por CSS.

## Composição com `render`

As peças feitas sobre o Base UI aceitam `render`, que troca o elemento
desenhado sem perder comportamento nem visual: o Button que navega é
`<Button nativeButton={false} render={<Link to="/pedidos" />}>`. Use `render`
para mudar a tag ou pôr uma peça dentro de outra, nunca para mudar o visual.
Exemplos na página **Fundamentos/Composição** da vitrine
(`src/docs/composicao.mdx`).

## Customização em camadas

Da mais ampla à mais local: tema (tokens, `theme`, `ThemeScope`,
`[data-theme]`), tipografia (`--font-*`), padrões (`defaults`, `KitDefaults`,
`data-density`, com props, configuráveis, `className`, `classNames` e
`slots`), props do vocabulário, `className` e `render`, classes por parte
(`classNames`), conteúdo por parte (`slots`: a confirmação, o Markdown, os
textos da DataTable, o resumo da Pagination, o separador do Breadcrumbs, a
bolinha e o texto (`content`) do Stepper e o botão e o painel (`button`,
`panel`) dos filtros), ícones
(`icons`, inclusive `filter`, `first`, `last` e `separator`) e primitivos.
Escolha a camada de cima para baixo e pare na primeira que resolve. As
camadas, a precedência, a tabela de partes de cada componente, os slots (e a
exceção do Markdown), o setup completo de um app, a troca de fonte em 3
passos e as receitas de preset (objeto `KitProviderProps`) e de alias
(composição) estão na página **Fundamentos/Customização** da vitrine
(`src/docs/customizacao.mdx`), a primeira de Fundamentos.

## Organização

- `components/<seção>/`: a API do kit, agrupada pelas seções da vitrine
  (Ações, Formulário, Dados…). Cada componente tem pasta própria, com o
  código, a story e, quando há lógica, o teste.
- `primitives/`: peças básicas sobre `@base-ui/react` (e `cmdk`, `sonner`,
  `react-day-picker`), de que os componentes são feitos. São API pública, pelo
  subcaminho `@geminexus/reactify/primitives/<nome>`: o material e a saída
  para quem não quer o componente pronto (uma estrutura própria, um controle
  fora de formulário). O vocabulário de props (`variant`, `color`, `density`,
  `rounded`) vale para `components`, não para os primitivos, que têm as
  variantes deles; tokens, tema, `icons` e `className` valem para os dois.
  Cada primitivo diz no TSDoc o que é e qual componente preferir; a lista com
  um exemplo de cada está na vitrine, **Fundamentos/Primitivos**.
- `foundations/`: tokens (`tokens.css`), tipografia, contraste, movimento e
  vocabulário.
- `styles/theme.css`: o tema para quem usa Tailwind.
- `hooks/` e `lib/`: utilitários que o kit usa (`cn`, destaque de código,
  `useIsMobile`, os formatadores de `lib/format.ts`, o `KitProvider` e o
  `DataState`). A fronteira pública dos helpers é `src/helpers.ts`
  (`@geminexus/reactify/helpers`), mais os `lib/…` de setup listados em "Uso";
  o resto de `hooks/` e `lib/` é interno.
- `docs/`: as páginas de Fundamentos da vitrine.

A vitrine documenta cada componente (quando usar, quando não usar), com um
`Playground` de todos os controles e exemplos por estado. Antes de criar uma
peça nova, procure na vitrine.

Cor, tipografia, raio, sombra e movimento vêm dos tokens de
`foundations/tokens.css`. Não escreva valor solto no componente: use o papel
(`text-body`, `bg-primary`, durações de `foundations/motion.ts`).
Todo par texto/fundo passa AA nos temas claro e escuro; números, valores e
duração usam `tabular-nums`; fonte mono só em código e identificadores.

### Formatação e texto cortado

- Número, moeda, data, tamanho de arquivo, contagem e ordem de texto saem das
  funções de formatação de `@geminexus/reactify/helpers` (no kit, a fonte é
  `lib/format.ts`). Componente não cria o próprio `Intl.*`.
- Nos componentes, use `useFormat()` (de `helpers`): ele entrega
  `formatNumber`, `formatDate`, `formatCount`, `formatBytes` e `compareText`
  já ligados ao `locale` e à `currency` do `KitProvider`.
- As funções puras de `helpers` recebem o locale como argumento, sem
  padrão: `formatNumber(formato, valor, { locale, currency })`,
  `formatDate(valor, "date" | "datetime" | "time", locale)`,
  `formatCount(valor, locale)`, `formatBytes(bytes, locale)` e
  `compareText(a, b, locale)` (ordem do `Intl.Collator`, sem caixa nem
  acento, números na ordem natural).
- Formatos de número: `integer`, `currency` (a moeda dada, com as casas
  dela; sem moeda, lança erro), `duration` (milissegundos) e `compact`
  (contagem exata abaixo de 10 mil e compacta acima, como "48,2 mil").
- Texto de uma linha que pode não caber usa o `TruncatedText`
  (`components/content/truncated-text`), que abre o texto inteiro num tooltip
  no mouse e no foco. `title` nativo não serve: não abre no teclado nem no toque.

### Qual Button e qual `cn`

- Código novo e componentes do kit usam o Button de `components/actions`
  (vocabulário, `loading`, sucesso). O `primitives/button` é o primitivo, com
  as variantes dos primitivos (`default`, `outline`, `ghost`…): atende os
  outros primitivos e quem precisa só da caixa clicável. Diálogo e diálogo
  de alerta já usam o Button do kit nos botões de ação e de fechar.
- `cn` vem de `@geminexus/reactify/helpers` (dentro do kit, de `lib/utils`), nunca do pacote `cn` direto (o lint barra).
  O `cn` padrão lê a escala por papel (`text-ui`, `text-title`…) como cor e
  descarta `text-foreground` e afins no merge; o do kit conhece a escala.
  Primitivo novo trazido pelo `shadcn add` chega com `from "cn"`: troque o
  import antes de commitar.

## Como adicionar um componente

1. Crie `src/components/<seção>/<nome>/<nome>.tsx` e `<nome>.stories.tsx`. A
   seção segue a vitrine; se a peça é só um bloco de construção, vai em `primitives/`.
2. Construa sobre `@base-ui/react`. Imports só relativos, dentro do kit, e de pacotes npm.
3. Customização no formato único: `className` na raiz e, para as partes de
   dentro, `export const <nome>Parts = [...] as const`, o tipo
   `<Nome>Part = (typeof <nome>Parts)[number]` e
   `classNames?: ClassNames<<Nome>Part>` (de `lib/customization`), cada parte
   com `cn(base, classNames?.<parte>)`. Conteúdo trocável por parte vai em
   `slots` com `renderSlot`. Ponha a chave em `KitComponentDefaults`
   (`lib/kit-defaults.tsx`), com as props de vocabulário, as configuráveis e
   as chaves de customização que a peça tem, e leia as props por
   `useKitDefaults("<Nome>", props)`. A lista de partes entra em `partsByKey`
   (`src/docs/parts-table.tsx`), que alimenta a tabela da página
   Customização; chave nova sem linha ali não compila.
4. Escreva a story pelo padrão abaixo, com uma story `Customizado` que usa
   `classNames` em pelo menos duas partes.
5. Componente com lógica ganha um `<nome>.test.tsx` ao lado, que testa
   comportamento por role e nome acessível. A story também roda como teste
   (render, `play` e a11y), mas não substitui o teste unitário.
6. Rode `make code:verify`, `make kit:test-stories` e `make kit:build`.

### Padrão de story

1. CSF 4: `import preview from "<relativo>/.storybook/preview";`,
   `const meta = preview.meta({ ... });` e cada story como
   `export const Nome = meta.story({ ... });`. Arg que não é prop da peça entra
   tipado por `preview.type<{ args: { ... } }>().meta({ ... })`.
2. `title: "<Seção>/<Componente>"`, com a seção da vitrine, e `component: X`.
3. `args` completos, com valores realistas de domínio genérico (pedidos,
   clientes, produtos, faturas, tarefas), e
   `argTypes` para toda prop:
   - `control` (`inline-radio` para união fechada; `object` para config; `false` para `render`);
   - `description` em pt-BR;
   - `table.defaultValue` quando houver padrão;
   - callbacks como `{ action: "..." }` ou `fn()` de `storybook/test`.
4. `parameters.docs.description.component`: uma linha de propósito e depois os
   blocos **Quando usar** e **Quando não usar**, em listas markdown. Peça com
   variantes visuais ganha `docs.page` com o quadro de variantes e estados logo
   abaixo do propósito; aí a linha de propósito vai para `docs.subtitle`
   (modelo: `button.stories.tsx`).
5. A primeira story exportada é `Playground`, com todos os controles. Se uma
   combinação exige outra prop (por exemplo `size="icon"` e `aria-label`), o
   `render` do Playground a deriva.
6. Depois vêm os exemplos como stories objeto: `name` em pt-BR com acento
   (`name: "Só ícone"`), export em ASCII (`SoIcone`) e, quando o exemplo
   ensina algo, `parameters.docs.description.story` de uma frase.
7. Cubra os estados: variantes, carregando, desabilitado (com o motivo, se a
   peça tiver), destrutivo com confirmação e celular. Componente com dados cobre
   também vazio e erro.
8. Celular: `globals: { viewport: { value: "celular", isRotated: false } }`
   (Celular 390 do `preview.tsx`).
9. Ícones do `lucide-react` com `aria-hidden`; rótulo com um verbo; dados
   fictícios, sem métrica inventada.
10. Callback dentro de objeto de config (`fn()` num `ActionConfig`) não
    sobrevive à edição pelo painel de controles, que serializa em JSON: o exemplo
    funciona, mas o objeto editado perde a ação.
11. Props herdadas do Base UI ficam fora dos `argTypes`, ou entram com
    `control: false` (`render`).
12. O ID no Storybook vira ASCII na URL do iframe
    (`ações-button--só-ícone` → `a%C3%A7%C3%B5es-button--so-icone`).

## Regra de isolamento

O kit só importa de si mesmo, por caminho relativo, e de pacotes npm. Nada de
`@/` (alias do app), de `@/lib`, `@/components` nem de contrato de API, e
nenhum `../` que saia de `packages/ui-kit`. A regra está no
`eslint.config.js` do pacote e é aplicada por `make code:verify`.

Se o kit precisa de algo do app, o app passa por props: o kit não busca.
