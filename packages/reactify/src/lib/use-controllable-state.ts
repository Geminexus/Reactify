import { useCallback, useEffect, useRef, useState } from "react";

import { warnOnce } from "./dev-warning";

export interface ControllableStateOptions<T> {
  /**
   * Valor controlado; o estado é controlado quando `!== undefined`. `undefined`
   * significa não controlado: um "sem seleção" controlado usa `null`.
   */
  value?: T;
  /** Estado inicial do modo não controlado. Mudar depois de montar não tem efeito. */
  defaultValue: T;
  /** Chamado a cada mudança pedida, nos dois modos. */
  onChange?: (value: T) => void;
  /** Nome da prop para o aviso, como `"Tabs.value"`. */
  name: string;
}

/**
 * Estado que aceita os dois modos: controlado (`value`) ou não controlado
 * (`defaultValue`). O `setValue` chama `onChange` e só guarda estado interno
 * quando não controlado; se o próximo valor é igual ao atual (`Object.is`),
 * não faz nada. Aceita a forma funcional `(prev) => next`, resolvida contra o
 * valor atual; não controlado, duas chamadas no mesmo tick compõem (controlado,
 * o valor atual é o `value` do pai até ele aceitar a mudança). `T` que seja
 * função não é suportado (mesma limitação do `useState`). Alternar de modo
 * depois de montar avisa uma vez em desenvolvimento e mantém o último valor
 * visível.
 */
export function useControllableState<T>(
  options: ControllableStateOptions<T>,
): [T, (next: T | ((prev: T) => T)) => void] {
  const { value, defaultValue, onChange, name } = options;
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<T>(() => (value !== undefined ? value : defaultValue));

  // Em modo controlado o interno acompanha o `value`: ao largar o controle, o
  // último valor continua visível.
  if (isControlled && !Object.is(internal, value)) setInternal(value);

  const wasControlled = useRef(isControlled);
  useEffect(() => {
    if (wasControlled.current === isControlled) return;
    wasControlled.current = isControlled;
    warnOnce(
      isControlled
        ? `${name}: passou de não controlado para controlado. Decida o modo na primeira renderização e mantenha-o.`
        : `${name}: passou de controlado para não controlado. Decida o modo na primeira renderização e mantenha-o.`,
    );
  }, [isControlled, name]);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const controlledRef = useRef(isControlled);
  controlledRef.current = isControlled;

  const current = isControlled ? value : internal;
  const currentRef = useRef(current);
  currentRef.current = current;

  const setValue = useCallback((next: T | ((prev: T) => T)) => {
    const resolved =
      typeof next === "function" ? (next as (prev: T) => T)(currentRef.current) : next;
    if (Object.is(resolved, currentRef.current)) return;
    // Controlado, o valor só muda quando o pai devolve o `value` novo: guardar o
    // pedido aqui engoliria a repetição depois de uma recusa.
    if (!controlledRef.current) {
      currentRef.current = resolved;
      setInternal(resolved);
    }
    onChangeRef.current?.(resolved);
  }, []);

  return [current, setValue];
}
