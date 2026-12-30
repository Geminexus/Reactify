# ListItemProps

```tsx
import type { ListItemProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ListItemProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children" | "onClick">, KitCommonProps {
  /** A raiz: uma `div` solta, ou o `li` da linha dentro da `List`. */
  ref?: Ref<HTMLElement>;
  /**
   * Título do item, em UI; quebra linha inteiro, sem corte. Com `title`, o
   * item é montado por props (e os `children` são o conteúdo extra sob o
   * texto); sem ele, os `children` são as partes (`ListItemTitle`,
   * `ListItemDescription`…) e cada uma se posiciona sozinha na grade.
   */
  title?: ReactNode;
  /**
   * Texto de apoio na linha de baixo: começa na coluna do título e vai até a
   * borda direita. Quebra inteiro: nunca é cortado.
   */
  description?: ReactNode;
  /** Terceira linha: dados secundários (cliente, data, valor). */
  details?: ReactNode;
  /** Ícone antes do texto, alinhado à primeira linha do título. Decorativo. */
  icon?: ReactNode;
  /**
   * Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do
   * item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é
   * lido. Com `media`, o `icon` não aparece. Na forma por props, entra sem
   * placa nem tamanho; para controlá-los, componha com `ListItemMedia`.
   */
  media?: ReactNode;
  /**
   * Capa do item (`ListItemCover`): no cartão da grade da `List`, no topo, de
   * ponta a ponta; nas linhas e fora da `List`, a miniatura de 56px na casa
   * da mídia. Com `media`, a capa só aparece na grade.
   */
  cover?: ReactNode;
  /**
   * Dado curto na ponta (data, contagem, indicador), antes das ações. No
   * padrão, na linha do título, e nunca desce; com `metaLayout="column"`, em
   * coluna própria, ao lado do título e da descrição.
   */
  meta?: ReactNode;
  /**
   * Onde o `meta` fica. `inline` (o padrão): na linha do título, e a
   * descrição usa a linha de baixo inteira. `column`: numa coluna própria que
   * ocupa as linhas do título e da descrição; cada filho de bloco (`div`) do
   * `meta` é uma linha (o código e o pacote embaixo), e a descrição para
   * antes dela. Aceita padrão pelo `KitDefaults` (chave `ListItem`).
   */
  metaLayout?: ListItemMetaLayout;
  /**
   * Situação do registro, em geral um `Chip`. De `sm` do contêiner para cima
   * fica na ponta, na linha do título; abaixo, em linha própria sob o texto.
   */
  status?: ReactNode;
  /** Botões do item, na ponta direita. */
  actions?: ReactNode;
  /** Com `title`: conteúdo extra sob o texto. Sem `title`: as partes do item. */
  children?: ReactNode;
  /**
   * O nome do item quando o título não é texto. Com o título em nó e as
   * `actions` em config (`ListItemActions`), é o nome do menu; sem ele, avisa
   * em dev e o menu usa `messages.moreActions`.
   */
  textValue?: string;
  /**
   * Destino ao abrir o item: o título vira o link do `linkRenderer`, e o item
   * todo é a área de clique. Com `onClick` junto, vale o `href` (aviso em dev).
   */
  href?: string | undefined;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado (Enter e Espaço
   * abrem). Não é o clique nativo da raiz, que pegaria o das ações e dos links
   * de dentro.
   */
  onClick?: (() => void) | undefined;
  /**
   * Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só
   * isso não basta como sinal: o pai soma um segundo (o fundo e o fio da
   * linha da List, o visto à direita da opção do Autocomplete). O item
   * só marca o estado (`data-selected`) para o estilo; na `List`, a linha leva
   * `aria-current="true"`.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, as ações inertes, e a mídia, o
   * título e as ações esmaecem. Com texto, ele é o motivo: aparece como linha
   * de apoio depois da descrição e é lido pelo leitor de tela. A descrição e
   * o `meta` ficam com o contraste normal. Na `List`, sem motivo nem
   * descrição, avisa em dev.
   */
  disabled?: boolean | string;
  /**
   * Respiro vertical. Solto, na escala de linha (4, 8 e 12px). Dentro de uma
   * `List` em linhas, na escala da célula (8, 12 e 16px), a mesma da
   * `List.density`, para o item não destoar dos irmãos; sem a prop nem padrão
   * (`KitDefaults`), herda a da lista. Fora dela, sem a prop nem padrão, segue
   * o `data-density` do ancestral (`default` sem nenhum). Aceita valor por
   * breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com
   * `{ mobile: v }`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /** Classes extras na raiz do item. */
  className?: string;
  /**
   * Classes por parte (`listItemParts`). A parte que não aparece não recebe
   * classe. Cada parte aceita texto ou função do estado (`ListItemClassState`):
   * `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<ListItemPart, ListItemClassState>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListItemClassState](https://geminexus.github.io/Reactify/api/tipos/ListItemClassState.md), [ListItemMetaLayout](https://geminexus.github.io/Reactify/api/tipos/ListItemMetaLayout.md), [ListItemPart](https://geminexus.github.io/Reactify/api/tipos/ListItemPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[AutocompleteFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/AutocompleteFieldSlotProps.md), [CommandPaletteSlotProps](https://geminexus.github.io/Reactify/api/tipos/CommandPaletteSlotProps.md), [SearchFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SearchFieldSlotProps.md), [SelectFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SelectFieldSlotProps.md), [TagsFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/TagsFieldSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListItemProps.json](https://geminexus.github.io/Reactify/api/types/ListItemProps.json).
