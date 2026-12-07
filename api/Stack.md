# Stack

Pilha vertical ou fileira com espaço da escala; a direção, o `gap`, o
`align` e o `justify` podem mudar por breakpoint (`stackResponsiveProps`),
resolvidos por CSS: da tela (`md:`) ou, dentro de um escopo de contêiner
(painel do `SplitLayout`, `Drawer`; `Card` e `Dialog` por opt-in), do contêiner (`@kit-md:`).
`gap` e `className` aceitam padrão pelo `KitDefaults` (chave `Stack`); o
`className` soma ao do padrão. `render` troca a tag (uma lista vira
`render={<ul />}`).

```tsx
import { Stack } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `direction` (aceita breakpoint) | `Responsive<StackDirection>` | `"vertical"` | `vertical` (padrão): pilha. `horizontal`: fileira. Aceita um valor por breakpoint, `{ base: "vertical", md: "horizontal" }`: pilha no celular, fileira a partir de 768px (`md`). Sem `base`, abaixo do primeiro breakpoint vale `vertical`; com `{ mobile: v }`, acima do celular volta a `vertical`. Para sobrescrever pelo `className` uma classe de direção de um breakpoint, use o mesmo prefixo (`md:flex-col`; no escopo de contêiner, `@kit-md:flex-col`). |
| `gap` (aceita breakpoint) | `Responsive<FlexGap>` | `"md"` | Espaço entre os filhos, na escala do kit (`none` a `xl`). Um token vale para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint. Com `{ mobile: v }`, acima do celular volta ao padrão (o do `KitDefaults` ou `md`). Padrão: `md` (16px). @example <Stack gap={{ base: "sm", md: "lg" }} /> |
| `align` (aceita breakpoint) | `Responsive<FlexAlign>` | `"stretch"` | Alinhamento no eixo cruzado; aceita um valor por breakpoint (`{ mobile: v }` volta a `stretch` acima do celular). Padrão: `stretch`. @example <Stack align={{ base: "start", md: "baseline" }} /> |
| `justify` (aceita breakpoint) | `Responsive<FlexJustify>` | `"start"` | Distribuição no eixo principal; aceita um valor por breakpoint (`{ mobile: v }` volta a `start` acima do celular). Padrão: `start`. @example <Stack justify={{ base: "start", md: "between" }} /> |
| `wrap` | `boolean` | `true` | Quebra linha na fileira quando falta largura. Padrão: `true`. |
| `children` | `ReactNode` | — | Os itens empilhados. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [FlexAlign](https://geminexus.github.io/Reactify/api/tipos/FlexAlign.md), [FlexGap](https://geminexus.github.io/Reactify/api/tipos/FlexGap.md), [FlexJustify](https://geminexus.github.io/Reactify/api/tipos/FlexJustify.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [StackDirection](https://geminexus.github.io/Reactify/api/tipos/StackDirection.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Stack.json](https://geminexus.github.io/Reactify/api/Stack.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
