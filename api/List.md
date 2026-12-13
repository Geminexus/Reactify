# List

Lista de registros a partir de uma config por item (`render`) ou da
composição (`renderItem`, que devolve um `ListItem`): linhas simples, linhas
com mídia ou grade de cartões, sobre a mesma base, o `ListItem`. A raiz é uma
`div` (contêiner das colunas e do carimbo), em todo estado; a lista em si é
o `ul` (ou o `ol` do `ordered`) com `role="list"`. Props nativas, `ref` e
`className` vão à raiz. Carregando (o `Skeleton` de lista), vazio e erro vêm
do `QueryState`, com padrão: sem `query` nem `empty`, a lista vazia mostra
`messages.emptyTitle`, e `loading` sem itens mostra o esqueleto (troque-o por
`slotProps.queryState`). O link do título vem do `KitProvider`.

A busca, a ordem e a página ficam fora da lista: componha com o
`useCollection` (de `helpers`) e a `Pagination`.

Tudo segue a largura da própria lista (o contêiner), não a da tela: as
colunas da grade (`columns`, padrão uma, duas a partir de 640px e três a
partir de 768px) e o carimbo, que desce para baixo do texto abaixo de
640px (é um elemento só, posicionado por CSS). Partes (`listParts`): `list`,
`item` e as do item. `itemProps` põe eventos e `data-*` no `li` de cada item
(preload no `onPointerEnter`). `ordered` numera (`start` muda o primeiro
número). `mediaSize` e `mediaFrame` ajustam a mídia da config. `cover` põe a
capa no topo do cartão da grade (a miniatura nas linhas).

`density`, `columns`, `empty`, `mediaSize`, `mediaFrame`, `className`,
`classNames` e `slotProps` aceitam padrão pelo `KitProvider` e pelo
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
| `query` | `Partial<Omit<DataStateInput<unknown>, "data">>` | — | Estado da busca dos itens, parcial (`status`, `error`, `isFetching`, `refetch`). Sem ela, a lista mostra os `items` (ou o vazio). |
| `loading` | `boolean` | — | Carregando: sem itens, o esqueleto; com itens, eles ficam e aparece a marca “Atualizando”. O `status: "error"` da `query` vence. |
| `empty` | `EmptyConfig` | — | Lista vazia: o que falta e a ação que resolve. Padrão: `{ title: messages.emptyTitle }`. |
| `label` (obrigatória) | `string` | — | Nome acessível da lista ("Clientes", "Faturas do mês"). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical dos itens. Nas linhas, a escala da célula da `DataTable` (8, 12 e 16px em `compact`, `default` e `comfortable`), posta no `ul`: a linha da lista se alinha à da tabela. Na grade, cada cartão usa a escala da linha. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`); sem nenhuma, vale a `default`, igual a escolher "Padrão". Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão do `KitDefaults` ou, sem ele, à densidade da subárvore. @example <List label="Pedidos" items={orders} render={toItem} density={{ mobile: "compact" }} /> |
| `columns` (aceita breakpoint) | `Responsive<ListColumns>` | `{ base: 1, sm: 2, md: 3 }` | Colunas da grade (`layout="grid"`), pela largura da própria lista (o contêiner), não da tela. Padrão: `{ base: 1, sm: 2, md: 3 }` (duas a partir de 640px de contêiner, três a partir de 768px). Fora da grade é ignorada, com aviso em dev. Aceita valor por breakpoint, sempre da largura da lista, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o padrão em vigor pela largura da lista, com os degraus presos à tela (`md:@kit-sm:`). Para trocar por classe, use a mesma variante em `classNames.list` (`max-md:grid-cols-2`, `md:@kit-sm:grid-cols-3`). |
| `divider` | `ListDivider` | `"none"` | Separação entre as linhas; a grade a ignora. Padrão: `none`. |
| `ordered` | `boolean` | `false` | Lista numerada: `ol`, com a posição de cada item na frente (`ListItemPosition`). |
| `start` | `number` | `1` | Primeira posição do `ordered` (a página 2, com 20 por página, começa em 21). Padrão: 1. |
| `mediaSize` | `ListMediaSize` | `"md"` | Tamanho da mídia de todos os itens da config. Padrão: `md` (40px). A capa (`cover`) como miniatura nas linhas usa o mesmo tamanho, com padrão `lg` (56px); o `auto` não vale para ela, que fica em `lg`. |
| `mediaFrame` | `ListMediaFrame` | `"plate"` | Moldura da mídia de todos os itens da config. Padrão: `plate` (a placa). |
| `itemProps` | `(item: R, state: ListItemRenderState) => ListItemDomProps` | — | Eventos e atributos do `li` de cada item (preload, `data-*`). Os eventos rodam junto com os do item (o `onFocus` recebe o foco do link de dentro). |
| `className` | `string` | — | Classes da raiz (a `div` que é o contêiner das colunas e do carimbo, em todo estado: carregando, vazio, erro e lista). O `ul`/`ol` leva `classNames.list`. |
| `classNames` | `ClassNames<ListPart>` | — | Classes por parte (`listParts`): `list` (o `ul`/`ol`), `item` (cada `li`, a linha ou o cartão) e as partes do item (`position`, `cover`, `media`, `title`, `description`, `reason`, `details`, `meta`, `status`, `actions`). A parte que não aparece não recebe classe. Para mudar o respiro lateral do cartão da grade, troque a variável, não o `px-*`: `classNames={{ item: "[--list-card-bleed:--spacing(6)]" }}` (a capa usa a mesma variável para encostar nas bordas). O raio do cartão é a `--list-card-radius` (padrão `--radius-xl`), que a capa também segue: `classNames={{ item: "[--list-card-radius:var(--radius-2xl)]" }}`. |
| `slotProps` | `SlotProps<ListSlotProps>` | — | Props das subpeças do kit que a lista desenha (`ListSlotProps`): `queryState` (o esqueleto próprio e o conteúdo de carregando, vazio e erro) e `actionMenu`. Somam com o padrão do `KitDefaults` (a instância vence). |
| `slots` | `ListSlots` | — | Conteúdo trocável por parte (`ListSlots`): `end`, o fim da rolagem infinita. |
| `animate` | `boolean \| "enter"` | `true` | O quanto os itens animam ao entrar e sair. `true`: entram com fade, saem com fade e os vizinhos deslizam. `"enter"`: só o fade de entrada do item novo (o removido sai na hora, os vizinhos não deslizam). `false`: nada anima (a troca de filtro ou de página não pisca). Padrão: `true`; com `onStartReached`, `"enter"` (o deslize brigaria com a âncora do item do topo). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `scrollRoot` | `Element \| null` | — | O rolador da lista quando não é o `main` da casca nem a tela (painel com rolagem, corpo de um `Dialog`): com ele, a carga antecipa pelo rolador certo. Sem ele, num rolador próprio a lista carrega quando a borda aparece. @example const [panel, setPanel] = useState<HTMLDivElement \| null>(null); <div ref={setPanel} className="overflow-auto"><List scrollRoot={panel} … /></div> |
| `hasMore` | `boolean` | — | Há mais itens para carregar no fim (rolagem infinita). Use com `onEndReached`. |
| `loadingMore` | `boolean` | — | Carregando a próxima parte: esqueleto no fim e `aria-busy` na lista. |
| `loadMoreError` | `unknown` | — | Falha ao carregar a próxima parte: o aviso no fim, com o texto do `errorDetail` e o botão "Tentar de novo" (`messages.retry`), que chama `onEndReached`. `null` e `undefined` são "sem erro". |
| `endLabel` | `ReactNode \| false` | — | O que aparece no fim quando `hasMore` é `false` (só com `onEndReached` e algum item). Padrão: `messages.listEnd`. `false` não mostra nada. |
| `hasPrevious` | `boolean` | — | Há itens antes do primeiro (a lista começou no meio, depois de um salto do `ScrollIndex`). Use com `onStartReached`. |
| `loadingPrevious` | `boolean` | — | Carregando a parte de antes: esqueleto no começo e `aria-busy` na lista. |
| `loadAhead` | `number \| string` | `0.5` | Quanto antes da borda a carga começa. Número: fração da altura do rolador (`2` = duas telas antes). Texto: um comprimento do CSS (`"800px"`). Padrão: `0.5` (meia tela). |
| `loadMoreSkeleton` | `boolean` | `true` | O esqueleto na borda enquanto a parte carrega. `false`: a carga fica invisível (o anúncio ao leitor de tela e o `aria-busy` seguem), para quem carrega bem antes da borda com `loadAhead`. Padrão: `true`. |
| `render` | `(item: R, state: ListItemRenderState) => ListItemContent` | — | Converte um registro no conteúdo do item (título, mídia, carimbo, ações). |
| `renderItem` | `(item: R, state: ListItemRenderState) => ReactNode` | — | Composição: devolve um `ListItem` (ou um componente seu que devolva um). |
| `getItemId` | `(item: R) => string` | — | Chave do item; sem ela, o `id` do `render`. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: R) => void` | Abre o item na mesma tela (o título vira um botão esticado). Vale para o item sem `href` nem `onClick` próprios, e nunca para o desabilitado. |
| `onEndReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o fim da lista chega a `loadAhead` do rolador da área visível, com `hasMore` e sem carga em voo (de nenhuma das bordas) nem `loadMoreError`. É chamada no máximo uma vez por estado: de novo só quando algo muda (o fim sai e volta à vista, uma carga termina, o erro some, `items` cresce). O "Tentar de novo" do erro também a chama. Uma página por vez: devolvendo uma promessa (o `fetchNextPage` do TanStack Query, direto), o kit a guarda como carga em voo até ela terminar, mesmo sem `loadingMore`, e nenhuma borda pede outra no meio (sem rajada na rolagem rápida, sem cancelar a página em voo). @example <List label="Pedidos" items={pages.items} render={toItem} hasMore={pages.hasMore} onEndReached={pages.loadMore} loadingMore={pages.loading} loadMoreError={pages.error} /> |
| `onStartReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o começo da lista chega a `loadAhead` acima da área visível, com `hasPrevious` e sem carga em voo. Mesmas regras do `onEndReached` (uma vez por estado; promessa = carga em voo). Com ela, o item do topo fica parado quando os anteriores entram acima (âncora de rolagem do kit, que também vale no Safari) e a animação padrão passa a ser só a entrada (`animate="enter"`). @example <List label="Clientes" items={items} render={toItem} hasPrevious={query.hasPreviousPage} onStartReached={() => query.fetchPreviousPage()} hasMore={query.hasNextPage} onEndReached={() => query.fetchNextPage()} /> |

## Slots

- `slots.end`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ListEndSlotVars>`

## Partes

- `classNames.list`
- `classNames.item`
  - `data-selected`: O item atual (`selected`).
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.end`
  - `data-loading`: Carregando a próxima parte (`loadingMore`).
  - `data-error`: A próxima parte falhou (`loadMoreError`).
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

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListColumns](https://geminexus.github.io/Reactify/api/tipos/ListColumns.md), [ListDivider](https://geminexus.github.io/Reactify/api/tipos/ListDivider.md), [ListEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/ListEndSlotVars.md), [ListItemContent](https://geminexus.github.io/Reactify/api/tipos/ListItemContent.md), [ListItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ListItemDomProps.md), [ListItemRenderState](https://geminexus.github.io/Reactify/api/tipos/ListItemRenderState.md), [ListLayout](https://geminexus.github.io/Reactify/api/tipos/ListLayout.md), [ListMediaFrame](https://geminexus.github.io/Reactify/api/tipos/ListMediaFrame.md), [ListMediaSize](https://geminexus.github.io/Reactify/api/tipos/ListMediaSize.md), [ListPart](https://geminexus.github.io/Reactify/api/tipos/ListPart.md), [ListSlotProps](https://geminexus.github.io/Reactify/api/tipos/ListSlotProps.md), [ListSlots](https://geminexus.github.io/Reactify/api/tipos/ListSlots.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/List.json](https://geminexus.github.io/Reactify/api/List.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
