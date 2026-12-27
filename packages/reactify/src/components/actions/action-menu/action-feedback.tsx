import type { ReactNode } from "react";

import { errorDetail } from "../../../lib/error-detail";
import { useKit } from "../../../lib/kit-provider";
import { toast } from "../../feedback/toast/toast";

/** Texto genérico de erro, lido das mensagens do kit na hora de desenhar. */
function FallbackErrorTitle() {
  const { messages } = useKit();
  return messages.toastFallbackError;
}

/**
 * O aviso de erro de uma ação que falhou: o `errorMessage` da ação, senão o
 * detalhe que o erro expõe (`errorDetail`), senão o texto genérico do kit.
 * Nunca a `message` crua. Fica num módulo à parte, baixado só quando uma ação
 * avisa: o botão não leva o toast ao pacote inicial.
 *
 * @internal
 */
export function showActionError(
  error: unknown,
  message: ReactNode | ((error: unknown) => ReactNode) | undefined,
): void {
  const title = typeof message === "function" ? message(error) : message;
  toast.error(title ?? errorDetail(error) ?? <FallbackErrorTitle />);
}

/** O aviso de sucesso de uma ação (`successMessage`). @internal */
export function showActionSuccess(message: ReactNode): void {
  toast.success(message);
}
