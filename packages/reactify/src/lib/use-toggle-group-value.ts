import { warnOnce } from "./dev-warning";
import { useControllableState } from "./use-controllable-state";

const NO_VALUES: ReadonlyArray<string> = [];

/**
 * A lista de valores marcados de um grupo de alternância (`ButtonToggle`,
 * `ChipGroup`), controlada ou não. Com `mandatory`, o pedido que esvaziaria a
 * lista é ignorado: o último marcado não desmarca. Lista igual à atual não
 * chama o `onValueChange` (a lista nova nunca é `Object.is` igual à velha).
 * Em dev, avisa quando `mandatory` começa sem nenhum marcado e quando um
 * valor marcado não está nos `items`. Interno.
 */
export function useToggleGroupValue({
  value,
  defaultValue,
  onValueChange,
  mandatory,
  items,
  name,
}: {
  value: ReadonlyArray<string> | undefined;
  defaultValue: ReadonlyArray<string> | undefined;
  onValueChange: ((value: string[]) => void) | undefined;
  mandatory: boolean;
  items: ReadonlyArray<{ value: string }>;
  name: string;
}): [ReadonlyArray<string>, (next: string[]) => void] {
  const [current, setCurrent] = useControllableState<ReadonlyArray<string>>({
    value,
    defaultValue: defaultValue ?? NO_VALUES,
    onChange: onValueChange && ((next) => onValueChange([...next])),
    name,
  });
  if (mandatory && current.length === 0) {
    warnOnce(
      `${name}: \`mandatory\` sem nenhum marcado; passe \`defaultValue\` (ou \`value\`) com um dos items.`,
    );
  }
  for (const marked of current) {
    if (!items.some((item) => item.value === marked)) {
      warnOnce(
        `${name}: "${marked}" não está nos items; use o \`value\` de um item ou tire-o da lista.`,
      );
    }
  }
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
