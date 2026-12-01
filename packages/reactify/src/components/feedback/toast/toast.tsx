import { toast as sonnerToast, type ExternalToast } from "sonner";

import { Toaster as ToasterPrimitive } from "../../../primitives/sonner";

/**
 * Notificação passageira. Erro e sucesso levam ícone e texto (o ícone vem do
 * `Toaster`). Monte um `<Toaster />` uma vez na raiz do app.
 */
export const toast = {
  success: (message: string, options?: ExternalToast) => sonnerToast.success(message, options),
  error: (message: string, options?: ExternalToast) => sonnerToast.error(message, options),
  warning: (message: string, options?: ExternalToast) => sonnerToast.warning(message, options),
  info: (message: string, options?: ExternalToast) => sonnerToast.info(message, options),
  dismiss: (id?: string | number) => sonnerToast.dismiss(id),
};

/** Host dos toasts, com as cores dos tokens. Um por app, na raiz. */
export const Toaster = ToasterPrimitive;
