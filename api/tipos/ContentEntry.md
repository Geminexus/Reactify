# ContentEntry

Conteúdo na grade, entre os campos: o total do pedido, um aviso, um
divisor. Recebe os valores atuais e redesenha quando eles mudam; não é
campo, então não entra nos valores nem na validação.

```tsx
import type { ContentEntry } from "@geminexus/reactify";
```

## Definição

```ts
interface ContentEntry<V extends FieldValues = FieldValues> {
  type: "content";
  /** Chave da entrada na grade (o conteúdo não tem `name`). */
  id: string;
  /** Largura na grade de 12 colunas, como a do campo; padrão a linha inteira. */
  colSpan?: ColSpan | Responsive<ColSpan>;
  /** Função pura dos valores: `false` esconde o conteúdo. */
  show?: (values: V) => boolean;
  /** O conteúdo, a partir dos valores atuais do formulário. */
  render: (values: V) => ReactNode;
}
```

Tipos do kit citados: [ColSpan-components-form-field-types](https://geminexus.github.io/Reactify/api/tipos/ColSpan-components-form-field-types.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ContentEntry.json](https://geminexus.github.io/Reactify/api/types/ContentEntry.json).
