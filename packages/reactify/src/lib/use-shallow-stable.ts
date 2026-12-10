import { useState } from "react";

import { deepEqual } from "./deep-equal";

/**
 * Devolve a mesma referência enquanto o valor é igual ao anterior em
 * profundidade: objetos planos e arrays chave a chave, `Date` pelo instante,
 * elementos React por tipo, key e props. Funções comparam por identidade:
 * um objeto com função inline (mensagem-função, callback) muda a cada render,
 * então passe essas funções estáveis. Deixa o app passar `messages`, `icons`, `defaults` e afins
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
