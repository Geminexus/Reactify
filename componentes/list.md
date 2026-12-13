# List

Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, os estados de carregando, vazio e erro e a rolagem infinita (`hasMore` e `onEndReached`).

```tsx
import { List, ListItem, ListItemPosition, ListItemCover, ListItemMedia, ListItemTitle, ListItemDescription, ListItemDetails, ListItemMeta, ListItemStatus, ListItemActions } from "@geminexus/reactify";
```

## API

### List

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: R) => void` | Abre o item na mesma tela (o título vira um botão esticado). Vale para o item sem `href` nem `onClick` próprios, e nunca para o desabilitado. |
| `onEndReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o fim da lista chega a `loadAhead` do rolador da área visível, com `hasMore` e sem carga em voo (de nenhuma das bordas) nem `loadMoreError`. É chamada no máximo uma vez por estado: de novo só quando algo muda (o fim sai e volta à vista, uma carga termina, o erro some, `items` cresce). O "Tentar de novo" do erro também a chama. Uma página por vez: devolvendo uma promessa (o `fetchNextPage` do TanStack Query, direto), o kit a guarda como carga em voo até ela terminar, mesmo sem `loadingMore`, e nenhuma borda pede outra no meio (sem rajada na rolagem rápida, sem cancelar a página em voo). @example <List label="Pedidos" items={pages.items} render={toItem} hasMore={pages.hasMore} onEndReached={pages.loadMore} loadingMore={pages.loading} loadMoreError={pages.error} /> |
| `onStartReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o começo da lista chega a `loadAhead` acima da área visível, com `hasPrevious` e sem carga em voo. Mesmas regras do `onEndReached` (uma vez por estado; promessa = carga em voo). Com ela, o item do topo fica parado quando os anteriores entram acima (âncora de rolagem do kit, que também vale no Safari) e a animação padrão passa a ser só a entrada (`animate="enter"`). @example <List label="Clientes" items={items} render={toItem} hasPrevious={query.hasPreviousPage} onStartReached={() => query.fetchPreviousPage()} hasMore={query.hasNextPage} onEndReached={() => query.fetchNextPage()} /> |

#### Slots

- `slots.end`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ListEndSlotVars>`

#### Partes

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

### ListItem

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClick` | `() => void` | Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links de dentro. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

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

### ListItemPosition

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ListItemCover

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |
| `size` | `ListCoverSize` | `"lg"` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ListCoverSize](https://geminexus.github.io/Reactify/api/tipos/ListCoverSize.md).

### ListItemMedia

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |
| `size` | `ListMediaSize` | `"md"` |  |
| `frame` | `ListMediaFrame` | `"plate"` |  |
| `accent` | `ListAccent` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ListAccent](https://geminexus.github.io/Reactify/api/tipos/ListAccent.md), [ListMediaFrame](https://geminexus.github.io/Reactify/api/tipos/ListMediaFrame.md), [ListMediaSize](https://geminexus.github.io/Reactify/api/tipos/ListMediaSize.md).

### ListItemTitle

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ListItemDescription

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ListItemDetails

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ListItemMeta

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ListItemStatus

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ListItemActions

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — |  |
| `actions` | `ReadonlyArray<ActionConfig>` | — |  |
| `menuProps` | `ListItemActionMenuProps` | — | Props do `ActionMenu` das `actions` (raio, classes); vem do `slotProps.actionMenu` da List. |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ListItemActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ListItemActionMenuProps.md).

## Anatomia

- `className`: Raiz
- `classNames.list`
- `classNames.item`: Cada item (linha ou cartão)
- `classNames.end`
- `classNames.position`
- `classNames.cover`
- `classNames.media`: Placa da mídia
- `classNames.title`
- `classNames.description`
- `classNames.reason`
- `classNames.details`: Linha de dados secundários
- `classNames.meta`
- `classNames.status`
- `classNames.actions`: Menu de ações

## Peças

### ListItem

Um item de lista: ícone ou mídia, título, descrição, `meta` e ações. Por props, na `List ordered`, a posição entra sozinha. `href` ou `onClick` o tornam clicável, e `disabled` aceita o motivo (`disabled="Sem estoque"`). Vale na forma por props ou composta, com `ListItemMedia`, `ListItemTitle` e as outras peças. Dentro da `List` é o próprio `li`; sozinho, serve para montar uma lista própria.

```tsx title="list-item.tsx"
import { Button, ListItem } from "@geminexus/reactify";
import { DownloadIcon, FileTextIcon } from "lucide-react";

const invoices = [
  {
    id: "0042",
    customer: "Papelaria Ponto Final",
    note: "Vence em 10 de dezembro; boleto enviado ao cliente.",
    when: "há 2 dias",
  },
  {
    id: "0043",
    customer: "Restaurante Maré Alta",
    note: "Paga com cartão em 3 vezes; a primeira parcela já caiu.",
    when: "ontem",
  },
  {
    id: "0044",
    customer: "Empório Vila Rica",
    note: "Aguardando o pedido de compra do cliente para emitir a nota.",
    when: "hoje",
  },
];

function RecentInvoices() {
  return (
    // O ListItem é só o desenho: a lista (`ul`) e o papel ficam com quem o usa.
    <ul aria-label="Faturas recentes" className="m-0 flex w-full list-none flex-col p-0">
      {invoices.map((invoice) => (
        <li key={invoice.id}>
          <ListItem
            icon={<FileTextIcon aria-hidden />}
            title={`Fatura ${invoice.id} · ${invoice.customer}`}
            description={invoice.note}
            meta={invoice.when}
            actions={
              <Button size="icon" variant="text" aria-label={`Baixar a fatura ${invoice.id}`}>
                <DownloadIcon aria-hidden />
              </Button>
            }
          />
        </li>
      ))}
    </ul>
  );
}
```

[API do ListItem](https://geminexus.github.io/Reactify/api/ListItem.md)

## Guia

### Props

#### Linhas com ações e carimbo

`render` converte cada registro no conteúdo do item: título, descrição, `details`, o carimbo em `status` e as `actions` (com o motivo do desabilitado). Abaixo de 640px de lista (`sm`), o carimbo desce para baixo do texto.

```tsx title="tarefas-da-equipe.tsx"
import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleDotIcon,
  ClipboardListIcon,
  LoaderCircleIcon,
  OctagonXIcon,
  UserPlusIcon,
} from "lucide-react";
import { useState } from "react";

import { tasks as initialTasks, type TaskStatus } from "./tarefas";

const statuses = {
  todo: { label: "A fazer", color: "neutral", icon: <CircleDotIcon /> },
  doing: { label: "Em andamento", color: "progress", icon: <LoaderCircleIcon /> },
  blocked: { label: "Bloqueada", color: "danger", icon: <OctagonXIcon /> },
  done: { label: "Concluída", color: "success", icon: <CircleCheckIcon /> },
} satisfies Record<TaskStatus, ChipAppearance>;

function TeamTasks() {
  const [tasks, setTasks] = useState(initialTasks);
  const finish = (id: string) =>
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, status: "done" } : task)),
    );
  return (
    <List
      className="w-full"
      label="Tarefas da equipe"
      divider="line"
      items={tasks}
      empty={{ icon: <ClipboardListIcon aria-hidden />, title: "Nenhuma tarefa por aqui" }}
      render={(task) => ({
        id: task.id,
        title: task.title,
        description: task.notes,
        details: (
          <>
            <span>{task.assignee ?? "Sem responsável"}</span>
            <span>Prazo: {task.due}</span>
          </>
        ),
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[task.status].color}
            prependIcon={statuses[task.status].icon}
          >
            {statuses[task.status].label}
          </Chip>
        ),
        actions: [
          {
            id: "concluir",
            label: "Concluir",
            icon: <CheckIcon aria-hidden />,
            disabled: task.status === "done" ? "A tarefa já está concluída." : false,
            onSelect: () => finish(task.id),
          },
          {
            id: "atribuir",
            label: "Atribuir",
            icon: <UserPlusIcon aria-hidden />,
            onSelect: () => toast(`Escolha quem assume "${task.title}"`),
          },
        ],
      })}
    />
  );
}
```

```ts title="tarefas.ts"
export type TaskStatus = "todo" | "doing" | "blocked" | "done";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: TaskStatus;
}

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Conferir o inventário do Depósito Sul",
    notes: "Contar as prateleiras A a F e anotar as divergências na planilha do mês.",
    assignee: "Carla Mendonça",
    due: "hoje",
    status: "doing",
  },
  {
    id: "t2",
    title: "Renovar o contrato com a transportadora",
    notes: "Aguardando a proposta nova da Via Norte, com o frete por região.",
    assignee: "Bruno Takahashi",
    due: "amanhã",
    status: "blocked",
  },
  {
    id: "t3",
    title: "Atualizar as fotos da coleção de verão",
    due: "sex., 11 dez",
    status: "todo",
  },
  {
    id: "t4",
    title: "Enviar o fechamento de novembro ao financeiro",
    assignee: "Ana Lúcia Ferreira",
    due: "ontem",
    status: "done",
  },
];
```

#### Mídia e fio recuado

`layout="media"` põe um ícone, avatar ou miniatura antes do texto, e `divider="inset"` recua o fio até o texto. `accent` tinge a placa com a cor da situação, como reforço do carimbo.

```tsx title="entregas-do-dia.tsx"
import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import { CircleCheckIcon, MapPinIcon, OctagonXIcon, RotateCcwIcon, TruckIcon } from "lucide-react";

type DeliveryStatus = "route" | "delivered" | "failed";

const deliveries = [
  {
    id: "d1",
    recipient: "Mercado Bom Preço",
    address: "Rua das Flores, 120 · Centro",
    window: "8h–10h",
    status: "delivered",
  },
  {
    id: "d2",
    recipient: "Padaria Pão Quente",
    address: "Av. Brasil, 2.045 · Jardim América",
    window: "10h–12h",
    status: "route",
  },
  {
    id: "d3",
    recipient: "Farmácia Vida Plena",
    address: "Rua Sete de Setembro, 88, sala 4 · Vila Nova",
    window: "13h–15h",
    status: "failed",
  },
] satisfies { status: DeliveryStatus; [key: string]: string }[];

const statuses = {
  route: { label: "Em rota", color: "progress", icon: <TruckIcon /> },
  delivered: { label: "Entregue", color: "success", icon: <CircleCheckIcon /> },
  failed: { label: "Ausente", color: "danger", icon: <OctagonXIcon /> },
} satisfies Record<DeliveryStatus, ChipAppearance>;

// A placa do ícone ganha a cor da situação: reforço do carimbo, não o sinal.
const accents = { route: "progress", delivered: "success", failed: "danger" } as const;

function DeliveriesOfTheDay() {
  return (
    <List
      className="w-full"
      label="Entregas de hoje"
      layout="media"
      divider="inset"
      items={deliveries}
      render={(delivery) => ({
        id: delivery.id,
        title: delivery.recipient,
        description: delivery.address,
        media: <MapPinIcon aria-hidden />,
        accent: accents[delivery.status],
        details: <span>Janela {delivery.window}</span>,
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[delivery.status].color}
            prependIcon={statuses[delivery.status].icon}
          >
            {statuses[delivery.status].label}
          </Chip>
        ),
        actions:
          delivery.status === "failed"
            ? [
                {
                  id: "reagendar",
                  label: "Reagendar",
                  icon: <RotateCcwIcon aria-hidden />,
                  onSelect: () => toast.success(`Entrega de ${delivery.recipient} reagendada`),
                },
              ]
            : undefined,
      })}
    />
  );
}
```

#### Grade com colunas por breakpoint

`layout="grid"` desenha cartões, e `columns` dá as colunas pela largura da própria lista, não da tela: aqui uma, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). Clicar escolhe o produto (`onItemClick` e `selected`). Troque a largura do quadro.

```tsx title="produtos-em-grade.tsx"
import { List, useFormat } from "@geminexus/reactify";
import { useState } from "react";
import { CoffeeIcon, CupSodaIcon, LampDeskIcon, NotebookIcon, SproutIcon } from "lucide-react";

const products = [
  {
    sku: "CAF-006",
    name: "Cafeteira italiana 6 xícaras",
    price: 189.9,
    stock: 148,
    icon: CoffeeIcon,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    price: 239,
    stock: 6,
    icon: LampDeskIcon,
  },
  { sku: "CAD-A5P", name: "Caderno pautado A5", price: 32.5, stock: 0, icon: NotebookIcon },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", price: 89, stock: 12, icon: CupSodaIcon },
  { sku: "VAS-030", name: "Vaso de cerâmica 30 cm", price: 74.9, stock: 73, icon: SproutIcon },
];

function ProductGrid() {
  const { formatNumber, formatCount } = useFormat();
  const [chosen, setChosen] = useState("LUM-112");
  return (
    <List
      className="w-full"
      label="Produtos"
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      items={products}
      onItemClick={(product) => setChosen(product.sku)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <product.icon aria-hidden />,
        details: (
          <>
            <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
            </span>
          </>
        ),
        selected: product.sku === chosen,
      })}
    />
  );
}
```

#### Capa na grade

`cover` põe a capa no topo do cartão da grade, de ponta a ponta, em qualquer densidade; o clique nela abre o item. Nas linhas, sem `media`, a mesma capa vira a miniatura (`mediaSize`, padrão `lg`, 56px). Com `layout={{ base: "media", md: "grid" }}`, o celular mostra as linhas com miniatura e a tela a partir de 768px (`md`), os cartões com capa. Use uma `Image` com `aspect` e `alt=""`: o título já nomeia o item. Na composição, a parte é o `ListItemCover`.

```tsx title="produtos-com-capa.tsx"
import { Image, List } from "@geminexus/reactify";
import { useState } from "react";

import { products } from "./produtos-com-foto";

function ProductCovers() {
  const [chosen, setChosen] = useState("mochila");
  return (
    <List
      className="w-full"
      label="Produtos"
      // Miniatura nas linhas do celular; capa no topo do cartão a partir do `md`.
      layout={{ base: "media", md: "grid" }}
      columns={{ base: 2, sm: 3, md: 4 }}
      items={products}
      onItemClick={(product) => setChosen(product.id)}
      render={(product) => ({
        id: product.id,
        title: product.name,
        // A luminária fica sem descrição: o cartão encolhe sem buraco.
        description: product.id === "luminaria" ? undefined : product.price,
        // Sem foto, a `Image` mostra a reserva no mesmo tamanho.
        cover: <Image src={product.photo} alt="" aspect="square" />,
        selected: product.id === chosen,
      })}
    />
  );
}
```

```ts title="produtos-com-foto.ts"
// Os produtos com foto da capa (o exemplo da List com capa). Fotos
// ilustradas em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto do produto.
const picture = (width: number, height: number, background: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="${background}"/>${shape}</svg>`,
  )}`;

export interface Product {
  id: string;
  name: string;
  price: string;
  photo?: string;
}

export const products: Product[] = [
  {
    id: "caneca",
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 49,90",
    photo: picture(
      480,
      480,
      "#E8DFD3",
      '<rect x="150" y="150" width="150" height="190" rx="18" fill="#3D6FA8"/><path d="M300 190h28a40 40 0 0 1 0 80h-28" fill="none" stroke="#3D6FA8" stroke-width="22"/><ellipse cx="240" cy="355" rx="130" ry="14" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "mochila",
    name: "Mochila de lona com bolso para notebook de até 15 polegadas",
    price: "R$ 289,00",
    photo: picture(
      480,
      480,
      "#DCE7F3",
      '<rect x="140" y="120" width="200" height="250" rx="40" fill="#4F7F52"/><rect x="175" y="240" width="130" height="90" rx="14" fill="#3F6842"/><path d="M190 120v-24a50 50 0 0 1 100 0v24" fill="none" stroke="#3F6842" stroke-width="16"/>',
    ),
  },
  { id: "luminaria", name: "Luminária de mesa articulada", price: "R$ 159,00" },
  {
    id: "vaso",
    name: "Vaso de barro",
    price: "R$ 79,90",
    photo: picture(
      480,
      480,
      "#EFE3D3",
      '<path d="M190 140h100l-12 40c50 30 60 120 20 180H182c-40-60-30-150 20-180z" fill="#B0603F"/><path d="M240 140c-10-40 10-70 40-90" fill="none" stroke="#4F7F52" stroke-width="10"/>',
    ),
  },
];
```

#### Código à esquerda, preload e numeração

`mediaSize="auto"` e `mediaFrame="none"` deixam o código do produto ocupar a mídia, em fonte mono por `classNames.media`. `itemProps` põe eventos e `data-*` no `li` de cada item: aqui o ponteiro dispara o preload. `ordered` numera a lista (`start` muda o primeiro número, útil na página 2). Para um item próprio, `renderItem` com `getItemId` devolve um `ListItem` composto com `ListItemTitle`, `ListItemDescription`, `ListItemDetails` e as outras partes.

```tsx title="produtos-por-codigo.tsx"
import { Stack, List, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const products = [
  { sku: "CAF-006", name: "Cafeteira italiana 6 xícaras", supplier: "Casa Ponto", stock: 148 },
  { sku: "LUM-112", name: "Luminária de mesa articulada", supplier: "Ilumina Sul", stock: 6 },
  { sku: "CAD-A5P", name: "Caderno pautado A5", supplier: "Papelaria Ponto Final", stock: 0 },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", supplier: "Casa Ponto", stock: 12 },
];

const bestSellers = [
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", sold: 1240 },
  { sku: "CAF-006", name: "Cafeteira italiana 6 xícaras", sold: 980 },
  { sku: "CAD-A5P", name: "Caderno pautado A5", sold: 733 },
];

function ProductsByCode() {
  const { formatCount } = useFormat();
  const [preloaded, setPreloaded] = useState<string>();
  return (
    <Stack className="w-full" gap="lg">
      <List
        className="w-full"
        label="Produtos por código"
        layout="media"
        mediaSize="auto"
        mediaFrame="none"
        classNames={{ media: "w-20 font-mono text-meta" }}
        items={products}
        itemProps={(product) => ({
          onPointerEnter: () => setPreloaded(product.sku),
          "data-preloaded": product.sku === preloaded ? "" : undefined,
        })}
        render={(product) => ({
          id: product.sku,
          href: `/produtos/${product.sku}`,
          media: product.sku,
          title: product.name,
          description: product.supplier,
          meta: product.sku === preloaded ? "pré-carregado" : undefined,
          details: (
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
            </span>
          ),
        })}
      />
      <List
        className="w-full"
        label="Mais vendidos do mês"
        ordered
        items={bestSellers}
        render={(product) => ({
          id: product.sku,
          title: product.name,
          details: <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>,
        })}
      />
    </Stack>
  );
}
```

#### Meta em coluna

O `meta` fica na linha do título, e a descrição usa a linha de baixo inteira. Com `metaLayout="column"` (ou o padrão em `KitDefaults.ListItem`), ele vira uma coluna ao lado do título e da descrição: cada filho de bloco é uma linha, aqui o código e os pacotes, e a descrição para antes dela. Por props, na lista `ordered`, a posição entra sozinha.

```tsx title="meta-em-coluna.tsx"
import { List, ListItem, useFormat } from "@geminexus/reactify";

const deliveries = [
  {
    id: "A-12",
    customer: "Papelaria Ponto Final",
    address: "Rua das Flores, 120 · sala 4, fundos",
    packages: 3,
  },
  {
    id: "B-07",
    customer: "Restaurante Maré Alta",
    address: "Avenida Beira-Mar, 2.400 · entrega pela doca de serviço até as 10h",
    packages: 12,
  },
  { id: "C-31", customer: "Empório Vila Rica", address: "Praça Central, 8", packages: 1 },
];

function DeliveryQueue() {
  const { formatPlural } = useFormat();
  return (
    <List
      label="Fila de entregas"
      ordered
      items={deliveries}
      getItemId={(delivery) => delivery.id}
      renderItem={(delivery) => (
        <ListItem
          // O código e os pacotes em coluna, ao lado do título e da descrição.
          metaLayout="column"
          title={delivery.customer}
          description={delivery.address}
          meta={
            <>
              <div className="text-title text-foreground">{delivery.id}</div>
              <div>{formatPlural(delivery.packages, { one: "# pacote", other: "# pacotes" })}</div>
            </>
          }
        />
      )}
    />
  );
}
```

#### Rolagem infinita

`hasMore` e `onEndReached` carregam o resto conforme a pessoa rola: o kit chama `onEndReached` quando o fim chega a meia altura do rolador (o `main` da casca; fora dela, a tela), no máximo uma vez por estado. Num rolador próprio (painel com rolagem, `Dialog`), a lista carrega quando o fim aparece, sem antecipar. `loadingMore` desenha o esqueleto no fim, e `loadMoreError` troca o esqueleto pelo aviso com **Tentar de novo**, que chama `onEndReached`. Sem mais itens, `endLabel` (padrão: `messages.listEnd`; `false` some) fecha a lista. Num rolador próprio, `scrollRoot` (o elemento) volta a antecipar a carga; `slots.end` troca o fim inteiro (um botão **Carregar mais** com o `retry`, sem a carga automática), e `slotProps.end` leva atributos à área do fim. Aqui cada parte leva 1,2 s e a 2ª falha uma vez.

```tsx title="rolagem-infinita.tsx"
import { List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useRef, useState } from "react";

interface Order {
  id: string;
  customer: string;
  total: number;
}

const customers = ["Papelaria Ponto Final", "Casa Aurora", "Mercadinho Sol", "Oficina do Vale"];
const pageSize = 10;
const totalOrders = 30;

const orders: Order[] = Array.from({ length: totalOrders }, (_, index) => ({
  id: `#${4800 + index}`,
  customer: customers[index % customers.length]!,
  total: 120 + ((index * 37) % 400),
}));

function InfiniteOrders() {
  const { formatNumber } = useFormat();
  const [loaded, setLoaded] = useState(pageSize);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ detail: string } | null>(null);
  // Simula uma falha na 2ª página: a primeira tentativa erra, a seguinte acerta.
  const failed = useRef(false);

  const loadMore = () => {
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (loaded === pageSize && !failed.current) {
        failed.current = true;
        setError({ detail: "Não foi possível carregar mais pedidos." });
        return;
      }
      setLoaded((count) => Math.min(count + pageSize, totalOrders));
    }, 1200);
  };

  return (
    <List
      label="Pedidos"
      items={orders.slice(0, loaded)}
      render={(order) => ({
        id: order.id,
        title: `Pedido ${order.id}`,
        description: order.customer,
        media: <PackageIcon aria-hidden />,
        details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
      })}
      hasMore={loaded < totalOrders}
      onEndReached={loadMore}
      loadingMore={loading}
      loadMoreError={error}
      layout="media"
    />
  );
}
```

#### Rolagem infinita em grade

Em `layout="grid"` o esqueleto do fim ocupa uma fileira de cartões, nas mesmas colunas da lista. A parte `end` (`classNames.end`) e os `data-loading` e `data-error` dela estilizam a área do fim.

```tsx title="rolagem-infinita-grade.tsx"
import { List } from "@geminexus/reactify";
import { BoxIcon } from "lucide-react";
import { useState } from "react";

const products = Array.from({ length: 24 }, (_, index) => ({
  sku: `PRD-${100 + index}`,
  name: `Produto ${100 + index}`,
}));

function InfiniteGrid() {
  const [loaded, setLoaded] = useState(9);
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    setLoading(true);
    setTimeout(() => {
      setLoaded((count) => Math.min(count + 9, products.length));
      setLoading(false);
    }, 1200);
  };

  return (
    <List
      label="Produtos"
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      items={products.slice(0, loaded)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <BoxIcon aria-hidden />,
      })}
      hasMore={loaded < products.length}
      onEndReached={loadMore}
      loadingMore={loading}
    />
  );
}
```

#### Carregando, vazio e erro

`loading` sem itens desenha o esqueleto; com itens, eles ficam e aparece a marca Atualizando. `empty` diz o que falta e a ação que resolve, e a `query` com erro oferece Tentar de novo.

```tsx title="estados.tsx"
import { ButtonToggle, List, Stack } from "@geminexus/reactify";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import type { Task } from "./tarefas";

const states = [
  { value: "loading", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
];

function ListStates() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  const retry = () => setSelected(["loading"]);
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da lista"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      <List
        label="Tarefas da equipe"
        divider="line"
        items={[] as Task[]}
        loading={state === "loading"}
        query={state === "error" ? { status: "error", refetch: retry } : undefined}
        empty={{
          icon: <ClipboardListIcon aria-hidden />,
          title: "Nenhuma tarefa por aqui",
          description: "As tarefas da equipe aparecem aqui quando alguém cria a primeira.",
          action: { label: "Criar tarefa", icon: <PlusIcon aria-hidden />, onSelect: retry },
        }}
        render={(task) => ({ id: task.id, title: task.title, description: task.notes })}
      />
    </Stack>
  );
}
```

```ts title="tarefas.ts"
export type TaskStatus = "todo" | "doing" | "blocked" | "done";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: TaskStatus;
}

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Conferir o inventário do Depósito Sul",
    notes: "Contar as prateleiras A a F e anotar as divergências na planilha do mês.",
    assignee: "Carla Mendonça",
    due: "hoje",
    status: "doing",
  },
  {
    id: "t2",
    title: "Renovar o contrato com a transportadora",
    notes: "Aguardando a proposta nova da Via Norte, com o frete por região.",
    assignee: "Bruno Takahashi",
    due: "amanhã",
    status: "blocked",
  },
  {
    id: "t3",
    title: "Atualizar as fotos da coleção de verão",
    due: "sex., 11 dez",
    status: "todo",
  },
  {
    id: "t4",
    title: "Enviar o fechamento de novembro ao financeiro",
    assignee: "Ana Lúcia Ferreira",
    due: "ontem",
    status: "done",
  },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva ao título de cada item com destino e ao menu de ações. |
| `Enter` | Abre o item (o link ou o `onItemClick`). |

- A lista tem o nome do `label`; cada item é um `li`.
- Na `List`, o `ListItem` é o próprio `li`; `ordered` usa `ol`, e a raiz é uma `div` que recebe `className` e as props nativas.
- O item atual (`selected`) marca `aria-current="true"`.
- O item desabilitado não abre e o menu dele sai do Tab; passe o motivo em `disabled` (`disabled="Sem estoque"`), mostrado sob a descrição.

## Quando usar e quando não usar

Use para registros que se leem um a um: tarefas, entregas, clientes, produtos.

- Para comparar por coluna, ordenar e marcar em lote, use a **DataTable**.
- Para escolher entre opções de um campo, use os campos de escolha.

## Veja também

- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md)
