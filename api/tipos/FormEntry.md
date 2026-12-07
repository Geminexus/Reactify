# FormEntry

O que uma seção desenha: um campo, uma seção repetível (`type: "repeat"`)
ou conteúdo (`type: "content"`).

```tsx
import type { FormEntry } from "@geminexus/reactify";
```

## Definição

```ts
type FormEntry<V extends FieldValues = FieldValues> =
  FieldConfig<V> | RepeatConfig<V> | ContentEntry<V>;
```

Tipos do kit citados: [ContentEntry](https://geminexus.github.io/Reactify/api/tipos/ContentEntry.md), [FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md), [RepeatConfig](https://geminexus.github.io/Reactify/api/tipos/RepeatConfig.md).

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `fields`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `fields`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `fields`

## Citado pelos tipos

[FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FormEntry.json](https://geminexus.github.io/Reactify/api/types/FormEntry.json).
