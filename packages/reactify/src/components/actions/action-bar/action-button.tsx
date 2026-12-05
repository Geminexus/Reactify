import { Button } from "../button/button";
import { actionIcon, type ActionConfig } from "../action-menu/action-menu";
import { useKit } from "../../../lib/kit-provider";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import type { KitRounded } from "../../../foundations/vocabulary";

/** Ação sem `id`, para quem não a lista (a ação do vazio, a do toast). */
export type IdlessAction = DistributiveOmit<ActionConfig, "id"> & { id?: string };

/**
 * Botão de uma `ActionConfig`: ícone (a destrutiva ganha o do kit), link com
 * `href` e motivo do desabilitado (o `disabled` em texto, que o `Button`
 * mostra em tooltip e na descrição acessível). Interno.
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
  const { icons } = useKit();
  // Com `href`, o `Button` é o link do app (papel de link, não de botão);
  // desabilitado, vira botão, porque link não tem estado desabilitado.
  return (
    <Button
      href={action.href}
      variant={variant}
      color={color}
      rounded={rounded}
      size={size}
      disabled={action.disabled}
      prependIcon={actionIcon(action, icons)}
      onClick={action.onSelect}
      className={className}
    >
      {action.label}
    </Button>
  );
}
