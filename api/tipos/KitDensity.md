# KitDensity

Altura e espaçamento. `default` é o tamanho atual do kit.

A densidade chega por duas vias:
- **Padrões do React** (`KitProvider defaults` e `KitDefaults`): valem em
  toda peça com `density`.
- **`data-density` num ancestral** (`foundations/density.css`, sem React):
  vale só nas peças que leem as variáveis de `densityClass` (campos com
  moldura, `Card` e `ListItem`), quando nem a prop nem um padrão do React
  definem a densidade. A prop ou o padrão vencem o atributo.

`DataTable`, `Chip` e o esqueleto de tabela (`Skeleton`
`preset="table"`) têm degraus próprios e seguem só a prop e os padrões do
React; sem eles, ficam no padrão do componente.

Nas peças, `density` aceita valor por breakpoint (`{ base: "compact", md:
"default" }`, `{ mobile: "compact" }`), resolvido por CSS (`densityClass`).

```tsx
import type { KitDensity } from "@geminexus/reactify";
```

## Definição

```ts
type KitDensity = "default" | "comfortable" | "compact";
```

## Usado em

- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `density`
- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `density`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `density`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `density`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `density`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `density`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `density`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `density`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `density`
- [List](https://geminexus.github.io/Reactify/api/List.md): `density`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `density`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `density`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `density`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `density`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `density`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `density`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `density`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `density`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `density`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `density`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [FieldBoxStyle](https://geminexus.github.io/Reactify/api/tipos/FieldBoxStyle.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitDensity.json](https://geminexus.github.io/Reactify/api/types/KitDensity.json).
