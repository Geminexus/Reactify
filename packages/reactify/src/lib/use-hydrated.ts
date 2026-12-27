import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Se o navegador já assumiu a página (hidratou). No servidor e no primeiro
 * desenho do navegador, `false`; depois, `true`, sem piscar em navegação no
 * cliente. Serve para o que só existe no navegador: habilitar o botão de um
 * formulário que depende de JavaScript, ler o `localStorage`, desenhar a hora
 * local.
 *
 * @example
 * const hydrated = useHydrated();
 * <Button type="submit" disabled={!hydrated}>Entrar</Button>
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
