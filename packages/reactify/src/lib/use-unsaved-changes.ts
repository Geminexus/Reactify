import { useCallback, useEffect, useRef } from "react";

import { confirm, type ConfirmOptions } from "../components/feedback/confirm-dialog/confirm-dialog";
import { useKit } from "./kit-provider";

/** As opções do `useUnsavedChanges`. */
export interface UnsavedChangesOptions {
  /**
   * `false` desliga o aviso do navegador ao fechar ou recarregar a aba (o
   * `beforeunload`), sem mexer no `confirmLeave`. Padrão: `true`.
   */
  warnOnUnload?: boolean;
  /**
   * Texto e desenho da confirmação do `confirmLeave`, por cima do padrão do
   * kit ("Descartar alterações?").
   */
  confirm?: Partial<Omit<ConfirmOptions, "onConfirm">>;
}

/** O que o `useUnsavedChanges` devolve. */
export interface UnsavedChanges {
  /**
   * Pergunta se pode sair. Sem alteração pendente, resolve `true` na hora,
   * sem abrir nada; com alteração, abre a confirmação do kit e resolve `true`
   * se a pessoa descartar. É o que o bloqueador do roteador e o botão
   * "Voltar" chamam.
   */
  confirmLeave: () => Promise<boolean>;
}

/**
 * Protege alterações não salvas: enquanto `dirty` for `true`, o navegador
 * pergunta antes de fechar ou recarregar a aba, e `confirmLeave()` abre a
 * confirmação do kit antes de uma saída dentro do app. O kit não conhece o
 * roteador: ligue o `confirmLeave` ao bloqueador dele.
 *
 * @example
 * const { draft, dirty } = useDraft(preferences);
 * const { confirmLeave } = useUnsavedChanges(dirty);
 * // React Router:
 * const blocker = useBlocker(dirty);
 * useEffect(() => {
 *   if (blocker.state !== "blocked") return;
 *   void confirmLeave().then((leave) => (leave ? blocker.proceed() : blocker.reset()));
 * }, [blocker, confirmLeave]);
 */
export function useUnsavedChanges(
  dirty: boolean,
  options: UnsavedChangesOptions = {},
): UnsavedChanges {
  const { warnOnUnload = true } = options;
  const { messages } = useKit();

  useEffect(() => {
    if (!dirty || !warnOnUnload) return;
    const warn = (event: BeforeUnloadEvent) => {
      // O navegador mostra o texto dele; basta cancelar o evento.
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, warnOnUnload]);

  // A função é estável: quem a põe na lista de dependências de um efeito (o
  // bloqueador do roteador) não o refaz a cada render.
  const latest = useRef({ dirty, messages, confirm: options.confirm });
  useEffect(() => {
    latest.current = { dirty, messages, confirm: options.confirm };
  });
  const confirmLeave = useCallback(() => {
    const current = latest.current;
    if (!current.dirty) return Promise.resolve(true);
    return confirm({
      title: current.messages.discardChangesTitle,
      description: current.messages.unsavedChanges,
      confirmLabel: current.messages.discard,
      destructive: true,
      ...current.confirm,
    });
  }, []);

  return { confirmLeave };
}
