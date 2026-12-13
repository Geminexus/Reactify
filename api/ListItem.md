# ListItem

Conteúdo de um item de lista: posição, mídia, título, descrição, detalhes,
`meta`, `status` e ações, numa grade de seis colunas (posição, mídia, texto,
meta, status, ações). Sem papel ARIA próprio: a peça que o usa (opção do
Autocomplete, linha da List, comando da CommandPalette) dá o papel; dentro da
`List`, a raiz é o `li` da linha.

Duas formas sobre o mesmo desenho. Por props (com `title`), os `children`
são o conteúdo extra sob o texto, e na `List ordered` a posição entra
sozinha. Composta (sem `title`), os `children` são
as partes, cada uma posicionada sozinha: `ListItemPosition`, `ListItemCover`, `ListItemMedia`,
`ListItemTitle`, `ListItemDescription`, `ListItemDetails`, `ListItemMeta`,
`ListItemStatus` e `ListItemActions`. Props nativas e eventos chegam à raiz.

A mídia ocupa todas as linhas, e a sobra de uma mídia alta vai para a última
linha: o título e a descrição ficam colados em qualquer altura de mídia.

`href` ou `onClick` fazem o título virar link ou botão esticado (o item todo
é a área de clique). Desabilitado (`disabled`, com ou sem motivo) tira o link
e o clique e esmaece a mídia, o título e as ações.

`density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
`ListItem`, ou a `global`); a prop ou o padrão vencem o `data-density` do
ancestral. Na mesma chave, `className` e `classNames` somam às da
instância. O padrão `KitDefaults.ListItem.density` chega também aos itens da
paleta de comandos e das opções do `Select` e do `Autocomplete`.

```tsx
import { ListItem } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | A raiz: uma `div` solta, ou o `li` da linha dentro da `List`. |
| `title` | `ReactNode` | — | Título do item, em UI; quebra linha inteiro, sem corte. Com `title`, o item é montado por props (e os `children` são o conteúdo extra sob o texto); sem ele, os `children` são as partes (`ListItemTitle`, `ListItemDescription`…) e cada uma se posiciona sozinha na grade. |
| `description` | `ReactNode` | — | Texto de apoio na linha de baixo: começa na coluna do título e vai até a borda direita. Quebra inteiro: nunca é cortado. |
| `details` | `ReactNode` | — | Terceira linha: dados secundários (cliente, data, valor). |
| `icon` | `ReactNode` | — | Ícone antes do texto, alinhado à primeira linha do título. Decorativo. |
| `media` | `ReactNode` | — | Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é lido. Com `media`, o `icon` não aparece. Na forma por props, entra sem placa nem tamanho; para controlá-los, componha com `ListItemMedia`. |
| `cover` | `ReactNode` | — | Capa do item (`ListItemCover`): no cartão da grade da `List`, no topo, de ponta a ponta; nas linhas e fora da `List`, a miniatura de 56px na casa da mídia. Com `media`, a capa só aparece na grade. |
| `meta` | `ReactNode` | — | Dado curto na ponta (data, contagem, indicador), antes das ações. No padrão, na linha do título, e nunca desce; com `metaLayout="column"`, em coluna própria, ao lado do título e da descrição. |
| `metaLayout` | `ListItemMetaLayout` | `"inline"` | Onde o `meta` fica. `inline` (o padrão): na linha do título, e a descrição usa a linha de baixo inteira. `column`: numa coluna própria que ocupa as linhas do título e da descrição; cada filho de bloco (`div`) do `meta` é uma linha (o código e o pacote embaixo), e a descrição para antes dela. Aceita padrão pelo `KitDefaults` (chave `ListItem`). |
| `status` | `ReactNode` | — | Situação do registro, em geral um `Chip`. De `sm` do contêiner para cima fica na ponta, na linha do título; abaixo, em linha própria sob o texto. |
| `actions` | `ReactNode` | — | Botões do item, na ponta direita. |
| `children` | `ReactNode` | — | Com `title`: conteúdo extra sob o texto. Sem `title`: as partes do item. |
| `textValue` | `string` | — | O nome do item quando o título não é texto. Com o título em nó e as `actions` em config (`ListItemActions`), é o nome do menu; sem ele, avisa em dev e o menu usa `messages.moreActions`. |
| `href` | `string` | — | Destino ao abrir o item: o título vira o link do `linkRenderer`, e o item todo é a área de clique. Com `onClick` junto, vale o `href` (aviso em dev). |
| `selected` | `boolean` | `false` | Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só isso não basta como sinal: o pai soma um segundo (o fundo e o fio da linha da List, o visto à direita da opção do Autocomplete). O item só marca o estado (`data-selected`) para o estilo; na `List`, a linha leva `aria-current="true"`. |
| `disabled` | `boolean \| string` | `false` | Item indisponível: sem link nem clique, as ações inertes, e a mídia, o título e as ações esmaecem. Com texto, ele é o motivo: aparece como linha de apoio depois da descrição e é lido pelo leitor de tela. A descrição e o `meta` ficam com o contraste normal. Na `List`, sem motivo nem descrição, avisa em dev. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical. Solto, na escala de linha (4, 8 e 12px). Dentro de uma `List` em linhas, na escala da célula (8, 12 e 16px), a mesma da `List.density`, para o item não destoar dos irmãos; sem a prop nem padrão (`KitDefaults`), herda a da lista. Fora dela, sem a prop nem padrão, segue o `data-density` do ancestral (`default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `className` | `string` | — | Classes extras na raiz do item. |
| `classNames` | `ClassNames<ListItemPart, ListItemClassState>` | — | Classes por parte (`listItemParts`). A parte que não aparece não recebe classe. Cada parte aceita texto ou função do estado (`ListItemClassState`): `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `() => void` | Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links de dentro. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-selected`: Item escolhido (`selected`).
  - `data-disabled`: Item indisponível (`disabled`).
  - `data-meta-layout` (`"inline" | "column"`): Onde o `meta` fica (`metaLayout`).
- `classNames.position`
- `classNames.cover`
- `classNames.media`
- `classNames.title`
- `classNames.description`
- `classNames.reason`
- `classNames.details`
- `classNames.meta`
- `classNames.status`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListItemClassState](https://geminexus.github.io/Reactify/api/tipos/ListItemClassState.md), [ListItemMetaLayout](https://geminexus.github.io/Reactify/api/tipos/ListItemMetaLayout.md), [ListItemPart](https://geminexus.github.io/Reactify/api/tipos/ListItemPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ListItem.json](https://geminexus.github.io/Reactify/api/ListItem.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
