# FieldOption

Opção de select, radio e autocomplete. O `value` é o que vai no formulário.

```tsx
import type { FieldOption } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldOption {
  value: FieldOptionValue;
  label: string;
  /** Texto de apoio sob o rótulo da opção, em `text-meta`. */
  description?: string;
  /** Não se escolhe: a opção aparece esmaecida, com `aria-disabled`. */
  disabled?: boolean;
  /**
   * Cabeçalho do grupo na lista do `select`: as opções do mesmo grupo ficam
   * juntas num `role="group"` com esse nome, na ordem da primeira aparição.
   * O radio e o autocomplete não agrupam.
   */
  group?: string;
}
```

Tipos do kit citados: [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md).

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `filter`, `loadOptions`, `loadOption`, `renderItem`

## Citado pelos tipos

[AutocompleteSource](https://geminexus.github.io/Reactify/api/tipos/AutocompleteSource.md), [FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOption.json](https://geminexus.github.io/Reactify/api/types/FieldOption.json).
