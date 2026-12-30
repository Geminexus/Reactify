# Responsive

Valor único ou um valor por breakpoint; `base` vale abaixo de `sm`.
Breakpoint não citado herda do menor citado abaixo dele.

`mobile` é o atalho do breakpoint de celular do app (`display.mobileBreakpoint`
do `KitProvider`, padrão `md`): `{ mobile: true }` vale abaixo dele, e acima
vale o padrão da peça. Use `mobile` sozinho: misturado a `base`, `sm`… gera
`console.error` em dev e é ignorado. `mobile` é o aparelho: segue sempre a
tela, mesmo dentro de um escopo de contêiner (painel, drawer); só `base`,
`sm`…`xl` seguem o escopo.

Quem resolve sem saber o padrão da peça (sem `fallback`) trata `mobile` de
dois jeitos: por JS (`resolveResponsive`, `useResponsiveValue`) acima do
breakpoint de celular dá `undefined`, e a peça aplica o próprio padrão; por
CSS (`responsiveEntries`, `responsiveClasses`) não há como "voltar ao
padrão", então avisa em dev e o valor vale em todo breakpoint. As peças do
kit passam o fallback; passe-o também ao usar os helpers.

```tsx
import type { Responsive } from "@geminexus/reactify";
```

## Definição

```ts
type Responsive<T> = T | Partial<Record<KitBreakpointName | "mobile", T>>;
```

Tipos do kit citados: [KitBreakpointName](https://geminexus.github.io/Reactify/api/tipos/KitBreakpointName.md).

## Usado em

- [Accordion](https://geminexus.github.io/Reactify/api/Accordion.md): `density`
- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `density`
- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `density`, `width`, `labelPlacement`
- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `size`
- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `size`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `block`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `iconOnly`, `block`, `density`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `density`, `layout`
- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slidesPerView`, `gap`, `arrows`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `width`, `labelPlacement`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `density`, `size`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `density`, `size`, `wrap`
- [Col](https://geminexus.github.io/Reactify/api/Col.md): `cols`, `offset`, `order`, `alignSelf`
- [ColorField](https://geminexus.github.io/Reactify/api/ColorField.md): `density`, `labelPlacement`, `width`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `block`
- [CurrencyField](https://geminexus.github.io/Reactify/api/CurrencyField.md): `density`, `labelPlacement`, `width`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `density`
- [DateField](https://geminexus.github.io/Reactify/api/DateField.md): `density`, `labelPlacement`, `width`
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `layout`, `columns`, `density`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `closable`, `titleHidden`, `size`
- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `mode`, `closable`
- [FileField](https://geminexus.github.io/Reactify/api/FileField.md): `labelPlacement`, `width`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `size`
- [Image](https://geminexus.github.io/Reactify/api/Image.md): `aspect`
- [List](https://geminexus.github.io/Reactify/api/List.md): `layout`, `density`, `columns`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `density`
- [NumberField](https://geminexus.github.io/Reactify/api/NumberField.md): `density`, `labelPlacement`, `width`
- [OtpField](https://geminexus.github.io/Reactify/api/OtpField.md): `density`, `labelPlacement`, `width`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `density`, `layout`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `block`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `width`, `labelPlacement`
- [Row](https://geminexus.github.io/Reactify/api/Row.md): `gap`, `align`, `justify`
- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): `layout`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `arrows`, `swipe`, `bleed`, `gap`, `itemWidth`
- [SearchField](https://geminexus.github.io/Reactify/api/SearchField.md): `density`, `width`, `labelPlacement`
- [SecretField](https://geminexus.github.io/Reactify/api/SecretField.md): `density`, `labelPlacement`, `width`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `density`, `width`, `labelPlacement`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `density`
- [SliderField](https://geminexus.github.io/Reactify/api/SliderField.md): `labelPlacement`, `width`
- [Stack](https://geminexus.github.io/Reactify/api/Stack.md): `direction`, `gap`, `align`, `justify`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `layout`
- [SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md): `labelPlacement`, `width`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `density`, `fieldColumns`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `direction`
- [TagsField](https://geminexus.github.io/Reactify/api/TagsField.md): `density`, `labelPlacement`, `width`
- [TextareaField](https://geminexus.github.io/Reactify/api/TextareaField.md): `density`, `labelPlacement`, `width`
- [TextField](https://geminexus.github.io/Reactify/api/TextField.md): `density`, `labelPlacement`, `width`
- [TimeField](https://geminexus.github.io/Reactify/api/TimeField.md): `density`, `labelPlacement`, `width`
- [Toaster](https://geminexus.github.io/Reactify/api/Toaster.md): `position`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md), [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [ChipGroupSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipGroupSlotProps.md), [ContentEntry](https://geminexus.github.io/Reactify/api/tipos/ContentEntry.md), [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md), [DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [FieldBoxStyle](https://geminexus.github.io/Reactify/api/tipos/FieldBoxStyle.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [IconButtonProps](https://geminexus.github.io/Reactify/api/tipos/IconButtonProps.md), [KitVisualConfig](https://geminexus.github.io/Reactify/api/tipos/KitVisualConfig.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md), [PaginationProps](https://geminexus.github.io/Reactify/api/tipos/PaginationProps.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md), [StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md), [TextButtonProps](https://geminexus.github.io/Reactify/api/tipos/TextButtonProps.md), [ToasterProps](https://geminexus.github.io/Reactify/api/tipos/ToasterProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/Responsive.json](https://geminexus.github.io/Reactify/api/types/Responsive.json).
