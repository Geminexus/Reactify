# ListItem

Conteúdo de um item de lista: ícone ou mídia, título, descrição, `meta`
e ações. É só apresentação, sem papel ARIA: a peça que o usa (opção do
Autocomplete, linha da List, comando da CommandPalette) dá o papel e o
comportamento.

Duas linhas numa grade de três colunas (mídia | título | ponta). Na
primeira, a mídia, o título e, na ponta, o `meta` e as ações. Na
segunda, a descrição e o conteúdo extra, da coluna do título até a borda
direita, por baixo da ponta. O ícone e a mídia ficam no topo, na altura da
primeira linha do título, em qualquer largura, e a descrição longa quebra
quantas linhas precisar.

Desabilitado (`disabled`) esmaece a mídia, o título e as ações, que ficam
inertes; a descrição, onde costuma ir o motivo, fica legível.

`density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
`ListItem`, ou a `global`); a prop ou o padrão vencem o `data-density` do
ancestral. Na mesma chave, `className` e `classNames` somam às da
instância.

Partes (`listItemParts`): `media` (a casa da mídia ou, sem ela, do ícone),
`title`, `description`, `meta` e `actions`. A raiz segue no `className`.

```tsx
import { ListItem } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | Ícone antes do texto, alinhado à primeira linha do título. Decorativo. |
| `media` | `ReactNode` | — | Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é lido. Com `media`, o `icon` não aparece. |
| `title` (obrigatória) | `ReactNode` | — | Título do item, em UI; quebra linha inteiro, sem corte. |
| `description` | `ReactNode` | — | Texto de apoio na linha de baixo: começa na coluna do título e vai até a borda direita, por baixo do `meta` e das ações. Quebra inteiro: nunca é cortado. |
| `meta` | `ReactNode` | — | Dado curto à direita do título (data, contagem, indicador), antes das ações. |
| `actions` | `ReactNode` | — | Botões do item, na ponta direita. |
| `children` | `ReactNode` | — | Conteúdo extra sob a descrição, na mesma largura dela (linha de dados, carimbo). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical, na escala de linha. Sem a prop nem padrão (`KitDefaults`), segue o `data-density` do ancestral (`default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `selected` | `boolean` | `false` | Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só isso não basta como sinal: o pai soma um segundo (o fundo e o fio da linha da List, o visto à direita da opção do Autocomplete). O item só marca o estado (`data-selected`) para o estilo; quem diz a escolha ao leitor de tela é o pai (a opção do Autocomplete, a linha da List), dono do papel. |
| `disabled` | `boolean` | `false` | Item indisponível: esmaece a mídia, o título e as ações, e as ações ficam inertes (fora do Tab e do ponteiro). A descrição, o `meta` e o conteúdo extra (onde vai o motivo) ficam com o contraste normal, legíveis. O bloqueio do resto da interação (link, clique, opção) é do pai. |
| `className` | `string` | — | Classes extras na raiz do item. |
| `classNames` | `ClassNames<ListItemPart, ListItemClassState>` | — | Classes por parte (`listItemParts`): `media` (a casa da mídia ou do ícone), `title`, `description`, `meta` e `actions`. A parte que não aparece não recebe classe. Cada parte aceita texto ou função do estado (`ListItemClassState`): `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-selected`: Item escolhido (`selected`).
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.media`
- `classNames.title`
- `classNames.description`
- `classNames.meta`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListItemClassState](https://geminexus.github.io/Reactify/api/tipos/ListItemClassState.md), [ListItemPart](https://geminexus.github.io/Reactify/api/tipos/ListItemPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItem.json](https://geminexus.github.io/Reactify/api/ListItem.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
