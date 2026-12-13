# HideValue

Quando esconder: `true` sempre; um breakpoint (`"md"`, o mesmo que
`{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular;
ou um objeto por breakpoint (`{ base: true, md: false }`). `false` não
esconde.

```tsx
import type { HideValue } from "@geminexus/reactify";
```

## Definição

```ts
type HideValue = boolean | KitBreakpointName | "mobile" | Responsive<boolean>;
```

Tipos do kit citados: [KitBreakpointName](https://geminexus.github.io/Reactify/api/tipos/KitBreakpointName.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `hide`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `hide`
- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `hide`
- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `hide`
- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `hide`
- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `hide`
- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `hide`
- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `hide`
- [BottomNav](https://geminexus.github.io/Reactify/api/BottomNav.md): `hide`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `hide`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `hide`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `hide`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `hide`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `hide`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `hide`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `hide`
- [CodeBlock](https://geminexus.github.io/Reactify/api/CodeBlock.md): `hide`
- [Col](https://geminexus.github.io/Reactify/api/Col.md): `hide`
- [Container](https://geminexus.github.io/Reactify/api/Container.md): `hide`
- [ContextMenu](https://geminexus.github.io/Reactify/api/ContextMenu.md): `hide`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `hide`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `hide`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `hide`
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `hide`
- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `hide`
- [EmptyState](https://geminexus.github.io/Reactify/api/EmptyState.md): `hide`
- [ExpandableText](https://geminexus.github.io/Reactify/api/ExpandableText.md): `hide`
- [FileField](https://geminexus.github.io/Reactify/api/FileField.md): `hide`
- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `hide`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `hide`
- [Image](https://geminexus.github.io/Reactify/api/Image.md): `hide`
- [List](https://geminexus.github.io/Reactify/api/List.md): `hide`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `hide`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `hide`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `hide`
- [NavList](https://geminexus.github.io/Reactify/api/NavList.md): `hide`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `hide`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `hide`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `hide`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `hide`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `hide`
- [Progress](https://geminexus.github.io/Reactify/api/Progress.md): `hide`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `hide`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `hide`
- [Row](https://geminexus.github.io/Reactify/api/Row.md): `hide`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `hide`
- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): `hide`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `hide`
- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `hide`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `hide`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `hide`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `hide`
- [SliderField](https://geminexus.github.io/Reactify/api/SliderField.md): `hide`
- [SplitLayout](https://geminexus.github.io/Reactify/api/SplitLayout.md): `hide`
- [Stack](https://geminexus.github.io/Reactify/api/Stack.md): `hide`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `hide`
- [SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md): `hide`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `hide`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `hide`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `hide`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `hide`
- [TruncatedText](https://geminexus.github.io/Reactify/api/TruncatedText.md): `hide`

## Citado pelos tipos

[AppBarNavProps](https://geminexus.github.io/Reactify/api/tipos/AppBarNavProps.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/HideValue.json](https://geminexus.github.io/Reactify/api/types/HideValue.json).
