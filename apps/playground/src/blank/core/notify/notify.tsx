import type { ReactNode } from "react";

import { toast, type ToastAction, type ToastId } from "@geminexus/reactify";

import { Icon } from "../ui/icon";

/** O tom do aviso: o ícone e a cor vêm do kit. */
export type NotifyTone = "default" | "success" | "info" | "warning" | "error";

export interface NotifyOptions {
  /** O que aconteceu, numa linha. */
  title: ReactNode;
  /** Detalhe e próximo passo, abaixo do título. */
  description?: ReactNode;
  tone?: NotifyTone;
  /** Ícone próprio, ou `false` para nenhum. Sem ele, o do tom. */
  icon?: ReactNode | false;
  /** Atalho do "Desfazer": a função que volta o que foi feito. */
  undo?: () => void;
  /** Botão próprio ("Ver pedido"). Vence o `undo`. */
  action?: ToastAction;
  /** Mostra o X para fechar. Padrão do kit. */
  dismissible?: boolean;
  /** Tempo na tela, em ms. Padrão do kit (mais longo com ação). */
  duration?: number;
  /** Id estável: o aviso novo com o mesmo id substitui o da tela. */
  id?: ToastId;
}

/**
 * O único jeito de avisar o usuário no app, sobre o `toast` do kit. Os avisos
 * de cada módulo ficam no arquivo `notices.ts` dele e chamam esta função.
 *
 * @example
 * notify({ title: "Sistema trocado para Karaokê", tone: "success", undo: () => setSystem("raf") });
 */
export function notify({
  title,
  tone = "default",
  undo,
  action,
  ...options
}: NotifyOptions): ToastId {
  const resolved =
    action ??
    (undo ? { label: "Desfazer", icon: <Icon name="undo" />, onSelect: undo } : undefined);
  const show = tone === "default" ? toast : toast[tone];
  return show(title, { ...options, action: resolved });
}
