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

- [Accordion](https://geminexus.github.io/Reactify/api/Accordion.md): `hide`
- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `hide`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `hide`
- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `hide`
- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `hide`
- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `hide`
- [AuthLayout](https://geminexus.github.io/Reactify/api/AuthLayout.md): `asideHide`, `hide`
- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `hide`
- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `hide`
- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `hide`
- [Badge](https://geminexus.github.io/Reactify/api/Badge.md): `hide`
- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `hide`
- [BottomNav](https://geminexus.github.io/Reactify/api/BottomNav.md): `hide`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `hide`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `hide`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `hide`
- [CallToAction](https://geminexus.github.io/Reactify/api/CallToAction.md): `hide`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `hide`
- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `hide`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `hide`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `hide`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `hide`
- [CodeBlock](https://geminexus.github.io/Reactify/api/CodeBlock.md): `hide`
- [Col](https://geminexus.github.io/Reactify/api/Col.md): `hide`
- [ColorField](https://geminexus.github.io/Reactify/api/ColorField.md): `hide`
- [Container](https://geminexus.github.io/Reactify/api/Container.md): `hide`
- [ContextMenu](https://geminexus.github.io/Reactify/api/ContextMenu.md): `hide`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `hide`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `hide`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `hide`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `hide`
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `hide`
- [Divider](https://geminexus.github.io/Reactify/api/Divider.md): `hide`
- [DonutChart](https://geminexus.github.io/Reactify/api/DonutChart.md): `hide`
- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `hide`
- [EmptyState](https://geminexus.github.io/Reactify/api/EmptyState.md): `hide`
- [ErrorPage](https://geminexus.github.io/Reactify/api/ErrorPage.md): `hide`
- [ExpandableText](https://geminexus.github.io/Reactify/api/ExpandableText.md): `hide`
- [Feature](https://geminexus.github.io/Reactify/api/Feature.md): `hide`
- [FileField](https://geminexus.github.io/Reactify/api/FileField.md): `hide`
- [Footer](https://geminexus.github.io/Reactify/api/Footer.md): `hide`
- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `hide`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `hide`
- [Grid](https://geminexus.github.io/Reactify/api/Grid.md): `hide`
- [Hero](https://geminexus.github.io/Reactify/api/Hero.md): `hide`
- [Image](https://geminexus.github.io/Reactify/api/Image.md): `hide`
- [Kbd](https://geminexus.github.io/Reactify/api/Kbd.md): `hide`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `hide`
- [List](https://geminexus.github.io/Reactify/api/List.md): `hide`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `hide`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `hide`
- [Marquee](https://geminexus.github.io/Reactify/api/Marquee.md): `hide`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `hide`
- [NavList](https://geminexus.github.io/Reactify/api/NavList.md): `hide`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `hide`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `hide`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `hide`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `hide`
- [Person](https://geminexus.github.io/Reactify/api/Person.md): `hide`
- [PricingCard](https://geminexus.github.io/Reactify/api/PricingCard.md): `hide`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `hide`
- [Progress](https://geminexus.github.io/Reactify/api/Progress.md): `hide`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `hide`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `hide`
- [Rating](https://geminexus.github.io/Reactify/api/Rating.md): `hide`
- [RelativeTime](https://geminexus.github.io/Reactify/api/RelativeTime.md): `hide`
- [Reveal](https://geminexus.github.io/Reactify/api/Reveal.md): `hide`
- [Row](https://geminexus.github.io/Reactify/api/Row.md): `hide`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `hide`
- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): `hide`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `hide`
- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `hide`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `hide`
- [Section](https://geminexus.github.io/Reactify/api/Section.md): `hide`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `hide`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `hide`
- [SliderField](https://geminexus.github.io/Reactify/api/SliderField.md): `hide`
- [Sparkline](https://geminexus.github.io/Reactify/api/Sparkline.md): `hide`
- [SplitLayout](https://geminexus.github.io/Reactify/api/SplitLayout.md): `hide`
- [Stack](https://geminexus.github.io/Reactify/api/Stack.md): `hide`
- [StatusDot](https://geminexus.github.io/Reactify/api/StatusDot.md): `hide`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `hide`
- [SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md): `hide`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `hide`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `hide`
- [TagsField](https://geminexus.github.io/Reactify/api/TagsField.md): `hide`
- [Testimonial](https://geminexus.github.io/Reactify/api/Testimonial.md): `hide`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `hide`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `hide`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `hide`
- [TimeField](https://geminexus.github.io/Reactify/api/TimeField.md): `hide`
- [Timeline](https://geminexus.github.io/Reactify/api/Timeline.md): `hide`
- [Tour](https://geminexus.github.io/Reactify/api/Tour.md): `hide`
- [TreeView](https://geminexus.github.io/Reactify/api/TreeView.md): `hide`
- [TruncatedText](https://geminexus.github.io/Reactify/api/TruncatedText.md): `hide`
- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `hide`

## Citado pelos tipos

[AppBarNavProps](https://geminexus.github.io/Reactify/api/tipos/AppBarNavProps.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/HideValue.json](https://geminexus.github.io/Reactify/api/types/HideValue.json).
