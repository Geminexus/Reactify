// Interno do kit (fora do `exports`): a base de valores do `FormBuilder` e do
// `FormDialog` e os utilitários de objeto do `FormBuilderHandle`.
import {
  sectionFields,
  withRepeatDefaults,
  type FormSection,
} from "../components/form/form-sections";

/** Objeto literal (não `Date`, `File`, array): `setValues` desce nele campo a campo. */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") return false;
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/** Os caminhos folha de um valor parcial (`{ a: { b: 1 } }` dá `a.b`). */
export function leafEntries(values: Record<string, unknown>, prefix = ""): [string, unknown][] {
  return Object.entries(values).flatMap(([key, value]) => {
    const path = `${prefix}${key}`;
    return isPlainObject(value) ? leafEntries(value, `${path}.`) : [[path, value]];
  });
}

/** `base` com `patch` por cima, descendo nos objetos literais; nenhum dos dois muda. */
export function mergeDeep(base: Record<string, unknown>, patch: Record<string, unknown>) {
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const current = merged[key];
    merged[key] =
      isPlainObject(value) && isPlainObject(current) ? mergeDeep(current, value) : value;
  }
  return merged;
}

/**
 * Igualdade profunda de valores de formulário: objeto literal e array por
 * conteúdo, `Date` pelo instante, o resto (`File`, função) pela identidade.
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => deepEqual(item, b[index]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]))
    );
  }
  return false;
}

/** O caminho existe como chave (mesmo com `undefined`); `null` quando um pai não é objeto. */
function hasKeyAt(values: Record<string, unknown>, path: readonly string[]): boolean | null {
  const [head, ...rest] = path;
  if (rest.length === 0) return Object.hasOwn(values, head);
  if (!Object.hasOwn(values, head)) return false;
  const current = values[head];
  return isPlainObject(current) ? hasKeyAt(current, rest) : null;
}

/**
 * A base do formulário: os itens vazios das seções repetíveis
 * (`withRepeatDefaults`) e a chave de todo campo que não veio, com
 * `undefined`. O react-hook-form compara a base com os valores chave a chave,
 * e o campo, ao montar, põe a chave dele nos valores: sem ela na base, o
 * formulário recém-aberto (ou recém-descartado) contaria como alterado.
 */
export function formBase(sections: readonly FormSection[], values: object | undefined) {
  return sectionFields(sections).reduce(
    (current, field) => {
      const path = field.name.split(".");
      if (hasKeyAt(current, path) !== false) return current;
      const patch = path.reduceRight<unknown>((inner, key) => ({ [key]: inner }), undefined);
      return mergeDeep(current, patch as Record<string, unknown>);
    },
    withRepeatDefaults(sections, values),
  );
}
