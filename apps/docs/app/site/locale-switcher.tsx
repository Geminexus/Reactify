import { lazy, Suspense } from "react";

import { locales } from "../lib/locale";

// O menu (e o `ActionMenu` do kit) só entra no bundle quando há o que trocar.
const LocaleMenu = lazy(() => import("./locale-menu"));

/** O seletor de idioma: só aparece com dois ou mais idiomas ativos. */
export function LocaleSwitcher() {
  if (locales.length < 2) return null;
  return (
    <Suspense fallback={null}>
      <LocaleMenu />
    </Suspense>
  );
}
