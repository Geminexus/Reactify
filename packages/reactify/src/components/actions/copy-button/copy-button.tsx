import type { ReactNode } from "react";

import type { KitVariant } from "../../../foundations/vocabulary";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useCopy } from "../../../lib/use-copy";
import { Button, type ButtonProps } from "../button/button";

type ButtonBase = Omit<
  Extract<ButtonProps, { href?: undefined }>,
  | "children"
  | "onClick"
  | "success"
  | "successLabel"
  | "size"
  | "aria-label"
  | "value"
  | "variant"
  | "pressed"
  | "defaultPressed"
  | "onPressedChange"
  | "pressedIcon"
  | "prependIcon"
>;

export interface CopyButtonOwnProps {
  /** O texto que vai para a área de transferência; em função, lido na hora do clique. */
  value: string | (() => string);
  /**
   * O rótulo visível ("Copiar link"). Sem ele, o botão é só o ícone, e o
   * nome acessível vem de `aria-label` (padrão: `messages.copy`).
   */
  children?: ReactNode | undefined;
  /** O nome acessível do botão só ícone. Padrão: `messages.copy`. */
  "aria-label"?: string | undefined;
  /**
   * O estilo do botão.
   *
   * @default "text"
   */
  variant?: KitVariant | undefined;
  /** O ícone no lugar do de copiar (o papel `copy` dos ícones do kit). */
  icon?: ReactNode | undefined;
  /** O texto da confirmação, visível no botão com rótulo e anunciado. Padrão: `messages.copied`. */
  copiedLabel?: string | undefined;
  /** O tamanho do botão. Padrão: `"sm"`. */
  size?: "sm" | "md" | "lg" | undefined;
  /**
   * Quanto o "copiado" fica à vista, em ms. Padrão: `Timing.success` (2000).
   *
   * @default 2000
   */
  timeout?: number | undefined;
  /** Chamado depois de copiar, com o texto. */
  onCopy?: ((text: string) => void) | undefined;
  /** Chamado quando a área de transferência recusa. */
  onError?: ((error: unknown) => void) | undefined;
}

export type CopyButtonProps = CopyButtonOwnProps & ButtonBase;

/**
 * Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ por dois
 * segundos e o leitor de tela ouve "Copiado". Só ícone por padrão; com
 * `children`, ganha rótulo. Aceita as props de estilo do `Button`.
 *
 * Para copiar a partir de outra peça, use o `useCopy`.
 *
 * @example
 * <CopyButton value={order.trackingCode} aria-label="Copiar código de rastreio" />
 */
export function CopyButton(props: CopyButtonProps) {
  const {
    value,
    children,
    "aria-label": ariaLabel,
    size = "sm",
    icon: iconProp,
    copiedLabel,
    timeout,
    onCopy,
    onError,
    variant = "text",
    ...rest
  } = useKitDefaults("CopyButton", props);
  const { messages } = useKit();
  // O `success` do botão já anuncia: o hook fica calado.
  const { copy, copied } = useCopy({ timeout, announce: false, onError });
  const iconOnly = children === undefined || children === null;
  const run = async () => {
    const text = typeof value === "function" ? value() : value;
    if (await copy(text)) onCopy?.(text);
  };
  const icon = iconProp ?? <KitIcon name="copy" />;
  const successLabel = copiedLabel ?? messages.copied;
  if (iconOnly) {
    return (
      <Button
        {...rest}
        variant={variant}
        size="icon"
        aria-label={ariaLabel ?? messages.copy}
        success={copied}
        successLabel={successLabel}
        onClick={run}
      >
        {icon}
      </Button>
    );
  }
  return (
    <Button
      {...rest}
      variant={variant}
      size={size}
      aria-label={ariaLabel}
      prependIcon={icon}
      success={copied}
      successLabel={successLabel}
      onClick={run}
    >
      {children}
    </Button>
  );
}
