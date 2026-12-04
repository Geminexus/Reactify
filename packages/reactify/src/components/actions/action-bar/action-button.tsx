import { useId } from "react";

import { Button } from "../button/button";
import { actionIcon, disabledReason, type ActionConfig } from "../action-menu/action-menu";
import { useKit } from "../../../lib/kit-provider";
import { IconSlot } from "../../../lib/icon-slot";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../primitives/tooltip";
import type { KitRounded } from "../../../foundations/vocabulary";

/** Ação sem `id`, para quem não a lista (a ação do vazio, a do toast). */
export type IdlessAction = DistributiveOmit<ActionConfig, "id"> & { id?: string };

/**
 * Botão de uma `ActionConfig`: ícone (a destrutiva ganha o do kit), link com
 * `href` e motivo do desabilitado em tooltip e na descrição acessível. Interno.
 */
export function ActionButton({
  action,
  variant,
  color,
  rounded,
  size,
  className,
}: {
  action: ActionConfig | IdlessAction;
  variant: "flat" | "outlined";
  color: "primary" | "neutral" | "destructive";
  rounded?: KitRounded;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const reasonId = useId();
  const { icons } = useKit();
  const icon = actionIcon(action, icons);
  const reason = disabledReason(action);
  const content = (
    <>
      {icon && <IconSlot>{icon}</IconSlot>}
      {action.label}
    </>
  );

  // Com `href`, o `Button` é o link do app (papel de link, não de botão);
  // desabilitado, vira botão, porque link não tem estado desabilitado.
  const button = (
    <Button
      href={action.href}
      variant={variant}
      color={color}
      rounded={rounded}
      size={size}
      disabled={Boolean(action.disabled)}
      // Com motivo, o botão desabilitado segue focável e com ponteiro, para o
      // tooltip abrir no teclado e no mouse.
      focusableWhenDisabled={Boolean(reason)}
      aria-describedby={reason ? reasonId : undefined}
      onClick={action.onSelect}
      className={className}
    >
      {content}
    </Button>
  );

  if (!reason) return button;

  return (
    <>
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent className="text-meta">{reason}</TooltipContent>
      </Tooltip>
      {/* O tooltip só existe aberto; a descrição acessível fica sempre. */}
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </>
  );
}
