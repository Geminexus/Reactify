# CustomFieldProps

O que o `component` de um campo recebe. O controle focável leva o `id`: é
nele que o rótulo se liga e que o foco chega quando o envio acha um erro.

```tsx
import type { CustomFieldProps } from "@geminexus/reactify";
```

## Definição

```ts
interface CustomFieldProps {
  id: string;
  /** Caminho do campo no formulário (`contatos.0.email`). */
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  /** Erros do campo, na ordem do schema; `undefined` sem erro. */
  error?: string[];
  /**
   * Sem `customErrorHandling`: os `id` da ajuda e dos erros que o FormBuilder
   * desenha, para o `aria-describedby` do controle que leva o `id`.
   * `undefined` com `customErrorHandling` (o componente desenha os dele) ou
   * sem ajuda nem erro.
   */
  describedBy: string | undefined;
  /** Já resolvido: o `disabled` do formulário ou o do campo (função dos valores). */
  disabled: boolean;
  /** Já resolvido: o `readonly` do formulário ou o do campo. */
  readonly: boolean;
}
```

## Citado pelos tipos

[FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CustomFieldProps.json](https://geminexus.github.io/Reactify/api/types/CustomFieldProps.json).
