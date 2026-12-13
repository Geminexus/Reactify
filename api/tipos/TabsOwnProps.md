# TabsOwnProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface TabsOwnProps extends KitCommonProps {
  /** As abas, na ordem: `value`, rótulo, ícone e contagem opcionais, e o conteúdo do painel. */
  tabs: ReadonlyArray<TabConfig>;
  /**
   * Controlado: vence a rota. Sem `value`, vale a aba de `href` que casa o
   * `currentPath` do `KitProvider` e, senão, a escolhida (estado interno).
   */
  value?: string;
  /**
   * Aba inicial sem controlar. Aba desabilitada ou inexistente avisa em
   * desenvolvimento. Padrão: a primeira aba habilitada.
   */
  defaultValue?: string;
  /** Recebe o `value` da aba escolhida. */
  onValueChange?: (value: string) => void;
  /** `line` (padrão): fio sob a aba ativa. `pill`: abas em pílula, a ativa preenchida. */
  variant?: "line" | "pill";
  /**
   * Papel da cor da aba ativa: um tom do kit ou uma cor livre. No `pill`, a
   * pílula cheia na cor, com o texto no contraste dela; no `line`, o fio e o
   * texto na cor. `neutral` é o desenho sem cor (a pílula em papel batido com
   * fio, o fio no tom do texto). Padrão: `primary`.
   */
  color?: KitColor;
  /** As abas dividem a largura toda da lista; com estouro, cada uma volta ao tamanho do rótulo. */
  grow?: boolean;
  /**
   * Quais painéis ficam montados (escondidos) quando a aba não está ativa:
   * - `"visited"` (padrão): os já abertos ao menos uma vez. O que a pessoa
   *   digitou num painel sobrevive à troca de aba, e o painel nunca aberto
   *   não monta (nem busca dados).
   * - `true`: todos, desde o início.
   * - `false`: só o ativo; trocar de aba desmonta o anterior.
   *
   * Aba com `href` segue a rota: o painel dela desmonta ao sair, em qualquer
   * modo.
   */
  keepMounted?: boolean | "visited";
  /**
   * `horizontal` (padrão): a lista sobre os painéis. `vertical`: a lista à
   * esquerda do painel, com as setas de cima e de baixo; com o contêiner (a
   * largura da raiz) abaixo de `md` (768px), volta à horizontal, que não
   * espreme o painel. A raiz deve ocupar a largura do contêiner (bloco, o
   * padrão): dentro de um pai que a encolhe ao conteúdo (flex em linha,
   * `inline-block`), a largura dela passaria a depender da orientação.
   *
   * Aceita valor por breakpoint (`{ base: "horizontal", lg: "vertical" }`),
   * pela tela ou pelo contêiner em volta (cartão, painel); a vertical segue
   * pedindo a raiz a partir de `md`. Resolvido por JS, porque muda o
   * `aria-orientation` e as setas: no servidor vale o da `base`, e a troca
   * acontece na hidratação.
   */
  direction?: Responsive<"horizontal" | "vertical">;
  /**
   * Onde as abas ficam na lista horizontal: `start` (padrão), `center` ou
   * `end`. Sem efeito com `grow` (as abas já ocupam a largura toda; avisa em
   * desenvolvimento). Com `direction="vertical"`, só vale quando a lista cai
   * para a horizontal num contêiner estreito. Com estouro, a lista rola a
   * partir do início.
   */
  align?: "start" | "center" | "end";
  /** Nome acessível da lista de abas. */
  label: string;
  /** Classes da raiz (lista e painéis). */
  className?: string;
  /**
   * Classes por parte (`tabsParts`): `listFrame` (a moldura da faixa com os
   * botões de rolar), `list` (a faixa de abas), `tab` (cada
   * aba), `count` (a contagem), `panel` (cada painel com `content`),
   * `indicator` (o fio ou a pílula da aba ativa) e `scrollButton` (os botões
   * de rolar das pontas, só quando a lista estoura).
   * A altura da aba muda a partir de `md` (768px): para vencer, use a mesma
   * variante (`md:h-12`). Cada parte aceita texto ou função do estado
   * (`TabsClassState`): `{ tab: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<TabsPart, TabsClassState>;
  /**
   * Conteúdo de cada aba (`tab`): recebe `{ tab, active }` e o padrão (ícone,
   * rótulo e contagem), para embrulhá-lo, por exemplo com um selo "Novo". O
   * nome acessível segue o texto do conteúdo; com `count`, segue o rótulo e a
   * contagem. `end`: conteúdo na ponta final da faixa, dentro dela (a
   * ordem da lista ao lado das abas, um filtro): fica preso junto com a faixa
   * quando ela é `sticky` (`classNames.listFrame`) e não rola com as abas.
   * Recebe `{ value }`, a aba ativa.
   *
   * @example
   * slots={{ end: ({ value }) => value === "songs" && <SortSelect /> }}
   */
  slots?: Slots<{ tab: { tab: TabConfig; active: boolean }; end: TabsEndSlotVars }>;
  /**
   * Props de cada elemento da aba (o gatilho, ou o link com `href`): eventos,
   * `data-*`, `aria-*`, `className`, `style`. O kit vence no que ele põe
   * (`role`, `aria-selected`, `data-active`…); `className` e `style` somam e os
   * eventos encadeiam, o do kit primeiro.
   *
   * @example
   * itemProps={(tab) => ({ "data-testid": `aba-${tab.value}` })}
   */
  itemProps?: (tab: TabConfig, state: TabItemState) => ItemDomProps | undefined;
  /**
   * Props das subpeças do kit (`TabsSlotProps`): `scrollButton` e `tooltip`.
   * Aceita padrão pelo `KitDefaults` (chave `Tabs`); a instância vence.
   *
   * @example
   * <Tabs label="Seções" tabs={tabs} slotProps={{ tooltip: { side: "bottom" } }} />
   */
  slotProps?: SlotProps<TabsSlotProps>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TabConfig](https://geminexus.github.io/Reactify/api/tipos/TabConfig.md), [TabItemState](https://geminexus.github.io/Reactify/api/tipos/TabItemState.md), [TabsClassState](https://geminexus.github.io/Reactify/api/tipos/TabsClassState.md), [TabsEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/TabsEndSlotVars.md), [TabsPart](https://geminexus.github.io/Reactify/api/tipos/TabsPart.md), [TabsSlotProps](https://geminexus.github.io/Reactify/api/tipos/TabsSlotProps.md).

## Citado pelos tipos

[TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TabsOwnProps.json](https://geminexus.github.io/Reactify/api/types/TabsOwnProps.json).
