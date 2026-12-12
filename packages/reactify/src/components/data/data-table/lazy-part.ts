import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** Uma peça da tabela baixada sob demanda, com o `preload` que adianta a carga. */
export type LazyPart<P> = LazyExoticComponent<ComponentType<P>> & {
  /** Baixa o módulo antes do primeiro uso; depois dele, a peça monta sem suspender. */
  preload: () => Promise<unknown>;
};

/**
 * `React.lazy` de um recurso opcional da `DataTable` (seleção, menu de
 * colunas, paginação): o módulo só entra no pacote de quem liga o recurso.
 * Se o `preload` já trouxe o módulo, a peça resolve na hora, sem passar pelo
 * `fallback` (o `lazy` aceita um thenable que chama o `then` na hora).
 */
export function lazyPart<P>(load: () => Promise<ComponentType<P>>): LazyPart<P> {
  let loaded: ComponentType<P> | undefined;
  const preload = () =>
    load().then((component) => {
      loaded = component;
      return component;
    });
  const part = lazy(() => {
    const ready = loaded;
    if (ready === undefined) return preload().then((component) => ({ default: component }));
    const thenable = {
      then: (resolve: (module: { default: ComponentType<P> }) => void) =>
        resolve({ default: ready }),
    };
    return thenable as unknown as Promise<{ default: ComponentType<P> }>;
  });
  return Object.assign(part, { preload });
}
