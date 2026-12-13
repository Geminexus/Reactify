import {
  lazy,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from "react";

/** Entrega um pedido à UI já carregada. */
export type ViewOpener<T> = (item: T) => void;

/** Liga a UI carregada ao host (`null` ao desmontar). */
export type ConnectView<T> = (view: ViewOpener<T> | null) => void;

/** As props da UI baixada sob demanda: só o `connect`. */
export interface DeferredViewProps<T> {
  connect: ConnectView<T>;
}

interface Bridge<T> {
  view: ViewOpener<T> | null;
  waiting: T[];
}

/**
 * O lado leve de um host global (o do `confirm()`, o do `ActionConfig.dialog`)
 * cuja UI é baixada só no primeiro pedido. Registra um abridor por `register`
 * (num layout effect, antes dos efeitos dos filhos) que entrega o pedido à UI
 * já ligada ou o guarda até ela se ligar por `connect`, na ordem. `requested`
 * vira `true` no primeiro pedido: é quando o host passa a desenhar a UI. Ao
 * desmontar, os pedidos guardados vão para `drop`. `register` e `drop` devem
 * ser estáveis (funções do módulo).
 */
export function useDeferredView<T>(
  register: (open: ViewOpener<T>) => () => void,
  drop: (item: T) => void,
): { requested: boolean; connect: ConnectView<T> } {
  const [requested, setRequested] = useState(false);
  const bridgeRef = useRef<Bridge<T>>({ view: null, waiting: [] });

  useLayoutEffect(() => {
    const bridge = bridgeRef.current;
    const unregister = register((item) => {
      if (bridge.view) {
        bridge.view(item);
        return;
      }
      bridge.waiting.push(item);
      setRequested(true);
    });
    return () => {
      unregister();
      // Host desmontado antes da UI chegar: quem aguardava não fica pendurado.
      for (const item of bridge.waiting.splice(0)) drop(item);
    };
  }, [register, drop]);

  const connect = useCallback<ConnectView<T>>((view) => {
    const bridge = bridgeRef.current;
    bridge.view = view;
    if (!view) return;
    for (const item of bridge.waiting.splice(0)) view(item);
  }, []);

  return { requested, connect };
}

/**
 * A UI do host como `lazy`. Se o módulo não baixa (rede caiu, deploy trocou
 * os arquivos), a falha não derruba a raiz do app: sai no console e os
 * pedidos vão para `drop`.
 */
export function lazyView<T>(
  load: () => Promise<ComponentType<DeferredViewProps<T>>>,
  failure: string,
  drop: (item: T) => void,
): LazyExoticComponent<ComponentType<DeferredViewProps<T>>> {
  function DropAll({ connect }: DeferredViewProps<T>) {
    useLayoutEffect(() => {
      connect(drop);
      return () => connect(null);
    }, [connect]);
    return null;
  }
  return lazy<ComponentType<DeferredViewProps<T>>>(() =>
    load().then(
      (view) => ({ default: view }),
      (error: unknown) => {
        console.error(failure, error);
        return { default: DropAll };
      },
    ),
  );
}
