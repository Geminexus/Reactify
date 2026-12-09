# List

Lista de registros a partir de uma config por item: linhas simples, linhas
com mídia ou grade de cartões, sobre a mesma base, o `ListItem`. Carregando
(o `Skeleton` de lista), vazio e erro vêm do `QueryState`, com padrão: sem
`query` nem `empty`, a lista vazia mostra `messages.emptyTitle`, e
`loading` sem itens mostra o esqueleto. O link do título vem do
`KitProvider`.

A busca, a ordem e a página ficam fora da lista: componha com o
`useCollection` (de `helpers`) e a `Pagination`.

Tudo segue a largura da própria lista (o contêiner), não a da tela: as
colunas da grade (`columns`, padrão uma, duas a partir de 640px e três a
partir de 768px) e o carimbo, que desce para baixo do texto abaixo de
640px. Partes (`listParts`): `item`, `media`, `actions` e `details`; a
lista (`ul`) segue no `className`. `density`, `columns`, `empty`,
`className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
`KitDefaults` (chave `List`). O conteúdo de cada item é um `ListItem`, que
segue a chave `ListItem`. `layout`, `density` e `columns` aceitam valor por
breakpoint (`listResponsiveProps`).

```tsx
import { List } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `layout` (aceita breakpoint) | `Responsive<ListLayout>` | `"simple"` | `simple`: linhas de texto. `media`: linhas com ícone, avatar ou miniatura. `grid`: grade de cartões, com as colunas de `columns`. Padrão: `simple`. Aceita valor por breakpoint (`{ base: "media", lg: "grid" }`), pela tela ou pelo contêiner em volta (cartão, painel), não pela largura da própria lista como as `columns`. Resolvido por JS, porque troca a mídia, a forma dos itens e a densidade padrão: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `items` (obrigatória) | `readonly R[]` | — | Registros a listar, na ordem em que aparecem. |
| `render` (obrigatória) | `(item: R) => ListItemContent` | — | Converte um registro no conteúdo do item (título, mídia, carimbo, ações). |
| `query` | `Partial<Omit<DataStateInput<unknown>, "data">>` | — | Estado da busca dos itens, parcial (`status`, `error`, `isFetching`, `refetch`). Sem ela, a lista mostra os `items` (ou o vazio). |
| `loading` | `boolean` | — | Carregando: sem itens, o esqueleto; com itens, eles ficam e aparece a marca “Atualizando”. O `status: "error"` da `query` vence. |
| `empty` | `EmptyConfig` | — | Lista vazia: o que falta e a ação que resolve. Padrão: `{ title: messages.emptyTitle }`. |
| `label` (obrigatória) | `string` | — | Nome acessível da lista ("Clientes", "Faturas do mês"). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical dos itens. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`); sem nenhuma, `comfortable` nas linhas e `default` na grade. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `columns` (aceita breakpoint) | `Responsive<ListColumns>` | `{ base: 1, sm: 2, md: 3 }` | Colunas da grade (`layout="grid"`), pela largura da própria lista (o contêiner), não da tela. Padrão: `{ base: 1, sm: 2, md: 3 }` (duas a partir de 640px de contêiner, três a partir de 768px). Fora da grade é ignorada, com aviso em dev. Aceita valor por breakpoint, sempre da largura da lista, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o padrão em vigor pela largura da lista, com os degraus presos à tela (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante (`max-md:grid-cols-2`, `md:@kit-sm:grid-cols-3`). |
| `divider` | `ListDivider` | `"none"` | Separação entre as linhas; a grade a ignora. Padrão: `none`. |
| `className` | `string` | — | Classes extras na lista (`ul`) e no esqueleto do carregamento. Para trocar as colunas da grade, prefira `columns`. |
| `classNames` | `ClassNames<ListPart>` | — | Classes por parte (`listParts`): `item` (cada `li`, a linha ou o cartão), `media` (a placa da mídia), `actions` (a casa do menu de ações, na ponta) e `details` (a linha de dados secundários). A parte que não aparece não recebe classe. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: R) => void` | Abre o item na mesma tela (o título vira um botão esticado). Vale para o item sem `href` nem `onClick` próprios, e nunca para o desabilitado. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.item`
  - `data-selected`: O item atual (`selected`).
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.media`
- `classNames.actions`
- `classNames.details`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListColumns](https://geminexus.github.io/Reactify/api/tipos/ListColumns.md), [ListDivider](https://geminexus.github.io/Reactify/api/tipos/ListDivider.md), [ListItemContent](https://geminexus.github.io/Reactify/api/tipos/ListItemContent.md), [ListLayout](https://geminexus.github.io/Reactify/api/tipos/ListLayout.md), [ListPart](https://geminexus.github.io/Reactify/api/tipos/ListPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/List.json](https://geminexus.github.io/Reactify/api/List.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
