# AppBar

Barra do topo: botão de menu (no celular, ou em qualquer largura com
`menuButton="always"`, dentro de um `AppShell` com drawer `start`), marca,
título, `children` (o meio, como uma busca) e ações. A raiz é um
`<header>` (região `banner` quando é filha direta do `body`). Com o botão
de menu à vista, abaixo de `sm` (640px) a marca sai e o título fica com o
espaço; um `classNames.brand` que mude a exibição usa o mesmo prefixo
(`sm:`).

O `variant` vem da instância, do `KitDefaults` ou da casca: dentro de um
`AppShell` `inset` a barra é `inset` (painel), senão `docked`; `floating`
é sempre escolha explícita. A raiz expõe o resultado em `data-variant`.
`variant`, `className`, `classNames` e `slots` aceitam padrão pelo
`KitDefaults` (chave `AppBar`).

```tsx
import { AppBar } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `AppBarVariant` | `"docked"` | Acabamento da barra. Padrão: `docked`; dentro de um `AppShell` `inset` (no desktop), a barra vira um painel com borda e raio. |
| `brand` | `ReactNode` | — | Logo ou nome do app, à esquerda. |
| `menuButton` | `"mobile" \| "always"` | `"mobile"` | Quando o botão de menu aparece. `mobile`: só no celular, onde ele abre a drawer temporária. `always`: também no desktop, onde ele alterna a navegação `start` conforme o modo dela (a permanente some, o rail fica fixo expandido, a temporária abre). Só vale dentro de um `AppShell` com drawer `start`; fora disso, avisa no console em desenvolvimento. Padrão: `mobile`. |
| `title` | `ReactNode` | — | Título da página aberta. É um `<div data-slot="app-bar-title">`, não heading: o `h1` da tela é o da `Page`. |
| `children` | `ReactNode` | — | Conteúdo do meio, entre o título e as ações (um campo de busca, filtros). Ocupa o espaço que sobra. |
| `actions` | `ReactNode` | — | Ações à direita (busca, usuário, novo pedido). |
| `endButton` | `ReactNode` | — | O botão que abre a drawer `end` (detalhes, filtros), depois das ações. O kit só o posiciona: o app desenha o botão e o clique chama `useAppShell()?.setEndOpen(true)`. Ele aparece em qualquer largura; para mostrá-lo só no celular, o app confere `isMobile` no próprio botão. |
| `classNames` | `ClassNames<AppBarPart>` | — | Classes por parte (`appBarParts`); somam às do kit. |
| `slots` | `Slots<{ menuButton: AppBarMenuButtonVars; }>` | — | Conteúdo das partes. `menuButton` em função recebe `{ open, setOpen }` e o botão padrão; ele existe no celular (ou em qualquer largura, com `menuButton="always"`), com drawer `start` no shell. `open` é `true` quando a navegação está à vista por inteiro: a temporária aberta (no celular, ou de `mode="temporary"` no desktop), o rail fixo expandido ou a permanente à vista (não escondida). `setOpen(next)` leva a ele. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

- `slots.menuButton`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<AppBarMenuButtonVars>`

## Partes

- `classNames.menuButton`
- `classNames.brand`
- `classNames.title`
- `classNames.content`
- `classNames.actions`
- `classNames.endButton`

Tipos do kit citados: [AppBarMenuButtonVars](https://geminexus.github.io/Reactify/api/tipos/AppBarMenuButtonVars.md), [AppBarPart](https://geminexus.github.io/Reactify/api/tipos/AppBarPart.md), [AppBarVariant](https://geminexus.github.io/Reactify/api/tipos/AppBarVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/AppBar.json](https://geminexus.github.io/Reactify/api/AppBar.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
