import { Suspense } from "react";

import { lazyPart } from "../../../lib/lazy-part";
import type { AlertProps } from "./alert";

const AlertView = lazyPart<AlertProps>(() => import("./alert").then((module) => module.Alert));

/**
 * Baixa o módulo do `Alert` antes do primeiro uso; depois dele, o
 * `LazyAlert` monta sem passar pelo `fallback`. Os testes chamam no
 * `beforeAll` para o `getBy` logo depois do `render` achar o aviso.
 */
export function preloadAlert(): Promise<void> {
  return AlertView.preload().then(() => undefined);
}

/**
 * O `Alert` baixado sob demanda, para peças que só às vezes mostram um aviso
 * (`QueryState` no erro com dado antigo, `Page` com `alerts`). O `Alert` traz
 * a lib `motion` (arrasto para dispensar), que não deve entrar no pacote
 * inicial de quem só desenha a peça. Enquanto baixa, não mostra nada.
 */
export function LazyAlert(props: AlertProps) {
  return (
    <Suspense fallback={null}>
      <AlertView {...props} />
    </Suspense>
  );
}
