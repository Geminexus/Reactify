import { lazy, Suspense, type ComponentType } from "react";

import type { AlertProps } from "./alert";

type AlertComponent = ComponentType<AlertProps>;

let loaded: AlertComponent | undefined;

/**
 * Baixa o módulo do `Alert` antes do primeiro uso; depois dele, o
 * `LazyAlert` monta sem passar pelo `fallback`. Os testes chamam no
 * `beforeAll` para o `getBy` logo depois do `render` achar o aviso.
 */
export function preloadAlert(): Promise<void> {
  return import("./alert").then((module) => {
    loaded = module.Alert;
  });
}

// Com o módulo já baixado, o `lazy` recebe um thenable que resolve na hora
// (chama o `then` de forma síncrona) e não suspende.
const AlertView = lazy<AlertComponent>(() => {
  const ready = loaded;
  if (ready === undefined) {
    return import("./alert").then((module) => {
      loaded = module.Alert;
      return { default: module.Alert };
    });
  }
  const thenable = {
    then: (resolve: (module: { default: AlertComponent }) => void) => resolve({ default: ready }),
  };
  return thenable as unknown as Promise<{ default: AlertComponent }>;
});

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
