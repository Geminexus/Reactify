import { lazy, Suspense } from "react";

import { locales } from "../lib/locale";

// O menu (e o `ActionMenu` do kit) só entra no bundle quando há o que trocar.
const LocaleMenu = lazy(() => import("./locale-menu"));

/**
 * O seletor de idioma: só aparece com dois ou mais idiomas ativos.
 *
 * Pendência (para quando o segundo idioma for real): o botão vem no HTML
 * pré-renderizado, mas o trecho lazy hidrata depois da casca, e um clique
 * nesse intervalo se perde (o e2e de idioma clica de novo). Pré-carregar o
 * `locale-menu` junto da casca, ou desenhá-lo inerte até hidratar, resolve.
 */
export function LocaleSwitcher() {
  if (locales.length < 2) return null;
  return (
    <Suspense fallback={null}>
      <LocaleMenu />
    </Suspense>
  );
}
