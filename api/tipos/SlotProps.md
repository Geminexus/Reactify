# SlotProps

As props que uma peça repassa a cada subpeça do kit que ela desenha, par do
`slots`: `M` mapeia o nome da subpeça às props que a peça deixa trocar (um
`Pick` das props da subpeça). Subpeça ou prop fora do mapa não compila.

```tsx
import type { SlotProps } from "@geminexus/reactify";
```

## Definição

```ts
type SlotProps<M> = { [K in keyof M]?: Partial<M[K]> | undefined; };
```

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `slotProps`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `slotProps`
- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slotProps`
- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `slotProps`
- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `slotProps`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `slotProps`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `slotProps`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `slotProps`
- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slotProps`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `slotProps`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `slotProps`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `slotProps`
- [CodeBlock](https://geminexus.github.io/Reactify/api/CodeBlock.md): `slotProps`
- [ColorField](https://geminexus.github.io/Reactify/api/ColorField.md): `slotProps`
- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `slotProps`
- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `slotProps`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `slotProps`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `slotProps`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slotProps`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `slotProps`
- [EmptyState](https://geminexus.github.io/Reactify/api/EmptyState.md): `slotProps`
- [FileField](https://geminexus.github.io/Reactify/api/FileField.md): `slotProps`
- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `slotProps`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `slotProps`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `slotProps`
- [Image](https://geminexus.github.io/Reactify/api/Image.md): `slotProps`
- [List](https://geminexus.github.io/Reactify/api/List.md): `slotProps`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slotProps`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `slotProps`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `slotProps`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `slotProps`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slotProps`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slotProps`
- [Person](https://geminexus.github.io/Reactify/api/Person.md): `slotProps`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `slotProps`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `slotProps`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `slotProps`
- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `slotProps`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `slotProps`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `slotProps`
- [SliderField](https://geminexus.github.io/Reactify/api/SliderField.md): `slotProps`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slotProps`
- [SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md): `slotProps`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `slotProps`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `slotProps`
- [TagsField](https://geminexus.github.io/Reactify/api/TagsField.md): `slotProps`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `slotProps`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `slotProps`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `slotProps`
- [TimeField](https://geminexus.github.io/Reactify/api/TimeField.md): `slotProps`
- [TruncatedText](https://geminexus.github.io/Reactify/api/TruncatedText.md): `slotProps`
- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `slotProps`

## Citado pelos tipos

[ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md), [AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md), [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [ConfirmationOwnProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationOwnProps.md), [EmptyStateProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateProps.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [PersonProps](https://geminexus.github.io/Reactify/api/tipos/PersonProps.md), [StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md), [TruncatedTextProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SlotProps.json](https://geminexus.github.io/Reactify/api/types/SlotProps.json).
