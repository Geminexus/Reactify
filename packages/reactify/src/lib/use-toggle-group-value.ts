import { useControllableState } from "./use-controllable-state";

const NO_VALUES: ReadonlyArray<string> = [];

/**
 * A lista de valores marcados de um grupo de alternância (`ButtonToggle`,
 * `ChipGroup`), controlada ou não. Com `mandatory`, o pedido que esvaziaria a
 * lista é ignorado: o último marcado não desmarca. Lista igual à atual não
 * chama o `onValueChange` (a lista nova nunca é `Object.is` igual à velha).
 * Interno.
 */
export function useToggleGroupValue({
  value,
  defaultValue,
  onValueChange,
  mandatory,
  name,
}: {
  value: ReadonlyArray<string> | undefined;
  defaultValue: ReadonlyArray<string> | undefined;
  onValueChange: ((value: string[]) => void) | undefined;
  mandatory: boolean;
  name: string;
}): [ReadonlyArray<string>, (next: string[]) => void] {
  const [current, setCurrent] = useControllableState<ReadonlyArray<string>>({
    value,
    defaultValue: defaultValue ?? NO_VALUES,
    onChange: onValueChange && ((next) => onValueChange([...next])),
    name,
  });
  const change = (next: string[]) => {
    if (mandatory && next.length === 0) return;
    if (sameValues(next, current)) return;
    setCurrent(next);
  };
  return [current, change];
}

function sameValues(a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean {
  return a.length === b.length && a.every((item) => b.includes(item));
}
