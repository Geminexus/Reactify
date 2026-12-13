# Drawer

Painel lateral do shell: permanente, rail ou temporário, com `header`,
conteúdo (a `nav` ou o `children`) e `footer`. Dentro do `AppShell`, a
Drawer `start` no celular vira temporária e abre e fecha pelo estado do
shell (`useAppShell()`, `open`/`setOpen`), ignorando `mode`. A `end` faz o
mesmo (`endOpen`/`setEndOpen`). A de `mode="temporary"` segue o shell
também no desktop. Na
temporária, clicar num link de dentro fecha. `mode`, `submenu`,
`className` e `classNames` aceitam padrão pelo `KitDefaults` (chave
`Drawer`).

Larguras pelos tokens `--drawer-width` (16rem) e `--drawer-rail-width`
(3.5rem); a `end` lê `--drawer-end-width`, que sem valor é a
`--drawer-width` (no tema, `--drawer-end-width: 22rem` alarga só o painel
de detalhes; numa instância, `className="w-88"`). Na temporária, vale a
largura do painel por cima (três quartos da tela, até 24rem); o rail expande por cima do conteúdo, em `--duration-base`, e
troca direto com movimento reduzido.

Ganchos de estilo do rail: `data-expanded` na raiz (presente enquanto o
painel está aberto) e o grupo `group/drawer`, para o `classNames` reagir
com `group-data-expanded/drawer:`.

No desktop, a `start` também segue o botão da `AppBar` com
`menuButton="always"`, por um estado do shell para cada modo: o rail fica
fixo expandido com `railPinned`, a permanente some com `startHidden` e a
temporária abre com `open`. A troca de breakpoint não leva um estado ao outro.

O painel é contêiner de breakpoint: o `hide` e os valores por breakpoint do
conteúdo seguem a largura dele (`breakpointsOf="screen"` volta à tela). O
`hide` da própria Drawer vale na permanente e no rail; a temporária aberta
nunca se esconde.

```tsx
import { Drawer } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | Ref da raiz: o `aside` (permanente e rail) ou o painel da temporária. |
| `location` | `DrawerLocation` | `"start"` | Lado da tela. Padrão: `start`. Dentro do `AppShell`, as duas seguem o shell no celular. |
| `mode` (aceita breakpoint) | `Responsive<DrawerMode>` | `"permanent"` | Padrão: `permanent`. Aceita um valor por breakpoint (`{ base: "rail", xl: "permanent" }`): vale o do maior breakpoint ativo, da tela ou do contêiner em volta (um painel do `SplitLayout`, um cartão). `{ mobile: "temporary" }` vale no celular e, acima, o padrão (o do `KitDefaults` ou `permanent`). Resolvido por JS, porque troca o painel fixo pela sobreposição: no servidor vale o da `base`, e a troca acontece na hidratação. Dentro do `AppShell`, no celular, a `start` e a `end` viram `temporary`. |
| `backdrop` | `DrawerBackdrop` | `"screen"` | O fundo da temporária. `screen` (padrão) escurece e desfoca a tela toda, e só o painel recebe toque e foco. `content` cobre só o conteúdo: a drawer `start` permanente ou rail do `AppShell` fica nítida por cima e continua clicável (o clique nela fecha esta, como um clique fora); o foco continua preso no painel. `none` não desenha fundo nem prende o foco: o conteúdo segue visível e usável, e o clique fora ainda fecha. Vale também pela chave `Drawer` do `KitDefaults`. @example <Drawer location="end" mode="temporary" backdrop="content" open={open} onOpenChange={setOpen} /> |
| `closable` (aceita breakpoint) | `Responsive<boolean>` | `true` | Mostra o X da `temporária`. Aceita valor por breakpoint (`closable={{ mobile: false }}` tira o X só no celular), resolvido por CSS: o X fica montado e some; sem `header`, a linha do topo some junto, sem faixa vazia. Esc, clique fora e gesto não mudam. Vale também pela chave `Drawer` do `KitDefaults`. Padrão: `true`. |
| `expandOnHover` | `boolean` | `true` | No rail, se o hover expande o painel. Padrão: `true`. Com `false`, só o foco e o botão expandem (o teclado continua chegando nos itens). |
| `swipeToOpen` | `boolean \| { edgeOffset?: number; }` | — | Na temporária, arrastar na tela abre a drawer: da esquerda para a direita a `start`, da direita para a esquerda a `end`. Só toque, com trava de direção (o vertical segue rolando), fora de campo de texto e de área que rola na horizontal; o painel segue o dedo e fica aberto ao soltar depois de ~40% da largura ou num arrasto rápido (com movimento reduzido, só decide ao soltar). O toque que nasce a menos de `edgeOffset` px da borda (padrão `24`) fica com o "voltar" do sistema. Padrão: ligado na temporária do `AppShell` no celular; fora disso, `true` liga. Fechar arrastando vale sempre: na temporária aberta (pelo gesto ou pelo botão), arrastar o painel para o lado de onde veio a fecha, pela mesma regra. @example <Drawer mode="temporary" swipeToOpen={{ edgeOffset: 32 }} /> |
| `open` | `boolean` | — | Na temporária, se está aberta; no rail, se a expansão está fixa (empurra o conteúdo). Na permanente, ignorado. Sem ela, estado interno. Dentro do `AppShell` o estado mora no shell, e um `open` controlado é empurrado para ele quando muda: o da temporária vai para `open` (`start`) ou `endOpen` (`end`), em qualquer largura; o do rail `start`, no desktop, vai para `railPinned`. No celular, onde toda drawer do shell vira temporária, só a de modo `temporary` empurra: o `open` do rail ou da permanente não abre a temporária do celular. |
| `defaultOpen` | `boolean` | `false` | Estado inicial do `open` sem controle. Padrão: `false`. Dentro do `AppShell`, só o rail `start` o lê, no desktop: fixa a expansão na primeira vez. A temporária do shell começa fechada. |
| `header` | `ReactNode \| ((state: DrawerRenderState) => ReactNode)` | — | Topo (a logo). Vai num `div`, nunca num `<header>`. Função: recebe `{ collapsed }` para trocar o conteúdo no rail recolhido (a linha centraliza e perde o `px`). |
| `footer` | `ReactNode \| ((state: DrawerRenderState) => ReactNode)` | — | Rodapé (o usuário). Função: como no `header`. |
| `nav` | `NavConfig` | — | A navegação por config; no lugar dela, o `children`. A `start` dentro do `AppShell` sem `children` usa a `nav` dele quando não passa a própria. |
| `activeId` | `string` | — | `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav` vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`. |
| `submenu` | `"flyout" \| "accordion"` | `"accordion"` | Como o grupo da `nav` abre os filhos. Padrão: `accordion`. Sem a prop, valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões. |
| `activeIcon` | `boolean` | — | Troca o `icon` pelo `activeIcon` no item ativo da `nav` (ver `NavItemIcons`). `false` mantém o ícone normal. Sem a prop, valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `true`). @example <Drawer nav={nav} activeIcon={false} /> |
| `itemRounded` | `KitRounded` | — | Raio dos itens da `nav` (o fundo do ativo e do hover). Sem a prop, valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `sm`). @example <Drawer nav={nav} itemRounded="full" /> |
| `itemProps` | `NavItemPropsFn` | — | Props do elemento interativo de cada item da `nav` (o link, o botão do grupo ou da ação): pré-carregar a rota no hover, marcar para teste. Vai à `NavList` (ver `NavItemPropsFn`). Sem ele, vale o `navItemProps` do `AppShell` (quando a `nav` vem dele). @example itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })} |
| `label` | `string` | — | Nome da navegação e título da temporária (este, só para leitor de tela). Padrão: a mensagem `mainNavigation` do kit, que só serve à navegação do app: a drawer `end` (detalhes, filtros) deve passar o próprio (`"Detalhes do pedido"`). Permanente e rail são `aside` (região `complementary`), com este nome (ou o padrão) também no `aside`; um `aria-label` próprio o substitui. Com duas na mesma tela, dê a cada uma um nome distinto, para as regiões não terem o mesmo nome. |
| `className` | `string` | — | Classes extras da raiz (o `aside`, ou o painel da temporária). |
| `classNames` | `DrawerClassNames` | — | Classes por parte (`drawerParts`); somam às do kit. As partes da lista (`nav`, `sectionLabel`, `item`, `submenu`) aceitam também função do estado (`NavListClassState`), como na `NavList`: `{ item: ({ active }) => (active ? "text-primary" : undefined) }`. |
| `children` | `ReactNode` | — | Conteúdo livre no lugar da `nav` (detalhes, filtros). |
| `background` | `ReactNode` | — | Fundo atrás do painel inteiro (header, conteúdo e footer), na permanente e na temporária: fica parado enquanto o conteúdo rola e não recebe toque. Para a capa borrada de um item, um degradê da marca. A camada é a parte `background` (`classNames.background`); o conteúdo dela ocupa a camada inteira (posicione dentro dela, como um `absolute` no topo). O rail não desenha fundo. @example <Drawer location="end" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Drawer> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha `@container`, e as variantes `@kit-md:` do conteúdo a consultam; `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue sempre a tela. O `hide` da própria peça segue o escopo de fora. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Avisa toda mudança de `open`: a feita pela drawer (botão, Esc, link) e, dentro do `AppShell`, a que vem do shell (o botão da `AppBar`, o `setEndOpen(true)` do app, a volta ao desktop que fecha a temporária). Um `open` controlado que muda não é avisado de volta. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-mode` (`"temporary" | "permanent" | "rail"`): O modo em uso (`mode`, já resolvido por breakpoint).
  - `data-location` (`"start" | "end"`): O lado da tela (`location`).
  - `data-expanded`: Rail aberto: fixado ou com o ponteiro em cima.
  - `data-pinned`: Rail fixado aberto; o botão `railToggle` leva o mesmo atributo.
  - `data-backdrop` (`"screen" | "content" | "none"`): Temporária: o fundo em uso (`backdrop`).
  - `data-above-backdrop`: A `start` permanente ou rail do `AppShell`, acima do fundo de uma `end` temporária aberta com `backdrop="content"`.
- `classNames.background`
- `classNames.header`
- `classNames.content`
- `classNames.footer`
- `classNames.railToggle`
  - `data-pinned`: Rail fixado aberto; o botão `railToggle` leva o mesmo atributo.
- `classNames.close`
- `classNames.nav`
- `classNames.sectionLabel`
- `classNames.item`
- `classNames.submenu`
- `classNames.count`

Tipos do kit citados: [DrawerBackdrop](https://geminexus.github.io/Reactify/api/tipos/DrawerBackdrop.md), [DrawerClassNames](https://geminexus.github.io/Reactify/api/tipos/DrawerClassNames.md), [DrawerLocation](https://geminexus.github.io/Reactify/api/tipos/DrawerLocation.md), [DrawerMode](https://geminexus.github.io/Reactify/api/tipos/DrawerMode.md), [DrawerRenderState](https://geminexus.github.io/Reactify/api/tipos/DrawerRenderState.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Drawer.json](https://geminexus.github.io/Reactify/api/Drawer.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
