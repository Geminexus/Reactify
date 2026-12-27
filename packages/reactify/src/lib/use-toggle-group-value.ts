import { useMemo } from "react";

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

/** A seleção em lista de um grupo de alternância (`ButtonToggle`, `ChipGroup`): o padrão. */
export interface ToggleGroupListSelection {
  single?: false;
  /** Marca vários itens ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). */
  multiple?: boolean;
  /** Valores marcados (controlado). */
  value?: ReadonlyArray<string>;
  /** Valores marcados no início (não controlado). Padrão: nenhum. */
  defaultValue?: ReadonlyArray<string>;
  /** Chamado com a lista nova a cada mudança. */
  onValueChange?: (value: string[]) => void;
}

/** A seleção única em valor simples de um grupo de alternância (`single`). */
export interface ToggleGroupSingleSelection {
  /**
   * Seleção única em valor simples: `value` é o item marcado (`null` ou
   * `undefined`, nenhum) e o `onValueChange` recebe o valor, ou `undefined`
   * ao desmarcar. Dispensa a lista de um item só. Não combina com `multiple`.
   *
   * @example
   * <ButtonToggle single label="Período" items={periods} value={period} onValueChange={setPeriod} />
   */
  single: true;
  multiple?: never;
  /** O valor marcado (controlado); `null`, nenhum. */
  value?: string | null;
  /** O valor marcado no início (não controlado). Padrão: nenhum. */
  defaultValue?: string | null;
  /** Chamado com o valor marcado, ou `undefined` quando o item é desmarcado. */
  onValueChange?: (value: string | undefined) => void;
}

type LooseSelection = {
  single?: boolean;
  value?: ReadonlyArray<string> | string | null;
  defaultValue?: ReadonlyArray<string> | string | null;
  onValueChange?: ((value: string[]) => void) | ((value: string | undefined) => void);
};

// O valor simples vira lista: `undefined` segue "não controlado" e `null`,
// "controlado e vazio".
function asList(value: LooseSelection["value"]): ReadonlyArray<string> | undefined {
  if (value === undefined) return undefined;
  if (value === null) return NO_VALUES;
  return typeof value === "string" ? [value] : value;
}

/**
 * A seleção em lista, como o motor do grupo a lê, a partir das props da peça
 * nos dois formatos (`single` ou lista). A lista feita de um valor simples
 * tem identidade estável enquanto o valor não muda: o estado controlado não
 * vê um valor novo a cada render. Interno.
 */
export function useListSelection({ single, value, defaultValue, onValueChange }: LooseSelection): {
  value: ReadonlyArray<string> | undefined;
  defaultValue: ReadonlyArray<string> | undefined;
  onValueChange: ((value: string[]) => void) | undefined;
} {
  const listValue = useMemo(() => asList(value), [value]);
  const listDefault = useMemo(() => asList(defaultValue), [defaultValue]);
  return {
    value: listValue,
    defaultValue: listDefault,
    onValueChange:
      onValueChange &&
      (single
        ? (next) => (onValueChange as (value: string | undefined) => void)(next[0])
        : (onValueChange as (value: string[]) => void)),
  };
}
