# KitDensity

Altura e espaçamento. `default` é o tamanho atual do kit.

Precedência, da mais forte à mais fraca: a prop `density` da peça; o
`KitDefaults` da árvore (e os `defaults` de um `KitProvider` aninhado); a
preferência da pessoa (`useKitPreferences`, `data-density` no `<html>`); a
`density` do `createKit` e o `defaults.global.density` do `KitProvider` da
raiz, que vão só por CSS (`data-kit-density` no `<html>`, sem render).
Um `data-density` num ancestral (`foundations/density.css`) troca a
subárvore, também sem React.

Sem prop nem `KitDefaults`, a peça lê as variáveis da subárvore: campos com
moldura, `Card`, `List`, `ListItem`, `DataTable`, `Chip`, `ChipGroup`,
`Alert`, `Pagination`, `ButtonToggle` e o `Skeleton` (presets `table`, `list`
e `card`). A `List` em linhas, sem densidade nenhuma, fica no `comfortable`.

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

- [Accordion](https://geminexus.github.io/Reactify/api/Accordion.md): `density`
- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `density`
- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `density`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `density`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `density`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `density`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `density`
- [ColorField](https://geminexus.github.io/Reactify/api/ColorField.md): `density`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `density`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `density`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `density`
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `density`
- [List](https://geminexus.github.io/Reactify/api/List.md): `density`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `density`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `density`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `density`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `density`
- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `density`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `density`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `density`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `density`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `density`
- [TagsField](https://geminexus.github.io/Reactify/api/TagsField.md): `density`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `density`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `density`
- [TimeField](https://geminexus.github.io/Reactify/api/TimeField.md): `density`
- [Timeline](https://geminexus.github.io/Reactify/api/Timeline.md): `density`
- [TreeView](https://geminexus.github.io/Reactify/api/TreeView.md): `density`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [ChipGroupSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipGroupSlotProps.md), [FieldBoxStyle](https://geminexus.github.io/Reactify/api/tipos/FieldBoxStyle.md), [KitPreferences](https://geminexus.github.io/Reactify/api/tipos/KitPreferences.md), [KitVisualConfig](https://geminexus.github.io/Reactify/api/tipos/KitVisualConfig.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md), [PaginationProps](https://geminexus.github.io/Reactify/api/tipos/PaginationProps.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitDensity.json](https://geminexus.github.io/Reactify/api/types/KitDensity.json).
