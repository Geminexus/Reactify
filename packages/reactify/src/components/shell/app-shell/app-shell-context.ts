import { createContext, useContext } from "react";

/**
 * O estado que o `AppShell` compartilha com as peças dentro dele: se a tela é
 * de celular, se a drawer `start` está aberta (só vale no celular, onde ela é
 * temporária) e se o shell tem drawer `start` (para a AppBar mostrar o botão
 * que a abre).
 */
export interface AppShellState {
  isMobile: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  hasStart: boolean;
}

export const AppShellContext = createContext<AppShellState | null>(null);

/** O estado do shell em volta; `null` fora de um `AppShell`. */
export function useAppShell(): AppShellState | null {
  return useContext(AppShellContext);
}
