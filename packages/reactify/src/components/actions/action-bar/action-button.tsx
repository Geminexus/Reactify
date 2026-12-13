import { Button, type ButtonLinkProps, type ButtonProps } from "../button/button";
import { actionIcon, type ActionConfig } from "../action-menu/action-menu";
import { actionName } from "../action-menu/action-config";
import { runAction } from "../action-menu/run-action";
import { useActionDialogOpener } from "../action-menu/action-dialog";
import { useKit } from "../../../lib/kit-provider";
import { mergeSlotProps, type ItemDomProps } from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import type { DistributiveOmit } from "../../../lib/distributive-omit";
import type { KitRounded } from "../../../foundations/vocabulary";

/** Ação sem `id`, para quem não a lista (a ação do vazio, a do toast). */
export type IdlessAction = DistributiveOmit<ActionConfig, "id"> & { id?: string };

/**
 * As props do botão de uma ação que a peça deixa trocar (`slotProps` da
 * `ActionBar`): estilo, cor, raio e classes.
 */
export type ActionButtonSlotProps = Pick<
  ButtonProps,
  "variant" | "color" | "rounded" | "className" | "classNames"
>;

// O estado do botão é do kit: o `itemProps` não o troca.
const buttonOwnedKeys = ["aria-busy", "data-color", "data-loading", "data-success"] as const;

/**
 * Botão de uma `ActionConfig`: ícone (a destrutiva ganha o do kit), link com
 * `href`, motivo do desabilitado (o `disabled` em texto, que o `Button`
 * mostra em tooltip e na descrição acessível), carregando, confirmação e diálogo
 * (pelo `runAction`). `buttonProps` (o `slotProps` da peça) vence o estilo
 * dado e soma as classes; `itemProps` (o do app, já avaliado) põe eventos e
 * atributos no botão, com o clique do kit antes. Interno.
 */
export function ActionButton({
  action,
  variant,
  color,
  rounded,
  size,
  className,
  buttonProps,
  itemProps,
}: {
  action: ActionConfig | IdlessAction;
  variant: "flat" | "outlined" | "text";
  color: "primary" | "neutral" | "destructive";
  rounded?: KitRounded;
  size?: "sm" | "md" | "lg";
  className?: string;
  buttonProps?: Partial<ActionButtonSlotProps>;
  itemProps?: ItemDomProps;
}) {
  const { icons } = useKit();
  // O host do diálogo da peça em volta (a barra); fora dela, o da raiz.
  const openDialog = useActionDialogOpener();
  const look = mergeSlotProps<ActionButtonSlotProps>(
    { variant, color, rounded, className },
    buttonProps,
  );
  // Com `confirm`, pergunta antes; sem ele, roda na hora.
  const dom = mergeItemProps(
    {
      onClick: () => void runAction(action, openDialog),
      className: look.className,
      // Rótulo em nó com `textValue`: o nome é o texto, sem o selo ao lado.
      "aria-label": actionName(action),
    },
    itemProps,
    buttonOwnedKeys,
  );
  // Com `href`, o `Button` é o link do app (papel de link, não de botão);
  // desabilitado, vira botão, porque link não tem estado desabilitado.
  const shared = {
    variant: look.variant,
    color: look.color,
    rounded: look.rounded,
    classNames: look.classNames,
    size,
    disabled: action.disabled,
    loading: action.loading,
    prependIcon: actionIcon(action, icons),
    children: action.label,
  };
  // Um ramo por elemento: o `href` do link é `string`, e o tipo de cada forma
  // só aceita as props do seu elemento.
  return action.href === undefined ? (
    <Button {...(dom as Omit<ButtonProps, "size" | "aria-label">)} {...shared} />
  ) : (
    <Button
      {...(dom as Omit<ButtonLinkProps, "size" | "aria-label" | "href">)}
      {...shared}
      href={action.href}
    />
  );
}
