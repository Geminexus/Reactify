import { useCallback, useEffect, useRef, useState } from "react";

import { useAnnounce } from "./announcer";
import { warnOnce } from "./dev-warning";
import { useKitDefaults } from "./kit-defaults";
import { useKit } from "./kit-provider";
import { DEFAULT_SUCCESS_MS } from "./timing-defaults";

export interface CopyOptions {
  /** Quanto `copied` fica `true`, em ms. Padrão: `Timing.success` (2000). */
  timeout?: number;
  /** Texto anunciado ao copiar. Padrão `messages.copied`; `false` não anuncia. */
  announce?: string | false;
  /** Chamado quando a área de transferência recusa (sem permissão, contexto inseguro). */
  onError?: (error: unknown) => void;
}

export interface CopyState {
  /** Copia o texto; resolve `true` quando copiou e `false` quando falhou. */
  copy: (text: string) => Promise<boolean>;
  /** `true` por `timeout` ms depois de copiar. */
  copied: boolean;
}

/**
 * Copia para a área de transferência, com o estado "copiado" e o anúncio ao
 * leitor de tela. Com `Button success={copied}`, o botão já anuncia o
 * sucesso: passe `announce: false`.
 *
 * @example
 * const { copy, copied } = useCopy();
 * <Button onClick={() => copy(order.trackingCode)}>{copied ? "Copiado" : "Copiar rastreio"}</Button>
 */
export function useCopy(options: CopyOptions = {}): CopyState {
  const { timeout, announce, onError } = options;
  const { messages } = useKit();
  const speak = useAnnounce();
  const wait = useKitDefaults("Timing", { success: timeout }).success ?? DEFAULT_SUCCESS_MS;
  const [copied, setCopied] = useState(false);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  });

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), wait);
    return () => clearTimeout(timer);
  }, [copied, wait]);

  const copy = useCallback(
    async (text: string) => {
      try {
        if (typeof navigator === "undefined" || !navigator.clipboard) {
          warnOnce(
            "useCopy: `navigator.clipboard` só existe em contexto seguro (HTTPS ou localhost).",
          );
          throw new Error("clipboard indisponível");
        }
        await navigator.clipboard.writeText(text);
      } catch (error) {
        setCopied(false);
        onErrorRef.current?.(error);
        speak(messages.copyFailed);
        return false;
      }
      setCopied(true);
      if (announce !== false) speak(announce ?? messages.copied);
      return true;
    },
    [announce, messages, speak],
  );

  return { copy, copied };
}
