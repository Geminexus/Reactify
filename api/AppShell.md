# AppShell

Casca do app por regiões: `appBar`, `start`, `end`, `footer`, `mobileNav`
e o conteúdo (`children`) no `main#conteudo`, com o link "Pular para o
conteúdo" antes de tudo. A raiz ocupa a altura da tela (`h-dvh`) e só o
`main` rola; por isso ele entra na ordem do Tab (`tabIndex=0`), para rolar
pelo teclado mesmo numa página sem nada focável, e o link de pular também
leva o foco a ele.

O shell guarda o estado das drawers `start` e `end` e o entrega por
contexto (`useAppShell()`): no celular as `Drawer` `start` e `end` viram
temporárias, a `AppBar` mostra o botão que abre a `start` e a `BottomNav`
ganha o "Mais"; no desktop, a `start` guarda um estado por modo (o rail
fixo em `railPinned`, a permanente escondida em `startHidden`, a temporária
aberta em `open`), que o botão da `AppBar` com `menuButton="always"`
alterna. Abaixo do
`mobileBreakpoint` (padrão `md`, 768px) a `mobileNav` aparece e a raiz
expõe a altura dela em `--shell-bottom-inset` (`0px` sem ela), que a raiz
reserva embaixo: o grid inteiro, rodapé incluído, termina acima da
navegação.
Voltar ao desktop fecha as drawers temporárias. No SSR, antes de hidratar,
não há `matchMedia`: `isMobile` é `false` (o layout do desktop, com a
drawer permanente) até o cliente ler a largura.

O `main` expõe a própria altura visível em `--shell-main-height` (medida no
cliente; antes disso a variável não existe), para quem fica preso dentro
dele limitar a altura ao `main` e não à tela: o `SplitLayout` com `sticky`
usa `var(--shell-main-height, 100dvh)`.

Com `scroll="document"`, abaixo do `mobileBreakpoint` quem rola é o
documento: a raiz vira `min-h-dvh`, a região `appBar` fica `sticky` no topo
e `--shell-main-height` passa a ser a tela menos a app bar e a folga da
`mobileNav`. A raiz expõe `--shell-sticky-top` (altura da app bar presa) e
`--shell-sticky-bottom` (a folga da `mobileNav`), `0px` quando o `main`
rola: o cabeçalho preso da `Page`, a `SaveBar`, o rodapé da `DataTable` e o
`SplitLayout` os somam ao próprio `sticky`.

A casca publica a geometria da página no `<html>`: `--shell-top` (a faixa
da região `appBar`) e `--shell-bottom` (o rodapé preso, só com o `main`
rolando, mais a folga da `mobileNav` à vista), cada uma no mínimo a área
segura do aparelho, que portais e o `Toaster` herdam; o `useShellGeometry()`
dá os mesmos números, quem rola e o `scrollToTop`. Uma casca dentro de
outra não publica; entre cascas irmãs vale a última montada, e desmontá-la
devolve a anterior.

O `banner` é uma faixa sob a barra, dentro da mesma região: entra na faixa
que a casca mede (`--shell-top`) e fica presa com a barra.

`layout`, `mobileBreakpoint`, `scroll`, `restoreScroll`, `className` e
`classNames` aceitam padrão pelo `KitDefaults` (chave `AppShell`).

```tsx
import { AppShell } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `appBar` | `ReactNode` | — | A barra do topo (a `AppBar`). |
| `banner` | `ReactNode` | — | Faixa sob a `AppBar`, na largura dela: aviso global (sem conexão, manutenção). Fica na região da barra, presa com ela quando o documento rola, e só existe com conteúdo. Quem anuncia é o conteúdo (o `Alert` `warning` já é `role="alert"`); a caixa não é região viva. No `inset`, o banner é um painel com borda e raio, com o mesmo respiro da barra (4px abaixo dela). Sob uma `AppBar` `floating`, acompanha a pílula (margens laterais, 8px abaixo dela, borda e raio); a variante vem do registro da própria `AppBar`, então no HTML do servidor o ajuste entra só ao hidratar. Cada classe cede ao `classNames.banner` (`"mt-0"` tira o respiro). @example <AppShell banner={online ? null : <Alert tone="warning" density="compact" rounded="none" title="Você está sem conexão." />} /> |
| `start` | `ReactNode` | — | A drawer do início (a `Drawer` com a navegação). No celular, a `Drawer` `location="start"` vira temporária e abre pelo botão da `AppBar`. |
| `end` | `ReactNode` | — | A drawer do fim (detalhes, filtros). No celular, a `Drawer` `location="end"` vira temporária e abre por `setEndOpen(true)` (`useAppShell()`), por exemplo do `endButton` da `AppBar`; no desktop, a de `mode="temporary"` abre pelo mesmo estado. |
| `mobileNav` | `ReactNode` | — | A navegação do celular (a `BottomNav`); só aparece abaixo do `mobileBreakpoint`. |
| `nav` | `NavConfig` | — | A config da navegação, uma vez só: a `Drawer` `start` (sem `children`) e a `BottomNav` sem `nav` própria a leem daqui. Uma `nav` escrita na peça vence. |
| `navItemProps` | `NavItemPropsFn` | — | Props do elemento interativo de cada item da `nav` (o link, o botão do grupo ou da ação), para a `Drawer` e a `BottomNav` que leem a `nav` daqui: pré-carregar a rota no hover, marcar para teste. Um `itemProps` escrito na peça vence. Ver `NavItemPropsFn`. @example <AppShell nav={nav} navItemProps={(item) => ({ onPointerEnter: () => preload(item.id) })} /> |
| `activeId` | `string` | — | `id` do item da página aberta. Sem ele, vale o item da `nav` cujo `href` casa o `currentPath` do `KitProvider`. |
| `footer` | `ReactNode` | — | O rodapé (barra de status). |
| `layout` | `AppShellLayout` | `"appBarFirst"` | Ordem das regiões. Padrão: `appBarFirst`. |
| `variant` | `AppShellVariant` | `"flat"` | Acabamento: `flat` cola as regiões, separadas por filetes; `inset` faz da barra, das drawers e do `main` painéis com borda e raio, a 8px um do outro, sobre um fundo neutro. Abaixo do `mobileBreakpoint`, `inset` vale como `flat`. Padrão: `flat`. |
| `mobileBreakpoint` | `KitBreakpoint` | — | Abaixo deste breakpoint, a tela é de celular. Padrão: o `display.mobileBreakpoint` do `KitProvider` (`md`, 768px). A prop vale só para a casca: o `Dialog` (sheet), o `Sidebar` e o `useDisplay` seguem o `display.mobileBreakpoint` do `KitProvider`. |
| `scroll` | `AppShellScroll` | `"main"` | Quem rola abaixo do `mobileBreakpoint`. `main` (padrão): a raiz fica na altura da tela e só o `main` rola. `document`: a raiz cresce com o conteúdo e o documento rola, para a barra de endereço do navegador recolher; a região `appBar` fica presa no topo (`sticky`) e a folga da `mobileNav` segue na raiz. No desktop nada muda: só o `main` rola. |
| `scrollKey` | `string \| number \| null` | — | Chave da página aberta: quando muda (depois da montagem), o conteúdo volta ao topo (o `main`, ou o documento com `scroll="document"` no celular); no voltar e no avançar do navegador, à posição guardada (`restoreScroll`). Padrão: o caminho do `currentPath` do `KitProvider`, sem `?query` nem `#hash` (paginar, filtrar ou ir a uma âncora não rola; o `currentPath` chegar depois de `undefined` também não). Para rolar por query, passe um `scrollKey` próprio; `null` desliga a rolagem. |
| `restoreScroll` | `boolean` | `true` | Ao voltar ou avançar no histórico do navegador para uma página já vista, o `main` volta à posição em que estava, guardada por `scrollKey`; numa navegação nova, vai ao topo. Com o documento rolando (`scroll="document"` no celular), o voltar e o avançar ficam com o navegador ou o roteador, e só a navegação nova vai ao topo. `false`: toda troca de `scrollKey` vai ao topo, como antes. `scrollKey={null}` segue desligando tudo. A troca é sempre instantânea (ignora o `scroll-behavior: smooth` do app) e feita uma vez: se o conteúdo chega depois e é mais curto naquele instante, a posição fica limitada ao fim dele. As posições vivem enquanto a casca vive: um `AppShell` remontado a cada página perde a restauração. Aceita padrão pelo `KitDefaults` (chave `AppShell`). |
| `className` | `string` | — | Classes extras da raiz. A raiz reserva embaixo a folga da `mobileNav` com `pb-(--shell-bottom-inset)`: um `p-*` ou `pb-*` aqui substitui essa folga. |
| `classNames` | `ClassNames<AppShellPart>` | — | Classes por parte (`appShellParts`); somam às do kit. `classNames.mobileNav` vai na caixa fixa no pé da tela que envolve a `mobileNav`: serve para posição e `z-index` (a `BottomNav` já é `fixed`). |
| `children` | `ReactNode` | — | A página aberta, no `main`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-scroll` (`"main" | "document"`): Quem rola agora: `document` só no celular com `scroll="document"`.
  - `data-layout` (`"appBarFirst" | "drawerFirst"`): A ordem das regiões (`layout`).
  - `data-variant` (`"flat" | "inset"`): O acabamento em vigor: `inset` só no desktop; abaixo do `mobileBreakpoint`, sempre `flat`.
- `classNames.appBar`
  - `data-app-bar-variant` (`"docked" | "floating" | "inset" | "plain"`): A variante resolvida da `AppBar` do kit na região (registrada por ela, depois de hidratar); sem `AppBar` do kit, ausente.
- `classNames.banner`
- `classNames.start`
- `classNames.end`
- `classNames.main`
- `classNames.footer`
- `classNames.mobileNav`
- `classNames.skipLink`

Tipos do kit citados: [AppShellLayout](https://geminexus.github.io/Reactify/api/tipos/AppShellLayout.md), [AppShellPart](https://geminexus.github.io/Reactify/api/tipos/AppShellPart.md), [AppShellScroll](https://geminexus.github.io/Reactify/api/tipos/AppShellScroll.md), [AppShellVariant](https://geminexus.github.io/Reactify/api/tipos/AppShellVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/AppShell.json](https://geminexus.github.io/Reactify/api/AppShell.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
