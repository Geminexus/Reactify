import { useState } from "react";

/**
 * Os valores já ativos ao menos uma vez (a aba, a etapa), para o
 * `keepMounted="visited"`. Estado derivado no render: o valor novo entra no
 * `Set` sem esperar um efeito. `undefined` (nada ativo) não entra.
 */
export function useVisited(active: string | undefined): ReadonlySet<string> {
  const [visited, setVisited] = useState<ReadonlySet<string>>(
    () => new Set(active === undefined ? [] : [active]),
  );
  if (active !== undefined && !visited.has(active)) {
    const next = new Set(visited).add(active);
    setVisited(next);
    return next;
  }
  return visited;
}
