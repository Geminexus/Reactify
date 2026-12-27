import { useEffect, useRef, useState } from "react";

export interface CountUpOptions {
  /** Quanto a contagem leva, em ms. Padrão: 400. */
  duration?: number | undefined;
  /**
   * De onde o número parte ao aparecer. Sem ele, o primeiro valor já aparece
   * pronto (como no HTML do servidor) e só as mudanças seguintes contam.
   */
  from?: number | undefined;
  /** `false` devolve o valor direto, sem contar. Padrão: `true`. */
  enabled?: boolean | undefined;
  /**
   * `true` segura a contagem no ponto de partida (o `from`) até virar
   * `false`: o número que só começa a contar quando entra na tela.
   */
  paused?: boolean | undefined;
}

/** Casas decimais do alvo (até 4): o número no meio da contagem usa as mesmas. */
function decimalsOf(value: number): number {
  const text = String(value);
  const dot = text.indexOf(".");
  return dot === -1 || text.includes("e") ? 0 : Math.min(4, text.length - dot - 1);
}

/**
 * O número que conta até o valor: a cada mudança de `value`, devolve os
 * passos de onde estava até o novo, desacelerando no fim. Serve ao total de
 * um painel que se atualiza, a um placar, a um contador. No movimento
 * reduzido, e no servidor, devolve o valor direto. Os passos têm as mesmas
 * casas decimais do alvo.
 *
 * Mostre o valor final ao leitor de tela (um `sr-only` ao lado do número
 * animado com `aria-hidden`): a `Metric` com `animate` já faz isso.
 *
 * @example
 * const shown = useCountUp(total);
 * <span aria-hidden>{formatNumber("integer", shown)}</span>
 */
export function useCountUp(value: number, options: CountUpOptions = {}): number {
  const { duration = 400, from, enabled = true, paused = false } = options;
  const [shown, setShown] = useState(from ?? value);
  // De onde a próxima contagem parte: o que está na tela agora.
  const current = useRef(from ?? value);

  useEffect(() => {
    if (paused) return;
    const start = current.current;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!enabled || reduced || duration <= 0 || start === value || !Number.isFinite(value)) {
      current.current = value;
      setShown(value);
      return;
    }
    const factor = 10 ** decimalsOf(value);
    const began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, (now - began) / duration);
      // Desacelera no fim (ease-out cúbico), como as entradas do kit.
      const eased = 1 - (1 - progress) ** 3;
      const next =
        progress === 1 ? value : Math.round((start + (value - start) * eased) * factor) / factor;
      current.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration, enabled, paused]);

  return enabled ? shown : value;
}
