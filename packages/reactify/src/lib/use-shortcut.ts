import { useEffect, useRef } from "react";

import { matchShortcut, parseShortcut } from "./shortcut";

export interface ShortcutOptions {
  /** `false` desliga o atalho sem tirar o hook. Padrão: `true`. */
  enabled?: boolean | undefined;
  /**
   * Vale também com o foco num campo de texto. Padrão: `false` para tecla
   * solta (digitar "k" num campo não dispara nada) e `true` para atalho com
   * `mod`, `ctrl`, `meta` ou `alt`.
   */
  allowInInput?: boolean | undefined;
  /** Cancela a ação do navegador para a tecla (`preventDefault`). Padrão: `true`. */
  preventDefault?: boolean | undefined;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target instanceof HTMLInputElement
    ? !["checkbox", "radio", "button", "submit", "reset", "range", "file"].includes(target.type)
    : target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
}

/**
 * Liga um atalho de teclado da página a uma ação, enquanto o componente está
 * montado. O atalho é texto: `"mod+k"` (⌘K no Mac, Ctrl+K no resto), `"/"`,
 * `"shift+?"`, `"escape"`. Tecla solta não dispara com o foco num campo de
 * texto; a tecla segurada (repetição) não repete a ação.
 *
 * Para mostrar o atalho na tela, use o `Kbd` com o mesmo texto.
 *
 * @example
 * useShortcut("mod+k", () => setPaletteOpen(true));
 * useShortcut("/", () => searchRef.current?.focus());
 */
export function useShortcut(
  shortcut: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  options: ShortcutOptions = {},
): void {
  const { enabled = true, allowInInput, preventDefault = true } = options;
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });
  const key = typeof shortcut === "string" ? shortcut : shortcut.join("\u0000");

  useEffect(() => {
    if (!enabled) return;
    const parsed = key.split("\u0000").map(parseShortcut);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      const match = parsed.find((each) => matchShortcut(event, each));
      if (!match) return;
      const chord = match.modifiers.some((name) => name !== "shift");
      if (!(allowInInput ?? chord) && isTypingTarget(event.target)) return;
      if (preventDefault) event.preventDefault();
      handlerRef.current(event);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key, enabled, allowInInput, preventDefault]);
}
