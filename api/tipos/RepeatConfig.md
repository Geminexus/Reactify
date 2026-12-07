# RepeatConfig

Seção repetível: um grupo de campos que se repete em itens com adicionar e
remover, sobre o `useFieldArray` do react-hook-form. Entra em `fields` de
uma seção, ao lado dos campos comuns.

```tsx
import type { RepeatConfig } from "@geminexus/reactify";
```

## Definição

```ts
type RepeatConfig<V extends FieldValues = FieldValues> = { [K in ArrayPath<V>]: RepeatOf<V, K>; }[ArrayPath<V>];
```

Tipos do kit citados: [RepeatOf](https://geminexus.github.io/Reactify/api/tipos/RepeatOf.md).

## Citado pelos tipos

[FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/RepeatConfig.json](https://geminexus.github.io/Reactify/api/types/RepeatConfig.json).
