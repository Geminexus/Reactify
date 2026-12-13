# FieldInputProps

Os atributos nativos do controle de texto que o kit não decide: limite de
caracteres, preenchimento automático, teclado e tecla Enter do celular,
correção e `data-*`. Os que o kit controla (valor, `id`, `aria-*`, eventos)
ficam com ele. Num campo com máscara, o `inputMode` daqui vence o do preset.

```tsx
import type { FieldInputProps } from "@geminexus/reactify";
```

## Definição

```ts
type FieldInputProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  | "maxLength"
  | "minLength"
  | "autoComplete"
  | "autoCapitalize"
  | "autoCorrect"
  | "spellCheck"
  | "enterKeyHint"
  | "inputMode"
> & { [key: `data-${string}`]: string | undefined };
```

## Citado pelos tipos

[InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldInputProps.json](https://geminexus.github.io/Reactify/api/types/FieldInputProps.json).
