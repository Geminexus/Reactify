import { useCallback, useEffect } from "react";

/** Urgência do anúncio: `polite` espera a fala atual; `assertive` a interrompe. */
export type AnnouncePoliteness = "polite" | "assertive";

/** Quanto tempo o nó do anúncio fica na região, em ms. */
const ANNOUNCEMENT_LIFETIME = 7000;

const REGION_ATTRIBUTE = "data-kit-announcer";

/**
 * Garante o conjunto único de regiões vivas no `body` do documento. Estado
 * compartilhado entre o host e os hooks: o próprio DOM, sem contexto React.
 * O `aria-live` explícito é o que poupa as regiões do `aria-hidden` que o
 * Base UI põe nos irmãos de um diálogo modal (o `role="status"` sozinho não
 * basta). Seguro no servidor: sem `document`, não faz nada.
 */
function ensureRegion(politeness: AnnouncePoliteness): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const existing = document.body.querySelector<HTMLElement>(
    `[${REGION_ATTRIBUTE}="${politeness}"]`,
  );
  if (existing) return existing;
  const region = document.createElement("div");
  region.setAttribute(REGION_ATTRIBUTE, politeness);
  region.setAttribute("aria-live", politeness);
  region.setAttribute("aria-atomic", "true");
  region.className = "sr-only";
  document.body.appendChild(region);
  return region;
}

function ensureRegions() {
  ensureRegion("polite");
  ensureRegion("assertive");
}

function announce(message: string, politeness: AnnouncePoliteness) {
  const region = ensureRegion(politeness);
  if (!region) return;
  // Nó novo a cada anúncio (o mesmo texto duas vezes é lido duas vezes); os
  // anteriores saem antes, porque a região é atômica e o leitor releria o
  // texto velho junto com o novo.
  const node = document.createElement("div");
  node.textContent = message;
  region.replaceChildren(node);
  setTimeout(() => node.remove(), ANNOUNCEMENT_LIFETIME);
}

/**
 * Host interno das regiões vivas, montado pelo `KitProvider` da raiz (como o
 * `ConfirmHost`). Cria as regiões no `body` ao montar, antes de qualquer
 * anúncio.
 */
export function AnnouncerHost() {
  useEffect(() => {
    ensureRegions();
  }, []);
  return null;
}

/** Função devolvida por `useAnnounce`. */
export type Announce = (message: string, options?: { politeness?: AnnouncePoliteness }) => void;

/**
 * Anuncia um texto ao leitor de tela pela região viva única do kit, montada
 * pelo `KitProvider` da raiz antes de qualquer anúncio. `assertive`
 * interrompe a leitura: só para erro que pede ação. Sem `KitProvider` na raiz,
 * o hook cria a região no `body` ao montar. Não faz nada no servidor.
 *
 * @example
 * const announce = useAnnounce();
 * announce("Nenhum resultado");
 * announce("Falha ao salvar a fatura", { politeness: "assertive" });
 */
export function useAnnounce(): Announce {
  useEffect(() => {
    ensureRegions();
  }, []);
  return useCallback((message, options) => announce(message, options?.politeness ?? "polite"), []);
}
