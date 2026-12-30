# TreeView

Árvore de itens aninhados: categorias de produto, pastas e arquivos, plano
de contas, permissões por módulo. Abre e fecha os nós, seleciona um ou
vários (com caixa e pai em traço no `checkbox`), busca os filhos sob
demanda (`loadChildren`), vira navegação com `href` no nó e filtra pela
busca (`query`). É uma árvore de verdade para o teclado e o leitor de
tela: uma parada de Tab, ↑ e ↓ entre os nós à vista, → abre ou desce, ←
fecha ou sobe, Home e End, `*` abre os irmãos e digitar acha pelo nome.

Os filhos de um nó fechado não são desenhados. `expandOn`, `guides`,
`density`, `className`, `classNames` e `slots` aceitam padrão pelo
`KitDefaults` (chave `TreeView`).

Para uma lista sem níveis, use a `List`; para o menu do app, a `Nav`.

```tsx
import { TreeView } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly T[]` | — | Os nós da raiz. No formato padrão (`TreeViewItem`), cada um traz os `children`. |
| `label` | `string` | — | Nome acessível da árvore. |
| `getItemId` | `(item: T) => string` | — | O id do nó. Padrão: `item.id`. |
| `getItemLabel` | `(item: T) => ReactNode` | — | O nome do nó. Padrão: `item.label`. |
| `getItemText` | `(item: T) => string` | — | O texto do nome, quando ele é nó. Padrão: `item.textValue`. |
| `getItemChildren` | `(item: T) => readonly T[]` | — | Os filhos do nó. Padrão: `item.children`. |
| `hasItemChildren` | `(item: T) => boolean` | — | Se o nó tem filhos por buscar (`loadChildren`). Padrão: `item.hasChildren`. |
| `itemIcon` | `(item: T, state: TreeViewItemState) => ReactNode` | — | O ícone do nó, pelo estado (aberto, folha). Padrão: `item.icon` e `item.expandedIcon`. |
| `itemMeta` | `(item: T, state: TreeViewItemState) => ReactNode` | — | O fim da linha do nó. Padrão: `item.meta`. |
| `isItemDisabled` | `(item: T) => string \| boolean` | — | Se o nó está desabilitado; um texto diz o porquê. Padrão: `item.disabled`. |
| `itemHref` | `(item: T) => string` | — | O destino do nó: ele vira um link de verdade (o `linkRenderer` do `KitProvider`), e o nó da página aberta sai da rota (`currentPath`), com os ancestrais dele abertos no início. Padrão: `item.href`. |
| `renderItem` | `(item: T, state: TreeViewItemState) => ReactNode` | — | Desenha o conteúdo do nome no lugar do `label` (a seta, a caixa e o ícone seguem do kit). |
| `expanded` | `readonly string[]` | — | Os nós abertos (controlado), por id. |
| `defaultExpanded` | `readonly string[] \| "all"` | — | Os nós abertos no início (não controlado); `"all"` abre todos. Padrão: nenhum. |
| `expandOn` | `"row" \| "toggle"` | — | O que abre e fecha o nó com filhos: `row`, o clique na linha inteira, ou `toggle`, só a seta (a linha fica para escolher). Padrão: `row` sem seleção e sem link; `toggle` com seleção ou com `href` no nó. |
| `loadChildren` | `(item: T) => Promise<readonly T[]>` | — | Busca os filhos de um nó na primeira vez que ele abre (o nó precisa dizer que os tem: `hasChildren`). Enquanto a promessa não termina, a seta vira o indicador; se rejeitar, a linha diz que falhou e abrir de novo tenta outra vez. Sem estado no app. @example <TreeView items={folders} loadChildren={(folder) => api.listFolder(folder.id)} /> |
| `query` | `string` | — | O termo da busca: ficam os nós que casam (sem caixa nem acento) e os ancestrais deles, já abertos, com o trecho em destaque. Vazio mostra a árvore inteira. O campo de busca é do app (o `SearchField`). |
| `guides` | `boolean` | `false` | Linhas verticais que ligam os filhos ao pai. Padrão: `false`. |
| `density` | `KitDensity` | — | A altura das linhas: `compact`, `default` ou `comfortable`. Sem ela, segue a do ancestral. |
| `loading` | `boolean` | — | Carregando os itens da raiz: desenha linhas de esqueleto. |
| `empty` | `ReactNode` | — | O que mostrar sem nenhum item (fora da busca). Padrão: nada. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<TreeViewPart>` | — | Classes por parte (`treeViewParts`); somam às do kit. |
| `slots` | `Slots<{ toggle: { expanded: boolean; loading: boolean; }; empty: { query: string; }; }>` | — | Conteúdo das partes: `toggle` (a seta) recebe `{ expanded, loading }` e o padrão; `empty`, o que aparece quando a busca não acha nada. |
| `selection` | `"checkbox" \| "none" \| "multiple" \| "single"` | — | O que a árvore seleciona. `none` (padrão): nada, o clique abre o nó e chama o `onItemClick`. `single`: um nó por vez. `multiple`: vários, o clique alterna. `checkbox`: caixa em cada nó; marcar o pai marca os filhos, e o pai com só parte marcada fica em traço. |
| `value` | `string \| readonly string[] \| null` | — | O nó escolhido (controlado). `null`: nenhum. Os nós escolhidos (controlado), por id. No `checkbox`, traz as folhas marcadas e os pais com todas as folhas marcadas. |
| `defaultValue` | `string \| readonly string[] \| null` | `null` | O nó escolhido no início (não controlado). Padrão: `null`. Os nós escolhidos no início (não controlado). Padrão: nenhum. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: T) => void` | Chamado ao ativar um nó (clique, Enter). Não roda no desabilitado. |
| `onExpandedChange` | `(expanded: string[]) => void` | Chamado com os ids abertos a cada mudança. |
| `onValueChange` | `((value: string \| null) => void) \| ((value: string[]) => void)` | Chamado com o id do nó escolhido. Chamado com os ids escolhidos, na ordem da árvore. |

## Slots

- `slots.toggle`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ expanded: boolean; loading: boolean; }>`
- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ query: string; }>`

## Partes

- `className`
  - `data-selection` (`"none" | "single" | "multiple" | "checkbox"`): O modo de seleção em vigor (`selection`).
  - `data-guides`: Com as linhas-guia dos níveis (`guides`).
  - `data-density` (`"compact" | "default" | "comfortable"`): A densidade pedida (`density`); sem ela, segue a do ancestral.
  - `data-loading`: Carregando os itens (`loading`).
- `classNames.item`
- `classNames.row`
  - `data-level`: A profundidade do nó, de 1 (raiz).
  - `data-expanded`: O nó está aberto.
  - `data-leaf`: O nó não tem filhos.
  - `data-selected`: O nó está escolhido (`single`, `multiple`).
  - `data-checked` (`"true" | "mixed"`): A caixa do nó: marcada, ou `mixed` com só parte dos filhos marcada.
  - `data-active`: O nó é a página aberta (`itemHref` e a rota).
  - `data-disabled`: O nó está desabilitado.
  - `data-loading`: Buscando os filhos do nó (`loadChildren`).
  - `data-load-error`: A busca dos filhos do nó falhou.
- `classNames.toggle`
- `classNames.checkbox`
- `classNames.icon`
- `classNames.label`
- `classNames.reason`
- `classNames.meta`
- `classNames.group`
- `classNames.empty`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TreeViewItemState](https://geminexus.github.io/Reactify/api/tipos/TreeViewItemState.md), [TreeViewPart](https://geminexus.github.io/Reactify/api/tipos/TreeViewPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/TreeView.json](https://geminexus.github.io/Reactify/api/TreeView.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
