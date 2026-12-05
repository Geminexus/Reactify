import { Button } from "../button/button";
import { actionIcon, type ActionConfig } from "../action-menu/action-menu";
import { runAction } from "../action-menu/run-action";
import { useKit } from "../../../lib/kit-provider";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import type { KitRounded } from "../../../foundations/vocabulary";

/** Ação sem `id`, para quem não a lista (a ação do vazio, a do toast). */
export type IdlessAction = DistributiveOmit<ActionConfig, "id"> & { id?: string };

/**
 * Botão de uma `ActionConfig`: ícone (a destrutiva ganha o do kit), link com
 * `href`, motivo do desabilitado (o `disabled` em texto, que o `Button`
 * mostra em tooltip e na descrição acessível), carregando e confirmação
 * (pelo `runAction`). Interno.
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
      loading={action.loading}
      prependIcon={actionIcon(action, icons)}
      // Com `confirm`, pergunta antes; sem ele, roda na hora.
      onClick={() => void runAction(action)}
      className={className}
    >
      {action.label}
    </Button>
  );
}
