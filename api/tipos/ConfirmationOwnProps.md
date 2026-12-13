# ConfirmationOwnProps

```tsx
import type { ConfirmationOwnProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ConfirmationOwnProps {
  /** Confirmação aberta (controlada). Sem ela, a confirmação guarda o próprio estado. */
  open?: boolean;
  /** Começa aberta (não controlada). Padrão `false`. */
  defaultOpen?: boolean;
  /**
   * Pedido de abrir ou fechar: o ativador, Cancelar, Esc, clique fora, o X e o
   * fim do `onConfirm` (`false`).
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Elemento que abre a confirmação (um `Button`); o `onClick` dele roda antes
   * e, com `preventDefault`, ela não abre. Sem `open`, `defaultOpen` nem
   * `trigger`, a confirmação nunca abre.
   */
  trigger?: TriggerElement;
  /** Qual pedido do kit ela atende; chega aos slots em `vars.kind`. Padrão: `confirm`. */
  kind?: ConfirmationKind;
  /** Pergunta; é o nome acessível do `alertdialog`. */
  title: string;
  /** Frase de apoio sob a pergunta. */
  description?: string;
  /** Verbo do que acontece ("Excluir fatura"), nunca "OK". */
  confirmLabel: string;
  /** Rótulo de quem desiste. Padrão: o `cancel` das mensagens do kit. */
  cancelLabel?: string;
  /** Apaga ou interrompe: botão destrutivo, com o ícone `icons.delete`. Padrão: `false`. */
  destructive?: boolean;
  /**
   * A ação de confirmar está em andamento: o botão de confirmar carrega (o
   * rótulo não muda), e Cancelar, o X, o Esc e o clique fora não fecham. O
   * `onConfirm` em `Promise` liga o carregando sozinho.
   */
  loading?: boolean;
  /**
   * A ação falhou: um aviso `danger` abaixo da descrição, com o título
   * `actionFailed` das mensagens e este conteúdo como detalhe (`true` mostra
   * só o título). Os botões seguem ativos, para tentar de novo. Quando
   * passado, vence o erro do `onConfirm` em `Promise`.
   */
  error?: ReactNode;
  /**
   * Clique no botão de confirmar. Depois dele, a confirmação fecha (no não
   * controlado) ou chama `onOpenChange(false)`. Em `Promise`, espera
   * carregando: resolver fecha; rejeitar mantém aberta com o erro
   * (`messages.actionFailed` e o detalhe do servidor, `errorDetail`), para
   * tentar de novo.
   */
  onConfirm: () => void | Promise<unknown>;
  /** Classes extras no popup (a caixa), como o `className` do `Dialog`. */
  className?: string;
  /** Classes por parte (`confirmationParts`). */
  classNames?: ClassNames<ConfirmationPart>;
  /** Conteúdo por parte (`confirmationParts`); ver `Confirmation`. */
  slots?: ConfirmationSlots;
  /**
   * Props das subpeças do kit (`ConfirmationSlotProps`): `dialog`,
   * `confirmButton`, `cancelButton` e `alert`. Aceita padrão pelo
   * `KitDefaults` (chave `Confirmation`).
   *
   * @example
   * <Confirmation title="Arquivar o pedido?" confirmLabel="Arquivar" onConfirm={archive}
   *   slotProps={{ confirmButton: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<ConfirmationSlotProps>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ConfirmationKind](https://geminexus.github.io/Reactify/api/tipos/ConfirmationKind.md), [ConfirmationPart](https://geminexus.github.io/Reactify/api/tipos/ConfirmationPart.md), [ConfirmationSlotProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlotProps.md), [ConfirmationSlots](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlots.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

## Citado pelos tipos

[ConfirmationProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ConfirmationOwnProps.json](https://geminexus.github.io/Reactify/api/types/ConfirmationOwnProps.json).
