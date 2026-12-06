import { KitProvider, themeScript } from "@geminexus/reactify";
import type { ReactNode } from "react";

// A raiz de um app com renderização no servidor (o layout do React Router ou
// do Next). O script no `<head>` aplica a classe do tema antes do React: a
// primeira pintura já sai no tema gravado, sem piscar.
// #region root
const THEME_KEY = "pedidos-theme";

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    // O script muda a classe do `<html>` antes da hidratação: a diferença é esperada.
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript({ storageKey: THEME_KEY }) }} />
      </head>
      <body>
        <KitProvider theme="system" themeStorageKey={THEME_KEY}>
          {children}
        </KitProvider>
      </body>
    </html>
  );
}
// #endregion
