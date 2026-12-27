import { useCallback, useSyncExternalStore } from "react";

// Um relógio por intervalo para a página toda: cem tempos relativos na tela
// dividem um `setInterval`, e ele para quando ninguém mais ouve.
interface Clock {
  listeners: Set<() => void>;
  timer: ReturnType<typeof setInterval> | undefined;
  now: number;
}

const clocks = new Map<number, Clock>();

function clockFor(interval: number): Clock {
  let clock = clocks.get(interval);
  if (!clock) {
    clock = { listeners: new Set(), timer: undefined, now: Date.now() };
    clocks.set(interval, clock);
  }
  return clock;
}

function subscribeTo(interval: number, listener: () => void): () => void {
  const clock = clockFor(interval);
  const tick = () => {
    clock.now = Date.now();
    clock.listeners.forEach((each) => each());
  };
  clock.listeners.add(listener);
  if (clock.timer === undefined) {
    // Quem chega depois de uma pausa não lê a hora de quando o relógio parou.
    clock.now = Date.now();
    clock.timer = setInterval(tick, interval);
    // A aba que volta do segundo plano acerta a hora na hora, sem esperar o
    // próximo passo (o navegador segura os timers da aba escondida).
    document.addEventListener("visibilitychange", tick);
  }
  return () => {
    clock.listeners.delete(listener);
    if (clock.listeners.size === 0 && clock.timer !== undefined) {
      clearInterval(clock.timer);
      clock.timer = undefined;
      document.removeEventListener("visibilitychange", tick);
    }
  };
}

const getServerSnapshot = () => undefined;

/**
 * O instante atual (milissegundos), atualizado a cada `interval`: o relógio
 * de quem mostra "há 5 minutos", uma contagem regressiva ou "aberto agora".
 * Todos os componentes com o mesmo intervalo dividem um temporizador. No
 * servidor e antes de hidratar devolve `undefined` (a hora do servidor não é
 * a da pessoa): desenhe o valor absoluto nesse caso.
 *
 * @param interval De quanto em quanto tempo atualizar, em ms. Padrão: 30000.
 *
 * @example
 * const now = useNow(1000);
 * const left = now === undefined ? undefined : deadline - now;
 */
export function useNow(interval = 30_000): number | undefined {
  const step = Number.isFinite(interval) && interval >= 250 ? interval : 30_000;
  const subscribe = useCallback((listener: () => void) => subscribeTo(step, listener), [step]);
  const getSnapshot = useCallback(() => clockFor(step).now, [step]);
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
