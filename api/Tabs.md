# Tabs

Abas a partir de uma lista de configuração. Com muitas abas ou tela estreita
(em qualquer largura, não num breakpoint fixo), a lista rola na horizontal
em vez de quebrar ou espremer os rótulos: o gesto de arrastar ou rolar
funciona, e botões nas pontas fazem o mesmo, cada um só enquanto há abas
escondidas do seu lado (cada clique leva a primeira aba cortada à outra
ponta, e o ícone espelha em RTL). Os botões ficam fora da ordem do Tab: no
teclado, as setas percorrem as abas e a ativa entra na vista; o leitor de
tela os alcança pelo nome ("Próximas abas"). Na montagem e a cada troca, a
aba ativa entra na vista rolando só a lista, nunca a página.

O painel já aberto fica montado ao trocar de aba (`keepMounted`, padrão
`"visited"`): o que foi digitado nele não se perde.

```tsx
import { Tabs } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `tabs` (obrigatória) | `ReadonlyArray<TabConfig>` | — | As abas, na ordem: `value`, rótulo, ícone e contagem opcionais, e o conteúdo do painel. |
| `value` | `string` | — | Controlado: vence a rota. Sem `value`, vale a aba de `href` que casa o `currentPath` do `KitProvider` e, senão, a escolhida (estado interno). |
| `defaultValue` | `string` | — | Aba inicial sem controlar. Aba desabilitada ou inexistente avisa em desenvolvimento. Padrão: a primeira aba habilitada. |
| `variant` | `"line" \| "pill"` | `"line"` | `line` (padrão): fio sob a aba ativa. `pill`: abas em pílula, a ativa preenchida. |
| `color` | `KitColor` | `"primary"` | Papel da cor da aba ativa: um tom do kit ou uma cor livre. No `pill`, a pílula cheia na cor, com o texto no contraste dela; no `line`, o fio e o texto na cor. `neutral` é o desenho sem cor (a pílula em papel batido com fio, o fio no tom do texto). Padrão: `primary`. |
| `grow` | `boolean` | `false` | As abas dividem a largura toda da lista; com estouro, cada uma volta ao tamanho do rótulo. |
| `keepMounted` | `boolean \| "visited"` | `"visited"` | Quais painéis ficam montados (escondidos) quando a aba não está ativa: - `"visited"` (padrão): os já abertos ao menos uma vez. O que a pessoa digitou num painel sobrevive à troca de aba, e o painel nunca aberto não monta (nem busca dados). - `true`: todos, desde o início. - `false`: só o ativo; trocar de aba desmonta o anterior. Aba com `href` segue a rota: o painel dela desmonta ao sair, em qualquer modo. |
| `direction` (aceita breakpoint) | `Responsive<"horizontal" \| "vertical">` | `"horizontal"` | `horizontal` (padrão): a lista sobre os painéis. `vertical`: a lista à esquerda do painel, com as setas de cima e de baixo; com o contêiner (a largura da raiz) abaixo de `md` (768px), volta à horizontal, que não espreme o painel. A raiz deve ocupar a largura do contêiner (bloco, o padrão): dentro de um pai que a encolhe ao conteúdo (flex em linha, `inline-block`), a largura dela passaria a depender da orientação. Aceita valor por breakpoint (`{ base: "horizontal", lg: "vertical" }`), pela tela ou pelo contêiner em volta (cartão, painel); a vertical segue pedindo a raiz a partir de `md`. Resolvido por JS, porque muda o `aria-orientation` e as setas: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Onde as abas ficam na lista horizontal: `start` (padrão), `center` ou `end`. Sem efeito com `grow` (as abas já ocupam a largura toda; avisa em desenvolvimento). Com `direction="vertical"`, só vale quando a lista cai para a horizontal num contêiner estreito. Com estouro, a lista rola a partir do início. |
| `label` (obrigatória) | `string` | — | Nome acessível da lista de abas. |
| `className` | `string` | — | Classes da raiz (lista e painéis). |
| `classNames` | `ClassNames<TabsPart, TabsClassState>` | — | Classes por parte (`tabsParts`): `listFrame` (a moldura da faixa com os botões de rolar), `list` (a faixa de abas), `tab` (cada aba), `count` (a contagem), `panel` (cada painel com `content`), `indicator` (o fio ou a pílula da aba ativa) e `scrollButton` (os botões de rolar das pontas, só quando a lista estoura). A altura da aba muda a partir de `md` (768px): para vencer, use a mesma variante (`md:h-12`). Cada parte aceita texto ou função do estado (`TabsClassState`): `{ tab: ({ active }) => (active ? "text-primary" : undefined) }`. |
| `slots` | `Slots<{ tab: { tab: TabConfig; active: boolean; }; end: TabsEndSlotVars; }>` | — | Conteúdo de cada aba (`tab`): recebe `{ tab, active }` e o padrão (ícone, rótulo e contagem), para embrulhá-lo, por exemplo com um selo "Novo". O nome acessível segue o texto do conteúdo; com `count`, segue o rótulo e a contagem. `end`: conteúdo na ponta final da faixa, dentro dela (a ordem da lista ao lado das abas, um filtro): fica preso junto com a faixa quando ela é `sticky` (`classNames.listFrame`) e não rola com as abas. Recebe `{ value }`, a aba ativa. @example slots={{ end: ({ value }) => value === "songs" && <SortSelect /> }} |
| `itemProps` | `(tab: TabConfig, state: TabItemState) => ItemDomProps \| undefined` | — | Props de cada elemento da aba (o gatilho, ou o link com `href`): eventos, `data-*`, `aria-*`, `className`, `style`. O kit vence no que ele põe (`role`, `aria-selected`, `data-active`…); `className` e `style` somam e os eventos encadeiam, o do kit primeiro. @example itemProps={(tab) => ({ "data-testid": `aba-${tab.value}` })} |
| `slotProps` | `SlotProps<TabsSlotProps>` | — | Props das subpeças do kit (`TabsSlotProps`): `scrollButton` e `tooltip`. Aceita padrão pelo `KitDefaults` (chave `Tabs`); a instância vence. @example <Tabs label="Seções" tabs={tabs} slotProps={{ tooltip: { side: "bottom" } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string) => void` | Recebe o `value` da aba escolhida. |

## Slots

- `slots.tab`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ tab: TabConfig; active: boolean; }>`
- `slots.end`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TabsEndSlotVars>`

## Partes

- `className`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
- `classNames.listFrame`
- `classNames.list`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
  - `data-variant` (`"line" | "pill"`): A aparência da lista (`variant`).
  - `data-scroll-start`: Há abas escondidas antes do início da lista.
  - `data-scroll-end`: Há abas escondidas depois do fim da lista.
- `classNames.end`
- `classNames.tab`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
  - `data-active`: A aba ativa (também `aria-selected`).
  - `data-disabled`: Aba desabilitada (`disabled` da `TabConfig`).
- `classNames.count`
- `classNames.panel`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
  - `data-hidden`: O painel de uma aba que não é a ativa.
- `classNames.indicator`
- `classNames.scrollButton`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TabConfig](https://geminexus.github.io/Reactify/api/tipos/TabConfig.md), [TabItemState](https://geminexus.github.io/Reactify/api/tipos/TabItemState.md), [TabsClassState](https://geminexus.github.io/Reactify/api/tipos/TabsClassState.md), [TabsEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/TabsEndSlotVars.md), [TabsPart](https://geminexus.github.io/Reactify/api/tipos/TabsPart.md), [TabsSlotProps](https://geminexus.github.io/Reactify/api/tipos/TabsSlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Tabs.json](https://geminexus.github.io/Reactify/api/Tabs.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
