import { useMemo } from "react";

/** O que o `useSingleValue` devolve: as duas props de seleção, em lista. */
export interface SingleValueProps<V extends string> {
  /** A lista de um item (ou vazia) que o grupo recebe. */
  value: V[];
  /** Recebe a lista do grupo e entrega o primeiro valor, ou `undefined`. */
  onValueChange: (value: string[]) => void;
}

/**
 * A seleção única em valor simples para os grupos que marcam em lista
 * (`ButtonToggle`, `ChipGroup`): recebe o valor e quem o troca, e devolve o
 * `value` e o `onValueChange` prontos para espalhar na peça. Dispensa a lista
 * de um item só e o `valor[0]` no app. O tipo do valor é o do seu estado: com
 * uma união de textos (`"lista" | "cartoes"`), o `onChange` a recebe de volta.
 * `null` e `undefined` são "nenhum marcado"; desmarcar entrega `undefined`
 * (com `mandatory` na peça, isso não acontece).
 *
 * @example
 * const [period, setPeriod] = useState<"7" | "30">("30");
 * <ButtonToggle label="Período" items={periods} mandatory {...useSingleValue(period, (next) => next && setPeriod(next))} />
 */
export function useSingleValue<V extends string>(
  value: V | null | undefined,
  onChange: (value: V | undefined) => void,
): SingleValueProps<V> {
  // A lista tem identidade estável enquanto o valor não muda: o estado
  // controlado da peça não vê um valor novo a cada render.
  const list = useMemo(() => (value === null || value === undefined ? [] : [value]), [value]);
  return {
    value: list,
    onValueChange: (next) => onChange(next[0] as V | undefined),
  };
}
