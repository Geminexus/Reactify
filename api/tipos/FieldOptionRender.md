# FieldOptionRender

Desenha o conteúdo de uma opção (ícone, avatar, componente próprio); o
padrão é o desenho do kit. O papel de opção, o teclado e a escolha seguem
do campo; no radio e no checkbox, o controle e o `<label>` também (o nó
é o texto ao lado do controle).

```tsx
import type { FieldOptionRender } from "@geminexus/reactify";
```

## Definição

```ts
type FieldOptionRender<T = unknown> = (
  option: FieldOption<T>,
  state: FieldOptionState,
) => ReactNode;
```

Tipos do kit citados: [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [FieldOptionState](https://geminexus.github.io/Reactify/api/tipos/FieldOptionState.md).

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `renderItem`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `renderItem`
- [RadioField](https://geminexus.github.io/Reactify/api/RadioField.md): `renderItem`
- [SelectField](https://geminexus.github.io/Reactify/api/SelectField.md): `renderItem`

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md), [RenderItemConfig](https://geminexus.github.io/Reactify/api/tipos/RenderItemConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOptionRender.json](https://geminexus.github.io/Reactify/api/types/FieldOptionRender.json).
