import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DEFAULT_DEBOUNCE_MS, useKitDefaults } from "./kit-defaults";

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
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), wait);
    return () => clearTimeout(timer);
  }, [value, wait]);
  return debounced;
}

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
 * desarmada ao desmontar. Padrão do `delay`: `Timing.debounce`.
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

  // Refs atualizadas após o commit, para a função estável ler o mais recente.
  useEffect(() => {
    callbackRef.current = callback;
    waitRef.current = wait;
  });

  const cancel = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = undefined;
    pendingRef.current = undefined;
  }, []);

  const flush = useCallback(() => {
    const args = pendingRef.current;
    if (!args) return;
    cancel();
    callbackRef.current(...args);
  }, [cancel]);

  useEffect(() => cancel, [cancel]);

  return useMemo(() => {
    const debounced = (...args: A) => {
      clearTimeout(timerRef.current);
      pendingRef.current = args;
      timerRef.current = setTimeout(flush, waitRef.current);
    };
    return Object.assign(debounced, { cancel, flush });
  }, [cancel, flush]);
}
