import { cloneElement, type MouseEvent, type MouseEventHandler, type ReactElement } from "react";

/** Elemento que abre uma sobreposição (um `Button`): o `onClick` dele é preservado. */
export type TriggerElement = ReactElement<{ onClick?: MouseEventHandler }>;

/**
 * O ativador com o `onClick` composto: o do app roda antes e, se ele chamou
 * `preventDefault`, a sobreposição não abre. Com `isOpen`, o ativador de um
 * diálogo ganha `aria-haspopup="dialog"` e `aria-expanded` com a abertura.
 */
export function withOpenOnClick(
  trigger: TriggerElement,
  open: () => void,
  isOpen?: boolean,
): ReactElement {
  return cloneElement(trigger, {
    onClick: (event: MouseEvent) => {
      trigger.props.onClick?.(event);
      if (!event.defaultPrevented) open();
    },
    ...(isOpen === undefined ? {} : { "aria-haspopup": "dialog", "aria-expanded": isOpen }),
  });
}
