import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { toast } from "@geminexus/reactify";

import { songById, type CodeSystem } from "./data";

// Estado do app de prova (não é do kit): sistema de código, favoritos,
// música aberta no painel e a simulação de "sem conexão".
interface ListaState {
  system: CodeSystem;
  setSystem: (system: CodeSystem) => void;
  favorites: ReadonlySet<string>;
  toggleFavorite: (songId: string) => void;
  openSongId: string | null;
  openSong: (songId: string | null) => void;
  simulateOffline: boolean;
  setSimulateOffline: (value: boolean) => void;
}

const ListaContext = createContext<ListaState | null>(null);

export function ListaStateProvider({ children }: { children: ReactNode }) {
  const [system, setSystem] = useState<CodeSystem>("raf");
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(() => new Set(["s2", "s5"]));
  const [openSongId, openSong] = useState<string | null>(null);
  const [simulateOffline, setSimulateOffline] = useState(false);

  const value = useMemo<ListaState>(
    () => ({
      system,
      setSystem,
      favorites,
      toggleFavorite: (songId) => {
        const next = new Set(favorites);
        const removed = next.delete(songId);
        if (!removed) next.add(songId);
        setFavorites(next);
        const { title } = songById(songId);
        toast(removed ? `${title} saiu dos favoritos` : `${title} nos favoritos`, {
          // Desfaz só esta troca, sobre o conjunto do momento do clique em Desfazer.
          action: {
            label: "Desfazer",
            onSelect: () =>
              setFavorites((current) => {
                const undone = new Set(current);
                if (removed) undone.add(songId);
                else undone.delete(songId);
                return undone;
              }),
          },
        });
      },
      openSongId,
      openSong,
      simulateOffline,
      setSimulateOffline,
    }),
    [system, favorites, openSongId, simulateOffline],
  );

  return <ListaContext.Provider value={value}>{children}</ListaContext.Provider>;
}

export function useLista(): ListaState {
  const state = useContext(ListaContext);
  if (!state) throw new Error("useLista fora do ListaStateProvider");
  return state;
}
