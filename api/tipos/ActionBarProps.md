# ActionBarProps

```tsx
import type { ActionBarProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ActionBarProps
  extends Omit<ComponentPropsWithRef<"div">, "children">, KitCommonProps {
  /**
   * Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro).
   * Encolhe antes das ações. Texto solto (string ou número) corta com o texto
   * inteiro em tooltip. A largura do início vem do conteúdo e entra na medida
   * do recolher: texto longo dentro de um elemento vai num `TruncatedText`,
   * senão ele é medido já encolhido.
   */
  children?: ReactNode;
  /** Superfície da barra. Padrão: `plain`. */
  variant?: ActionBarVariant;
  /** Classes por parte (`actionBarParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionBarPart>;
  /** A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). */
  primaryAction?: ActionConfig;
  /** As demais ações, na ordem em que aparecem. Padrão: nenhuma. */
  actions?: ReadonlyArray<ActionConfig>;
  /**
   * Largura, em px, que sobra para as ações (a barra menos o início) abaixo
   * da qual só a primária e as ações `overflow: "never"` ficam à vista e as
   * demais vão para "Mais ações". Acima dela, a barra recolhe ação por ação o
   * que não cabe, pela `priority` de cada uma (sem ela, de trás para frente).
   * A barra ocupa a largura do contêiner, então recolhe igual num painel
   * estreito, num diálogo ou no celular. Padrão: 360. `false` nunca recolhe
   * pela largura (as `always` e as destrutivas seguem no menu).
   * A barra mede a própria largura; num contêiner do tamanho do conteúdo
   * (ações num cabeçalho em linha), passe `false`. No `headerActions` do
   * `Card`, o `false` já vem por padrão.
   */
  overflowBelow?: number | false;
  /**
   * Props do elemento de cada ação (`ActionItemPropsFn`): o botão à vista, a
   * primária e o item de "Mais ações". O kit vence no estado; classes somam;
   * o clique do kit (o `onSelect`, a confirmação) roda antes do seu.
   *
   * @example
   * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}
   */
  itemProps?: ActionItemPropsFn;
  /**
   * Props das subpeças do kit (`ActionBarSlotProps`): `primaryButton`,
   * `button` e `overflowMenu`. Aceita padrão pelo `KitDefaults` (chave
   * `ActionBar`); a instância vence.
   *
   * @example
   * <ActionBar primaryAction={send} slotProps={{ primaryButton: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<ActionBarSlotProps>;
}
```

Tipos do kit citados: [ActionBarPart](https://geminexus.github.io/Reactify/api/tipos/ActionBarPart.md), [ActionBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarSlotProps.md), [ActionBarVariant](https://geminexus.github.io/Reactify/api/tipos/ActionBarVariant.md), [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md), [PageSlotProps](https://geminexus.github.io/Reactify/api/tipos/PageSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionBarProps.json](https://geminexus.github.io/Reactify/api/types/ActionBarProps.json).
