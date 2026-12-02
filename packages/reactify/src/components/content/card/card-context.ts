import { createContext, useContext } from "react";

/** Marca a árvore dentro de um `Card`. */
export const InsideCardContext = createContext(false);

/**
 * `true` dentro de um `Card`. A peça que abriria o próprio quadro (os filtros
 * da tabela) usa para virar faixa: quadro dentro de quadro não.
 */
export function useInsideCard(): boolean {
  return useContext(InsideCardContext);
}
