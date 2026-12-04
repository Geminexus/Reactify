# @geminexus/reactify — guia para agentes

Para quem **usa** o pacote num app. Kit de UI genérico para React 19:
componentes, tema e utilitários.

## Instalação e peers

```sh
pnpm add @geminexus/reactify react react-dom tailwindcss zod
pnpm add @fontsource-variable/public-sans @fontsource-variable/jetbrains-mono
```

Peers: `react` e `react-dom` ^19.2.7, `tailwindcss` ^4 e `zod` ^4 (o schema do
app entra no `FormBuilder`; duas cópias do Zod quebram a validação). Os peers
`storybook`, `@storybook/react-vite` e `@storybook/addon-docs` (^11) são
opcionais: só para `@geminexus/reactify/storybook/*`. O pacote é ESM, e os
tipos servem `moduleResolution` `bundler` e `nodenext`.

## CSS

O pacote não traz CSS de utilitários pronto: o Tailwind do app o gera lendo o
`dist`. No CSS de entrada do app, duas linhas do kit:

```css
@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@fontsource-variable/public-sans";
@import "@fontsource-variable/jetbrains-mono";
```

O `theme.css` já traz o `@source` do `dist`: não escreva caminho de
`node_modules`. A marca é uma variável, `:root { --brand: <cor>; }`, e o kit
deriva dela primária, contorno e foco nos dois temas (um `ThemeScope` dentro
do app segue a mesma marca; para trocá-la numa subárvore, ponha `--brand` no
mesmo elemento da classe do tema, `.light`, `.dark` ou `ThemeScope`). A
derivação usa cor relativa do CSS: Chrome 119, Firefox 128 ou Safari 16.4. O tema vai como classe no `<html>`
(`.dark` ou `.light`; sem classe, claro); `themeScript()` (de
`lib/theme`) no `<head>` aplica a classe gravada antes da primeira pintura, e
`useTheme().toggleTheme()` alterna claro e escuro. As fontes (Public Sans e JetBrains
Mono) ficam fora do tema: sem os dois `@import` delas, o texto usa a fonte do
sistema.

## `KitProvider`

Monte uma vez, na raiz. Ele já monta o `Toaster` (e o host do `confirm()`):
não ponha um `<Toaster />` seu dentro dele.

```tsx
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";

<KitProvider
  locale="pt-BR"
  currency="BRL"
  linkRenderer={linkRenderer} // função estável (useCallback ou fora do componente)
  toaster={{ position: "top-right" }}
>
  {app}
</KitProvider>;
```

Sem o provider o kit funciona (textos pt-BR, `<a href>`), mas `confirm()`
rejeita. Props: `messages` (textos; `enUSMessages` de `lib/messages/en-US`),
`locale`, `currency`, `linkRenderer`, `defaults` (`KitDefaults`), `icons` e
`toaster` (config do `Toaster`; `false` não monta, e aí o app monta o dele).
Objetos inline e iguais não recriam o contexto; função inline sim (passe o
`linkRenderer` e as mensagens-função estáveis). Customização, da mais ampla à mais local: tema, `defaults`,
props de vocabulário (`variant`, `color`, `density`, `rounded`), `className`,
`classNames` (por parte), `slots` (conteúdo por parte) e `icons`.

## Subcaminhos

- `@geminexus/reactify`: a raiz traz os componentes da tabela abaixo, os
  helpers, os módulos de `lib` listados abaixo e os tipos do vocabulário
  (`KitColor`, `KitTone`, `KitVariant`, `KitDensity`, `KitRounded`):
  `import { Button, DataTable, KitProvider } from "@geminexus/reactify"`. O
  bundler descarta o que não é usado (um `Button` pela raiz custa o mesmo que
  pelo subcaminho), e o renderizador de Markdown e o realce de código carregam
  sob demanda. Ficam fora da raiz os primitivos, `storybook/*` e o CSS. Nos
  dois conflitos de nome, a raiz traz o `disabledReason` das ações e o
  `ColSpan` da grade (`Row`/`Col`); os outros seguem nos subcaminhos
  (`shell/nav/nav`, `form/field-types`).
- `@geminexus/reactify/components/<seção>/<nome>/<arquivo>`: ver a tabela.
- `@geminexus/reactify/primitives`: todas as peças básicas (`Button`,
  `Dialog`, `Table`, `Tabs`…) para estrutura própria; prefira o componente
  pronto. Cada uma também em `@geminexus/reactify/primitives/<nome>`.
- `@geminexus/reactify/helpers`: utilitários públicos (abaixo).
- `@geminexus/reactify/lib/<x>`: `kit-provider`, `kit-defaults`, `theme`,
  `messages`, `messages/en-US`, `icons`, `customization`, `data-state`,
  `highlighter`.
- `@geminexus/reactify/foundations/<x>`, `styles/theme.css`, `storybook/<x>`.

## Qual componente usar para quê

Todos saem da raiz (`@geminexus/reactify`). Subcaminho =
`@geminexus/reactify/components/` + o valor da coluna.

| Componente                 | Quando usar                                              | Subcaminho                                   |
| -------------------------- | -------------------------------------------------------- | -------------------------------------------- |
| Button                     | ação clicável (carregando, sucesso)                      | `actions/button/button`                      |
| ActionMenu                 | menu de ações a partir de uma lista de configs           | `actions/action-menu/action-menu`            |
| ActionBar                  | barra de ações de uma página ou painel                   | `actions/action-bar/action-bar`              |
| Card                       | agrupar conteúdo numa superfície                         | `content/card/card`                          |
| Chip                       | estado ou etiqueta curta (inclui `stamp`)                | `content/chip/chip`                          |
| CodeBlock                  | trecho de código com destaque                            | `content/code-block/code-block`              |
| Markdown                   | renderizar texto Markdown                                | `content/markdown/markdown`                  |
| TruncatedText              | texto de uma linha que pode não caber (tooltip)          | `content/truncated-text/truncated-text`      |
| DataTable                  | tabela de dados com ordenação, filtro, seleção           | `data/data-table/data-table`                 |
| TableFilters               | filtros de uma tabela                                    | `data/table-filters`                         |
| List                       | lista de itens, alimentada por um `DataState`            | `data/list/list`                             |
| ListItem                   | um item de lista (mídia, título, descrição, meta, ações) | `data/list/list-item`                        |
| Metric                     | número com rótulo e tendência                            | `data/metric/metric`                         |
| Alert                      | aviso fixo no conteúdo                                   | `feedback/alert/alert`                       |
| confirm                    | confirmar uma ação (promessa; exige `KitProvider`)       | `feedback/confirm-dialog/confirm-dialog`     |
| Progress                   | progresso de uma tarefa                                  | `feedback/progress/progress`                 |
| QueryState                 | carregando, erro e vazio de uma busca                    | `feedback/query-state/query-state`           |
| SaveBar                    | barra de alterações não salvas                           | `feedback/save-bar/save-bar`                 |
| Skeleton                   | placeholder de carregamento                              | `feedback/skeleton/skeleton`                 |
| toast, Toaster             | avisos passageiros                                       | `feedback/toast/toast`                       |
| FormBuilder                | formulário inteiro por config e schema zod               | `form/form-builder`                          |
| FormDialog                 | formulário dentro de um diálogo                          | `form/form-dialog`                           |
| TextField                  | texto de uma linha                                       | `form/fields/text-field`                     |
| TextareaField              | texto longo                                              | `form/fields/textarea-field`                 |
| NumberField                | número                                                   | `form/fields/number-field`                   |
| CurrencyField              | valor em moeda                                           | `form/fields/currency-field`                 |
| SecretField                | senha e segredos                                         | `form/fields/secret-field`                   |
| OtpField                   | código de uso único                                      | `form/fields/otp-field`                      |
| DateField                  | data digitada ou no calendário                           | `form/fields/date-field`                     |
| SelectField                | uma opção de uma lista curta                             | `form/fields/select-field`                   |
| AutocompleteField          | opção buscável de uma lista longa                        | `form/fields/autocomplete-field`             |
| RadioField                 | uma opção, todas visíveis                                | `form/fields/radio-field`                    |
| CheckboxField              | sim ou não, ou várias opções                             | `form/fields/checkbox-field`                 |
| SwitchField                | ligar e desligar                                         | `form/fields/switch-field`                   |
| SliderField                | valor numa faixa                                         | `form/fields/slider-field`                   |
| FileField                  | envio de arquivos                                        | `form/fields/file-field`                     |
| Breadcrumbs                | trilha de onde o usuário está                            | `navigation/breadcrumbs/breadcrumbs`         |
| CommandPalette             | busca e atalhos de ações                                 | `navigation/command-palette/command-palette` |
| Pagination                 | páginas de uma lista                                     | `navigation/pagination/pagination`           |
| Stepper                    | etapas de um fluxo                                       | `navigation/stepper/stepper`                 |
| Tabs                       | alternar painéis da mesma tela                           | `navigation/tabs/tabs`                       |
| Dialog                     | conteúdo modal                                           | `overlay/dialog/dialog`                      |
| Confirmation               | confirmação modal pronta (`confirm`, `discard`)          | `overlay/dialog/confirmation`                |
| Popover                    | conteúdo flutuante preso a um gatilho                    | `overlay/popover/popover`                    |
| Tooltip                    | dica curta no foco ou no mouse                           | `overlay/tooltip/tooltip`                    |
| AppShell                   | casca do app (barra, navegação, conteúdo)                | `shell/app-shell/app-shell`                  |
| AppBar                     | barra superior                                           | `shell/app-bar/app-bar`                      |
| Drawer                     | navegação lateral                                        | `shell/drawer/drawer`                        |
| BottomNav                  | navegação inferior no celular                            | `shell/bottom-nav/bottom-nav`                |
| NavList                    | lista de itens de navegação                              | `shell/nav/nav-list`                         |
| NavItemLabel, NavIconBadge | rótulo e ícone de item de navegação com contagem (selo)  | `shell/nav/nav-badge`                        |
| Page, PageHeader           | página com título e ações                                | `shell/page/page`, `shell/page/page-header`  |
| Row, Col                   | grade de 12 colunas responsiva                           | `shell/row/row`                              |
| Container                  | largura máxima centrada, com calhas laterais             | `shell/row/row`                              |
| SplitLayout                | conteúdo com lateral presa                               | `shell/split-layout/split-layout`            |
| Stack                      | empilhar ou enfileirar com espaço                        | `shell/stack/stack`                          |

## Helpers

`@geminexus/reactify/helpers` (e a raiz) traz: `cn` (classes, ciente da escala do kit;
nunca use o pacote `cn`), `rules`, `applyMask`, `unmask`, `maskPresets`,
`createKitErrorMap`, os formatadores (`formatNumber`, `formatDate`,
`formatBytes`, `formatCount`, `formatMoney`, `compareText`), `useFormat` (já
ligado ao `locale` do provider), `kitBreakpoints`, `breakpointQuery`,
`useMediaQuery` e `listItemPresence`. O resto do pacote que não está nos
subcaminhos acima é interno.

## `useAppShell()`

`@geminexus/reactify/components/shell/app-shell/app-shell-context` exporta
`useAppShell()`: o estado que o `AppShell` compartilha com o que está dentro
dele, ou `null` fora de um `AppShell`. Devolve:

- `isMobile` (abaixo do `mobileBreakpoint`), `hasStart`, `variant` (`flat`
  ou `inset`, já resolvido: `inset` vira `flat` no celular);
- `open` e `setOpen`: a drawer `start` temporária (no celular, onde toda
  `start` vira temporária, e no desktop, com `mode="temporary"`);
- `railPinned` e `setRailPinned`: no desktop, o rail `start` fixo expandido
  (só o rail lê);
- `startHidden` e `setStartHidden`: no desktop, a permanente `start`
  escondida (só a permanente lê);
- `startMode`: o modo da `Drawer` `start` no desktop, que ela registra, e que
  diz qual dos três estados vale agora. Cada modo só lê o próprio estado: a
  troca de corte (`mode={{ base: "rail", xl: "permanent" }}`) não leva o rail
  fixo para a permanente escondida, nem o contrário;
- `hasEnd` (o shell tem região `end`), `endOpen` e `setEndOpen`: no celular a
  `Drawer` `location="end"` vira temporária e abre por `setEndOpen(true)`; no
  desktop a permanente e o rail ficam no grid e só a de `mode="temporary"`
  lê `endOpen`. Trocar de lado do corte fecha a `end`. O botão que a abre é
  do app: passe-o em `endButton` na `AppBar` e chame
  `useAppShell()?.setEndOpen(true)` no clique.

Use para uma peça própria que muda com a casca: um botão que abre a
navegação (confira `isMobile` e `startMode` e alterne `open`, `railPinned`
ou `startHidden`, como o botão de menu da `AppBar`) ou um bloco que some no
celular. A `AppBar` e a `Drawer` já o usam: com `menuButton="always"` na
`AppBar`, o botão de menu aparece em qualquer largura (fora de um `AppShell`
com drawer `start`, ele avisa no console em desenvolvimento). O
`onOpenChange` da `Drawer` avisa também o que o shell abre e fecha. Trate o
`null`: fora do `AppShell` não há estado.

### Rolagem e variáveis CSS do `AppShell`

Por padrão (`scroll="main"`) a raiz fica na altura da tela e só o `main` rola.
Com `scroll="document"`, abaixo do `mobileBreakpoint` quem rola é o
documento (a barra de endereço do navegador recolhe): a raiz cresce com o
conteúdo e a região `appBar` fica `sticky` no topo. No desktop nada muda. A
raiz e o `main` expõem, para peças próprias com `sticky`:

| Variável                          | Modo `main`                                                   | Modo `document` (celular)                                                                             |
| --------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `--shell-bottom-inset`            | folga da `mobileNav` (`0px` sem ela), reservada no pé da raiz | igual                                                                                                 |
| `--shell-sticky-top`              | `0px`                                                         | altura da app bar presa                                                                               |
| `--shell-sticky-bottom`           | `0px`                                                         | folga da `mobileNav`                                                                                  |
| `--shell-main-height` (no `main`) | altura visível do `main` (`clientHeight`, em px)              | tela menos a app bar e a folga: `calc(100dvh - var(--shell-sticky-top) - var(--shell-sticky-bottom))` |

Some `--shell-sticky-top` ao `top` e `--shell-sticky-bottom` ao `bottom` do
seu `sticky` (com fallback `0px` fora do shell); a `Page` com
`stickyHeader`, a `SaveBar`, o rodapé da `DataTable` e o `SplitLayout` já
fazem isso.
