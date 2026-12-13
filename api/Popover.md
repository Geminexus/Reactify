# Popover

Painel flutuante ancorado a um botão, com título opcional. Guarda o próprio
estado: o `trigger` abre, e o conteúdo em função fecha (`{ close }`).

Partes (`popoverParts`): `header` (o cabeçalho), `title` e `description`.
O painel, e a largura dele, seguem no `className` (`w-96` troca o `w-72`
do kit); as props nativas (`id`, `aria-*`, eventos) e a `ref` também vão
nele. Na chave `Popover` do `KitProvider.defaults` e do `KitDefaults`,
`offset` vale como padrão e `className` e `classNames` somam às da
instância.

```tsx
import { Popover } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `trigger` (obrigatória) | `ReactElement` | — | O botão que abre o popover. |
| `title` | `ReactNode` | — | Título e nome acessível do painel. Sem título, não há cabeçalho: passe `label`. |
| `label` | `string` | — | Nome acessível do painel quando não há `title` (uma paleta de cores, um seletor). Sem `title` nem `label`, avisa em desenvolvimento. |
| `description` | `ReactNode` | — | Frase de apoio sob o título. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`), para seguir a hierarquia da página. Sem ele, `h2`. |
| `children` | `ReactNode \| ((controls: PopoverControls) => ReactNode)` | — | Conteúdo do painel, abaixo do cabeçalho. Em função, recebe `{ close }`: `{({ close }) => <Button onClick={close}>Aplicar</Button>}`. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | Lado do botão em que o painel abre (troca sozinho sem espaço). Padrão: `bottom`. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alinhamento do painel no lado escolhido. Padrão: `start`. |
| `offset` | `number` | — | Distância, em px, entre o botão e o painel. Padrão: a do primitivo (4). |
| `open` | `boolean` | — | Controlado. Sem `open`, o popover guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Estado inicial sem `open`. Padrão: `false`. |
| `openOnHover` | `boolean` | `false` | Abre também ao passar o mouse no botão, com o atraso do `Tooltip` (a chave `Tooltip.delay` dos padrões, ou 300 ms). O clique continua abrindo, e no toque só ele vale. Padrão: `false`. |
| `className` | `string` | — | Classes extras no painel (o popup); vencem as do kit no merge. A largura vai aqui: `w-96` troca o `w-72` padrão. |
| `classNames` | `ClassNames<PopoverPart>` | — | Classes por parte (`popoverParts`): `header`, `title` e `description`. A parte que não aparece (a descrição sem texto) não recebe classe. |
| `slots` | `Slots<{ header: PopoverHeaderSlot; }>` | — | Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um ícone ao lado do título, um link "Limpar" no canto). Recebe o `title`, a `description`, as peças do kit (`renderTitle`, `renderDescription`) e o padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do cabeçalho e a parte `header` do `classNames`; o slot desenha o cabeçalho mesmo sem `title` (passe `label` para o nome), e `null` o tira. Aceita padrão pelo `KitDefaults` (chave `Popover`). @example slots={{ header: (_, renderDefault) => <div className="flex justify-between">{renderDefault()}<ClearButton /></div> }} |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (botão, Esc, clique fora, `close()`). |

## Slots

- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<PopoverHeaderSlot>`

## Partes

- `classNames.header`
- `classNames.title`
- `classNames.description`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [PopoverControls](https://geminexus.github.io/Reactify/api/tipos/PopoverControls.md), [PopoverHeaderSlot](https://geminexus.github.io/Reactify/api/tipos/PopoverHeaderSlot.md), [PopoverPart](https://geminexus.github.io/Reactify/api/tipos/PopoverPart.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Popover.json](https://geminexus.github.io/Reactify/api/Popover.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
