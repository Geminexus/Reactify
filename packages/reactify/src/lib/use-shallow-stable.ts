import { isValidElement, useState } from "react";

function isPlainRecord(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sameKeys(a: Record<PropertyKey, unknown>, b: Record<PropertyKey, unknown>): boolean {
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every(
    (key) => Object.hasOwn(b, key) && (Object.is(a[key], b[key]) || sameElement(a[key], b[key])),
  );
}

// Elemento React inline (`<svg />` num objeto de ícones) é novo a cada render:
// vale como igual o de mesmo tipo, chave e props iguais (raso, sem `children`
// em elemento).
function sameElement(a: unknown, b: unknown): boolean {
  if (!isValidElement(a) || !isValidElement(b)) return false;
  if (a.type !== b.type || a.key !== b.key) return false;
  const propsA = a.props as Record<PropertyKey, unknown>;
  const propsB = b.props as Record<PropertyKey, unknown>;
  return sameKeys(propsA, propsB);
}

function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!isPlainRecord(a) || !isPlainRecord(b)) return false;
  return sameKeys(a, b);
}

/**
 * Devolve a mesma referência enquanto o valor é igual ao anterior chave a
 * chave (e, nos valores que são elementos React, tipo, chave e props). Deixa o
 * app passar `messages`, `icons` e afins inline sem recriar o contexto do kit.
 */
export function useShallowStable<T>(value: T): T {
  const [stable, setStable] = useState(value);
  if (shallowEqual(stable, value)) return stable;
  // Atualizar o estado durante o render é o padrão permitido para guardar o
  // valor anterior: o React refaz o render logo em seguida.
  setStable(value);
  return value;
}
