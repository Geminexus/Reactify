import type { RepeatConfig } from "./form-sections";

// Os valores da seção repetível (cópia, chaves dos campos e item novo). Uso
// interno do kit: a raiz do pacote não reexporta este módulo.

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function valueAt(values: Record<string, unknown>, path: readonly string[]): unknown {
  const [head, ...rest] = path;
  const current = values[head];
  if (rest.length === 0) return current;
  return isRecord(current) ? valueAt(current, rest) : undefined;
}

// Cópia com o valor no caminho, sem mexer no objeto de quem chamou.
export function withValueAt(
  values: Record<string, unknown>,
  path: readonly string[],
  value: unknown,
): Record<string, unknown> {
  const [head, ...rest] = path;
  if (rest.length === 0) return { ...values, [head]: value };
  const current = values[head];
  return { ...values, [head]: withValueAt(isRecord(current) ? current : {}, rest, value) };
}

function hasKeyAtPath(value: unknown, path: readonly string[]): boolean {
  const [head, ...rest] = path;
  if (!isRecord(value) || !Object.hasOwn(value, head)) return false;
  return rest.length === 0 || hasKeyAtPath(value[head], rest);
}

/** Cópia profunda de objeto literal e array; `Date`, `File` e o resto vão pela referência. */
export function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) return value.map((entry) => cloneValue(entry as unknown)) as T;
  if (isRecord(value)) {
    const proto: unknown = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) return value;
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, cloneValue(entry)]),
    ) as T;
  }
  return value;
}

/**
 * O item com a chave de cada campo dele (`undefined` onde não veio). O campo,
 * ao montar, põe a chave nos valores; sem ela na base, adicionar e remover um
 * item (ou trocar o array) contaria como alteração.
 */
export function withItemKeys(repeat: RepeatConfig, item: unknown): Record<string, unknown> {
  return (repeat.fields as readonly { name: string }[]).reduce<Record<string, unknown>>(
    (current, field) => {
      const path = field.name.split(".");
      return hasKeyAtPath(current, path) ? current : withValueAt(current, path, undefined);
    },
    isRecord(item) ? item : {},
  );
}

/**
 * Um item novo da seção repetível: o `newItem` (função chamada agora, ou
 * cópia profunda do objeto), com a chave de todo campo. O vazio de texto
 * ainda é `""`: quem entra nos valores passa antes pelo `emptyTextAsUndefined`.
 */
export function buildRepeatItem(repeat: RepeatConfig): Record<string, unknown> {
  const given: unknown =
    typeof repeat.newItem === "function" ? repeat.newItem() : cloneValue(repeat.newItem);
  return withItemKeys(repeat, given);
}
