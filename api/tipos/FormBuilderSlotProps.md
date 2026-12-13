# FormBuilderSlotProps

As subpeças do kit que o formulário desenha, para o `slotProps`. Somam às do
kit e aos padrões (chave `FormBuilder`); a instância vence.

```tsx
import type { FormBuilderSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface FormBuilderSlotProps {
  /**
   * O `Card` de cada seção (inclusive as de dentro): `variant` (padrão
   * `"plain"`), `density`, `className`, `classNames` e `slots`.
   */
  card: Pick<CardProps, "variant" | "density" | "className" | "classNames" | "slots">;
  /**
   * O `Card` de cada item da seção repetível (`repeatItem` é a classe dele):
   * `variant`, `density`, `className`, `classNames` e `slots`.
   */
  repeatItemCard: Pick<CardProps, "variant" | "density" | "className" | "classNames" | "slots">;
  /** O botão de enviar (`submitLabel`): `variant`, `color` e `className`. */
  submitButton: FormButtonSlotProps;
  /** O `Alert` do erro geral do envio, no topo: `variant`, `density`, `className` e `classNames`. */
  saveErrorAlert: Pick<AlertProps, "variant" | "density" | "className" | "classNames">;
  /** O `Alert` da falha do `loadDefaults`, com o "Tentar de novo": as mesmas props do `saveErrorAlert`. */
  loadErrorAlert: Pick<AlertProps, "variant" | "density" | "className" | "classNames">;
}
```

Tipos do kit citados: [AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [FormButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormButtonSlotProps.md).

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `slotProps`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `slotProps`

## Citado pelos tipos

[FormDialogSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormDialogSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FormBuilderSlotProps.json](https://geminexus.github.io/Reactify/api/types/FormBuilderSlotProps.json).
