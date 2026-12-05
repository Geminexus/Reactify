import { cloneElement, type MouseEvent, type MouseEventHandler, type ReactElement } from "react";

/** Elemento que abre uma sobreposição (um `Button`): o `onClick` dele é preservado. */
export type TriggerElement = ReactElement<{ onClick?: MouseEventHandler }>;

/**
 * O ativador com o `onClick` composto: o do app roda antes e, se ele chamou
 * `preventDefault`, a sobreposição não abre.
 */
export function withOpenOnClick(trigger: TriggerElement, open: () => void): ReactElement {
  return cloneElement(trigger, {
    onClick: (event: MouseEvent) => {
      trigger.props.onClick?.(event);
      if (!event.defaultPrevented) open();
    },
  });
}
