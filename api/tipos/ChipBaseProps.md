# ChipBaseProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ChipBaseProps extends KitCommonProps {
  /** Papel: um tom do kit ou uma cor livre. Padrão: `neutral`. */
  color?: KitColor;
  /**
   * Altura e espaçamento. Aceita valor por breakpoint (`{ base: "compact", md:
   * "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular
   * volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /**
   * Alvo e escala do chip. `md`: o de hoje (a altura sai da densidade). `lg`:
   * a altura do `Button` `lg` (48px no celular, 40px de `sm:` em diante), com o
   * conteúdo centrado na linha; para chip tocado no celular. Aceita valor por
   * breakpoint (`{ base: "lg", md: "md" }`). Padrão: `md`.
   */
  size?: Responsive<ChipSize>;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  prependIcon?: ReactNode;
  /** Ícone depois do rótulo. Decorativo: fica fora do nome acessível. */
  appendIcon?: ReactNode;
  /**
   * Em andamento: o `prependIcon` gira; sem ele, gira o ícone `loading` do
   * `KitProvider`. Parado com movimento reduzido.
   */
  loading?: boolean;
  /** Rótulo do chip: texto curto, quebra em qualquer ponto sem corte. */
  children: ReactNode;
  /**
   * Classes por parte (`chipParts`): `prependIcon`, `appendIcon`, `label` e
   * `close`. A parte que não aparece não recebe classe. Cada parte aceita
   * texto ou função do estado (`ChipClassState`):
   * `{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }`.
   */
  classNames?: ClassNames<ChipPart, ChipClassState>;
  /**
   * Props das subpeças do kit (`ChipSlotProps`): `tooltip`, a dica do motivo do
   * `disabled` em texto (lado, alinhamento e classes do balão).
   *
   * @example
   * <Chip onClick={filtrar} disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Brinquedos</Chip>
   */
  slotProps?: SlotProps<ChipSlotProps>;
}
```

Tipos do kit citados: [ChipClassState](https://geminexus.github.io/Reactify/api/tipos/ChipClassState.md), [ChipPart](https://geminexus.github.io/Reactify/api/tipos/ChipPart.md), [ChipSize](https://geminexus.github.io/Reactify/api/tipos/ChipSize.md), [ChipSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipSlotProps.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[ChipProps](https://geminexus.github.io/Reactify/api/tipos/ChipProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipBaseProps.json](https://geminexus.github.io/Reactify/api/types/ChipBaseProps.json).
