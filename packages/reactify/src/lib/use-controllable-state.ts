import { useCallback, useEffect, useRef, useState } from "react";

import { warnOnce } from "./dev-warning";

export interface ControllableStateOptions<T> {
  /** Valor controlado; o estado é controlado quando `!== undefined`. */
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
 * (`defaultValue`). O `setValue` chama `onChange` sempre e só guarda estado
 * interno quando não controlado. Alternar de modo depois de montar avisa uma
 * vez em desenvolvimento e mantém o último valor visível.
 */
export function useControllableState<T>(
  options: ControllableStateOptions<T>,
): [T, (next: T) => void] {
  const { value, defaultValue, onChange, name } = options;
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<T>(defaultValue);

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

  const setValue = useCallback((next: T) => {
    if (!controlledRef.current) setInternal(next);
    onChangeRef.current?.(next);
  }, []);

  return [isControlled ? value : internal, setValue];
}
