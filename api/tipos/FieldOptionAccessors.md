# FieldOptionAccessors

Como ler o rótulo e o valor de cada objeto da API em `options`: o nome de
uma chave (`"nome"`, `"id"`) ou uma função do item. Sem eles, o item segue
o formato `FieldOption` (`label` e `value`).

```tsx
import type { FieldOptionAccessors } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldOptionAccessors<T = never> {
  optionLabel?: keyof T | ((item: T) => string);
  optionValue?: keyof T | ((item: T) => FieldOptionValue);
}
```

Tipos do kit citados: [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md).

## Citado pelos tipos

[OptionsConfig](https://geminexus.github.io/Reactify/api/tipos/OptionsConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOptionAccessors.json](https://geminexus.github.io/Reactify/api/types/FieldOptionAccessors.json).
