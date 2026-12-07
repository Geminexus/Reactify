# FormActions

Ações extras na linha do enviar (`FormBuilder`) ou no rodapé (`FormDialog`):
um `ReactNode` ou uma função que recebe `{ submitting }`, para desabilitar a
ação enquanto o envio corre.

```tsx
import type { FormActions } from "@geminexus/reactify";
```

## Definição

```ts
type FormActions = ReactNode | ((state: { submitting: boolean }) => ReactNode);
```

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `actions`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `actions`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FormActions.json](https://geminexus.github.io/Reactify/api/types/FormActions.json).
