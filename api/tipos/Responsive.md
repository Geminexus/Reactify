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

- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `density`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `block`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `iconOnly`, `density`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `density`, `layout`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `density`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `density`
- [Col](https://geminexus.github.io/Reactify/api/Col.md): `cols`, `offset`, `order`, `alignSelf`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `density`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `size`
- [Drawer](https://geminexus.github.io/Reactify/api/Drawer.md): `mode`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `size`
- [List](https://geminexus.github.io/Reactify/api/List.md): `layout`, `density`, `columns`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `density`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `density`, `layout`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `block`
- [Row](https://geminexus.github.io/Reactify/api/Row.md): `gap`, `align`, `justify`
- [Stack](https://geminexus.github.io/Reactify/api/Stack.md): `direction`, `gap`, `align`, `justify`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `layout`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `density`, `fieldColumns`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `direction`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ContentEntry](https://geminexus.github.io/Reactify/api/tipos/ContentEntry.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitVisualConfig](https://geminexus.github.io/Reactify/api/tipos/KitVisualConfig.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/Responsive.json](https://geminexus.github.io/Reactify/api/types/Responsive.json).
