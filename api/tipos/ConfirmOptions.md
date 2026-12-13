# ConfirmOptions

```tsx
import type { ConfirmOptions } from "@geminexus/reactify";
```

## Definição

```ts
interface ConfirmOptions extends Partial<
  Pick<ConfirmationProps, "className" | "classNames" | "slots" | "slotProps">
> {
  title: string;
  description?: string;
  /** Verbo do que acontece ("Excluir fatura"), nunca "OK". */
  confirmLabel: string;
  /** Rótulo de quem desiste; o padrão é o `cancel` das mensagens do kit. */
  cancelLabel?: string;
  /** Apaga ou interrompe: botão destrutivo, com ícone e texto. */
  destructive?: boolean;
  /**
   * Roda ao confirmar; a caixa espera, carregando (Cancelar, o X, o Esc e o
   * clique fora não fecham). Rejeitar mostra o erro nela, com
   * `messages.actionFailed` e o detalhe do servidor (`errorDetail`, nunca a
   * `message` crua), e confirmar de novo roda outra vez.
   */
  onConfirm?: () => Promise<unknown>;
}
```

Tipos do kit citados: [ConfirmationProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationProps.md).

## Citado pelos tipos

[ActionBase](https://geminexus.github.io/Reactify/api/tipos/ActionBase.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ConfirmOptions.json](https://geminexus.github.io/Reactify/api/types/ConfirmOptions.json).
