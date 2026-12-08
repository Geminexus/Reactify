import { isValidElement, useState } from "react";

function isPlainRecord(value: unknown): value is Record<PropertyKey, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function sameRecord(a: Record<PropertyKey, unknown>, b: Record<PropertyKey, unknown>): boolean {
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}

// Igualdade recursiva de dados: objetos planos e arrays chave a chave, elementos
// React por tipo, key e props (também recursivas). Funções e demais objetos
// (Date, Map, instâncias) comparam por identidade.
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (isValidElement(a) && isValidElement(b)) {
    return (
      a.type === b.type &&
      a.key === b.key &&
      deepEqual(a.props as Record<PropertyKey, unknown>, b.props as Record<PropertyKey, unknown>)
    );
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => deepEqual(item, b[index]));
  }
  if (isPlainRecord(a) && isPlainRecord(b)) return sameRecord(a, b);
  return false;
}

/**
 * Devolve a mesma referência enquanto o valor é igual ao anterior em
 * profundidade: objetos planos e arrays chave a chave, elementos React por
 * tipo, key e props. Funções comparam por identidade: um objeto com função
 * inline (mensagem-função, callback) muda a cada render, então passe essas
 * funções estáveis. Deixa o app passar `messages`, `icons`, `defaults` e afins
 * inline sem recriar o contexto do kit.
 */
export function useShallowStable<T>(value: T): T {
  const [stable, setStable] = useState(value);
  if (deepEqual(stable, value)) return stable;
  // Atualizar o estado durante o render é o padrão permitido para guardar o
  // valor anterior: o React refaz o render logo em seguida.
  setStable(value);
  return value;
}
