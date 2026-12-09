import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useKitDefaults } from "./kit-defaults";
import { DEFAULT_DEBOUNCE_MS } from "./timing-defaults";

/** Resolve o `delay`: a instância vence, depois `Timing.debounce`, depois 300. */
function useDebounceDelay(delay: number | undefined): number {
  return useKitDefaults("Timing", { debounce: delay }).debounce ?? DEFAULT_DEBOUNCE_MS;
}

/**
 * O valor atrasado: muda só depois de `delay` ms sem mudar. O primeiro render
 * devolve o valor na hora. Padrão do `delay`: `Timing.debounce` (300).
 *
 * @example
 * const debouncedQuery = useDebouncedValue(query);
 * const { data } = useOrders({ search: debouncedQuery });
 */
export function useDebouncedValue<T>(value: T, delay?: number): T {
  const wait = useDebounceDelay(delay);
  const [debounced, setDebounced] = useState(() => value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(() => value), wait);
    return () => clearTimeout(timer);
  }, [value, wait]);
  return debounced;
}

/** Função atrasada: chamada com os argumentos de `A`, com `cancel` e `flush`. */
export interface DebouncedFunction<A extends unknown[]> {
  (...args: A): void;
  /** Desarma a espera sem rodar. */
  cancel(): void;
  /** Roda já a chamada pendente, se houver. */
  flush(): void;
}

/**
 * A função atrasada. Cada chamada reinicia a espera, e só a última roda, com
 * a versão mais recente de `callback`. A identidade é estável, e a espera é
 * desarmada ao desmontar (chamada tardia, depois de desmontar, é ignorada).
 * Mudar o `delay` vale para as próximas chamadas: a pendente mantém o `delay` com
 * que foi armada. Padrão do `delay`: `Timing.debounce`.
 *
 * @example
 * const saveDraft = useDebouncedCallback((text: string) => api.saveDraft(text));
 * <TextField name="notes" label="Observações" onChange={saveDraft} />
 */
export function useDebouncedCallback<A extends unknown[]>(
  callback: (...args: A) => void,
  delay?: number,
): DebouncedFunction<A> {
  const wait = useDebounceDelay(delay);
  const callbackRef = useRef(callback);
  const waitRef = useRef(wait);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendingRef = useRef<A | undefined>(undefined);
  const mountedRef = useRef(false);

  // Refs atualizadas antes de qualquer efeito ou evento, para a função estável
  // ler sempre o mais recente.
  useLayoutEffect(() => {
    callbackRef.current = callback;
    waitRef.current = wait;
  });

  // A flag volta a `true` na remontagem (StrictMode); ao desmontar, desarma.
  useLayoutEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
      pendingRef.current = undefined;
    };
  }, []);

  // Criada uma vez: a identidade nunca muda.
  const [debounced] = useState(() => {
    const cancel = () => {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
      pendingRef.current = undefined;
    };
    const flush = () => {
      const args = pendingRef.current;
      if (!args) return;
      cancel();
      callbackRef.current(...args);
    };
    const call = (...args: A) => {
      if (!mountedRef.current) return;
      clearTimeout(timerRef.current);
      pendingRef.current = args;
      timerRef.current = setTimeout(flush, waitRef.current);
    };
    return Object.assign(call, { cancel, flush });
  });
  return debounced;
}
