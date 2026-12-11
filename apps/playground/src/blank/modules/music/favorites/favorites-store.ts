import { create } from "zustand";

interface FavoritesState {
  /** Os ids das músicas favoritas. */
  ids: ReadonlySet<string>;
  /** Marca ou desmarca uma música. */
  toggle: (id: string) => void;
}

/**
 * Os favoritos, até a sessão e o backend entrarem. Cada leitor assina só o
 * que lê (`useIsFavorite(id)`): favoritar uma música renderiza só o botão
 * dela, não a lista inteira.
 */
const useFavoritesStore = create<FavoritesState>()((set) => ({
  ids: new Set(),
  toggle: (id) =>
    set(({ ids }) => {
      const next = new Set(ids);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ids: next };
    }),
}));

/** Se a música é favorita; renderiza só quando isso muda para ela. */
export function useIsFavorite(id: string): boolean {
  return useFavoritesStore((state) => state.ids.has(id));
}

/** Marca ou desmarca uma música (função estável, não assina o estado). */
export function toggleFavorite(id: string): void {
  useFavoritesStore.getState().toggle(id);
}
