import { createContext, useContext } from "react";

/**
 * Acabamento da casca: `flat` (regiões coladas, separadas por filetes) ou
 * `inset` (regiões viram painéis com borda e raio sobre um fundo neutro).
 */
export type AppShellVariant = "flat" | "inset";

/**
 * O estado que o `AppShell` compartilha com as peças dentro dele: se a tela é
 * de celular, se a drawer `start` está aberta (só vale no celular, onde ela é
 * temporária), se o shell tem drawer `start` (para a AppBar mostrar o botão
 * que a abre) e o `variant` já resolvido (`inset` vira `flat` no celular).
 */
export interface AppShellState {
  isMobile: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  hasStart: boolean;
  variant: AppShellVariant;
  /**
   * No desktop, se a navegação `start` está no estado padrão do modo: a
   * permanente à vista (`false` a esconde) e o rail recolhido (`false` o fixa
   * expandido). Padrão: `true`. No celular não vale: ali manda `open`.
   */
  desktopStartOpen: boolean;
  setDesktopStartOpen: (open: boolean) => void;
  /**
   * O modo da `Drawer` `start`, que ela mesma registra (`null` sem drawer).
   * No `rail`, `desktopStartOpen=false` é o rail fixo expandido; na
   * `permanent`, é ela escondida.
   */
  startMode: "permanent" | "rail" | "temporary" | null;
  setStartMode: (mode: "permanent" | "rail" | "temporary" | null) => void;
  /** Se o shell tem drawer `end` (a região `end` com conteúdo). */
  hasEnd: boolean;
  /**
   * Se a drawer `end` está aberta (só vale no celular, onde ela é temporária;
   * no desktop ela fica no grid). O app abre com `setEndOpen(true)` de um
   * botão próprio, como o `endButton` da `AppBar`.
   */
  endOpen: boolean;
  setEndOpen: (open: boolean) => void;
}

export const AppShellContext = createContext<AppShellState | null>(null);

/** O estado do shell em volta; `null` fora de um `AppShell`. */
export function useAppShell(): AppShellState | null {
  return useContext(AppShellContext);
}
