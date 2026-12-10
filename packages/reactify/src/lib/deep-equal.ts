import { isValidElement } from "react";

import { isPlainObject } from "./is-plain-object";

/**
 * Igualdade profunda de dados: objeto literal e array chave a chave, `Date`
 * pelo instante, elemento React por tipo, `key` e props (também recursivas).
 * O resto (`File`, função, `Map`, instância) compara pela identidade.
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (isValidElement(a) && isValidElement(b)) {
    return a.type === b.type && a.key === b.key && deepEqual(a.props, b.props);
  }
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
