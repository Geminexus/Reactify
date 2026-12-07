# Col

Coluna de uma `Row`. A largura vale do breakpoint dela para cima: `cols={12}
md={6} lg={4}` ocupa a linha no celular, metade a partir de 768px e um
terço a partir de 1024px. Para sobrescrever pelo `className` uma classe de
um breakpoint, use o mesmo prefixo (`md:basis-auto`; no escopo de contêiner,
`@kit-md:basis-auto`). `cols`, os atalhos, `offset`, `order` e `alignSelf`
aceitam valor por breakpoint (`colResponsiveProps`), resolvido por CSS: da
tela ou, dentro de um escopo de contêiner (painel do `SplitLayout`,
`Drawer`; `Card` e `Dialog` por opt-in), do contêiner. `className` aceita padrão pelo
`KitDefaults` (chave `Col`).

```tsx
import { Col } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `cols` (aceita breakpoint) | `Responsive<ColSpan>` | — | Largura a partir do menor breakpoint (celular): 1 a 12 doze avos, `"auto"` pelo conteúdo, `true` para ocupar o que sobra. Sem nenhum span, vale `true`; só com `sm`, `md`, `lg` ou `xl`, vale 12 (linha inteira abaixo do primeiro breakpoint). Aceita um valor por breakpoint: `cols={{ base: 12, md: 6 }}` equivale a `cols={12} md={6}`. Se o atalho e o objeto dizem o mesmo breakpoint, o atalho vence e o desenvolvimento avisa. Com `{ mobile: v }`, acima do celular a coluna volta a ocupar o que sobra (`true`), ou ao atalho que vier. |
| `sm` | `ColSpan` | — | Largura a partir de 640px (`sm`). |
| `md` | `ColSpan` | — | Largura a partir de 768px (`md`). |
| `lg` | `ColSpan` | — | Largura a partir de 1024px (`lg`). |
| `xl` | `ColSpan` | — | Largura a partir de 1280px (`xl`). |
| `offset` (aceita breakpoint) | `Responsive<ColOffset>` | — | Deslocamento à esquerda em doze avos; aceita um valor por breakpoint (`{ mobile: v }` volta a 0 acima do celular). |
| `order` (aceita breakpoint) | `Responsive<ColOrder>` | — | Ordem visual (número, `first` ou `last`); aceita um valor por breakpoint (`{ mobile: v }` volta a 0, a ordem do fonte, acima do celular). |
| `alignSelf` (aceita breakpoint) | `Responsive<FlexAlign \| "auto">` | — | Alinhamento desta coluna no eixo vertical, sobre o `align` da `Row`; `"auto"` volta ao da `Row`. Aceita um valor por breakpoint (`{ mobile: v }` volta a `auto` acima do celular). @example <Col alignSelf={{ base: "stretch", lg: "end" }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ColOffset](https://geminexus.github.io/Reactify/api/tipos/ColOffset.md), [ColOrder](https://geminexus.github.io/Reactify/api/tipos/ColOrder.md), [ColSpan](https://geminexus.github.io/Reactify/api/tipos/ColSpan.md), [FlexAlign](https://geminexus.github.io/Reactify/api/tipos/FlexAlign.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Col.json](https://geminexus.github.io/Reactify/api/Col.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
