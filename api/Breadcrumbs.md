# Breadcrumbs

Trilha de navegação a partir de links prontos; não conhece o router: o link
vem do `KitProvider` (sem ele, `<a href>`).

`maxItems`, `className`, `classNames` e `slots` aceitam padrão pelo
`KitProvider` e pelo `KitDefaults` (chave `Breadcrumbs`) e somam às da
instância.

```tsx
import { Breadcrumbs } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `ReadonlyArray<BreadcrumbConfig>` | — | Os níveis da trilha, da raiz à página atual (o último item). |
| `maxItems` | `number` | — | Máximo de níveis à vista (mínimo 2; sem ele, todos). Passando disso, ficam o primeiro nível, um botão `…` e os últimos `maxItems - 1`; os do meio abrem num menu de links. |
| `className` | `string` | — | Classes extras na raiz da trilha (o `nav`). |
| `classNames` | `ClassNames<BreadcrumbsPart>` | — | Classes por parte (`breadcrumbsParts`): `list` (a lista), `item` (cada `li` de nível), `link` (os níveis com link), `current` (a página atual), `separator` (o separador entre níveis), `icon` (a casa do ícone do nível) e `ellipsis` (o botão `…` da trilha recolhida). O `list` troca o espaçamento a partir de `sm` (640px): para vencer, use a mesma variante (`sm:gap-4`). O nível do meio sem `href` não é link nem página atual: não recebe `link` nem `current`, só o `item` do `li` dele. |
| `slots` | `Slots<{ level: { item: BreadcrumbConfig; index: number; current: boolean; }; separator: { index: number; item?: BreadcrumbConfig; current: boolean; }; }>` | — | Conteúdo por parte. `separator`, entre níveis: recebe `{ index }` (0 no primeiro separador) e o padrão, que é `icons.separator` (o mesmo ícone da seta do Stepper). `level`, o nível inteiro, com `renderDefault`. |
| `itemProps` | `BreadcrumbItemPropsFn` | — | Props do elemento de cada nível (o link, a página atual ou o texto sem link) e dos links do menu do `…`: eventos, `data-*`, `aria-*`, `className`. @example itemProps={(item) => ({ onPointerEnter: () => prefetch(item.href) })} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

- `slots.level`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ item: BreadcrumbConfig; index: number; current: boolean; }>`
- `slots.separator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ index: number; item?: BreadcrumbConfig \| undefined; current: boolean; }>`

## Partes

- `classNames.list`
- `classNames.item`
- `classNames.link`
- `classNames.current`
  - `data-current`: A página atual (o último nível; também `aria-current`).
- `classNames.separator`
- `classNames.icon`
- `classNames.ellipsis`

Tipos do kit citados: [BreadcrumbConfig](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbConfig.md), [BreadcrumbItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbItemPropsFn.md), [BreadcrumbsPart](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbsPart.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Breadcrumbs.json](https://geminexus.github.io/Reactify/api/Breadcrumbs.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
