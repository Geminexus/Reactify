# FilterFieldConfig

Campo de filtro: o mesmo `FieldConfig` do formulário, com rótulo em texto.
O rótulo vira o texto da pílula aplicada e o nome acessível do botão que a
remove, então não aceita componente. Também não aceita controle próprio
(`component`): o filtro desenha o controle do `type`.

```tsx
import type { FilterFieldConfig } from "@geminexus/reactify";
```

## Definição

```ts
type FilterFieldConfig<V extends FieldValues = FieldValues> = FieldConfig<V> & {
  label: string;
  component?: never;
  customErrorHandling?: never;
  /**
   * No modo painel (`collapse`), o campo fica à vista na barra, ao lado do
   * botão "Filtros", e aplica como na grade (o texto, depois da pausa). Na
   * grade, não muda nada.
   */
  inline?: boolean;
};
```

Tipos do kit citados: [FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md).

## Usado em

- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `fields`

## Citado pelos tipos

[DataTableFilterField](https://geminexus.github.io/Reactify/api/tipos/DataTableFilterField.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FilterFieldConfig.json](https://geminexus.github.io/Reactify/api/types/FilterFieldConfig.json).
