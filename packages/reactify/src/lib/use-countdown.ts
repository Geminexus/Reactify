import { useEffect, useMemo, useRef, useState } from "react";

import { toLocalDate } from "./format";
import { useHydrated } from "./use-hydrated";

/** Uma unidade da contagem regressiva, da maior para a menor. */
export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

const unitMs: Record<CountdownUnit, number> = {
  days: 86_400_000,
  hours: 3_600_000,
  minutes: 60_000,
  seconds: 1000,
};

/** A ordem das unidades, da maior para a menor. */
export const countdownUnits = ["days", "hours", "minutes", "seconds"] as const;

export interface CountdownOptions {
  /**
   * As unidades em que o tempo é partido. A maior da lista absorve o resto:
   * sem `days`, 2 dias viram 48 em `hours`. Padrão: as quatro.
   */
  units?: readonly CountdownUnit[] | undefined;
  /**
   * O instante de comparação, fixo: com ele a contagem não usa o relógio (não
   * anda) e já sai pronta no servidor. Serve ao teste e à story.
   */
  now?: Date | number | undefined;
  /**
   * Chamado uma vez quando a contagem chega a zero com a peça na tela. Não é
   * chamado se a data já tinha passado na montagem (leia o `done`).
   */
  onComplete?: (() => void) | undefined;
}

export interface CountdownState {
  /** Dias que faltam (0 sem `days` nas unidades). */
  days: number;
  /** Horas que faltam, descontados os dias (ou o total de horas, sem `days`). */
  hours: number;
  minutes: number;
  seconds: number;
  /** O que falta, em milissegundos (nunca negativo). */
  remaining: number;
  /** A data chegou (ou já tinha passado). */
  done: boolean;
  /**
   * Ainda sem relógio: no servidor e antes de o navegador assumir a página
   * (a hora do servidor não é a da pessoa). Os números valem 0 e `done`,
   * `false`: desenhe um lugar reservado.
   */
  pending: boolean;
}

/**
 * Parte os milissegundos que faltam nas unidades dadas, arredondando o
 * segundo para cima (faltando 0,4 s, o relógio ainda mostra 1). Puro.
 *
 * @example
 * splitRemaining(90_061_000); // { days: 1, hours: 1, minutes: 1, seconds: 1 }
 * splitRemaining(90_061_000, ["hours", "minutes"]); // { days: 0, hours: 25, minutes: 2, seconds: 0 }
 */
export function splitRemaining(
  remaining: number,
  units: readonly CountdownUnit[] = countdownUnits,
): Record<CountdownUnit, number> {
  const parts: Record<CountdownUnit, number> = { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const used = countdownUnits.filter((unit) => units.includes(unit));
  const smallest = used.at(-1);
  if (smallest === undefined) return parts;
  // Arredonda para cima na menor unidade à vista: o zero só aparece no fim.
  let rest = Math.ceil(Math.max(0, remaining) / unitMs[smallest]) * unitMs[smallest];
  for (const unit of used) {
    parts[unit] = Math.floor(rest / unitMs[unit]);
    rest -= parts[unit] * unitMs[unit];
  }
  return parts;
}

function toTime(value: Date | number | string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const time = (toLocalDate(value) ?? new Date(value)).getTime();
  return Number.isNaN(time) ? undefined : time;
}

/**
 * A contagem regressiva até uma data: os dias, as horas, os minutos e os
 * segundos que faltam, atualizados na virada de cada segundo (ou da menor
 * unidade pedida) por um temporizador só, que para com a aba escondida e ao
 * chegar a zero. No servidor e antes de o navegador assumir a página,
 * `pending` é `true` (a hora do servidor não é a da pessoa).
 *
 * Data inválida conta como já passada (`done`), com aviso em dev.
 *
 * @example
 * const { days, hours, minutes, seconds, done } = useCountdown(promotion.endsAt);
 */
export function useCountdown(
  to: Date | number | string,
  options: CountdownOptions = {},
): CountdownState {
  const { units = countdownUnits, now: nowOption, onComplete } = options;
  const target = toTime(to);
  const fixedNow = toTime(nowOption);
  const hydrated = useHydrated();
  // Depois de hidratar (navegação no cliente), o relógio já vale no primeiro desenho.
  const [clock, setClock] = useState<number | undefined>(() => (hydrated ? Date.now() : undefined));
  const unitsKey = countdownUnits.filter((unit) => units.includes(unit)).join(",");
  const step = unitMs[(unitsKey.split(",").at(-1) as CountdownUnit | undefined) ?? "seconds"];
  const completeRef = useRef(onComplete);
  useEffect(() => {
    completeRef.current = onComplete;
  });

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && target === undefined) {
      console.error(
        `useCountdown: \`to\` não é uma data (recebeu ${String(to)}). Passe um Date, um timestamp em ms ou um texto ISO 8601.`,
      );
    }
    // `to` entra só no texto do aviso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  useEffect(() => {
    if (fixedNow !== undefined || target === undefined) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Só a virada vista com a peça na tela chama o `onComplete`.
    let wasRunning = Date.now() < target;
    const tick = () => {
      clearTimeout(timer);
      const now = Date.now();
      setClock(now);
      const left = target - now;
      if (left <= 0) {
        if (wasRunning) completeRef.current?.();
        wasRunning = false;
        return;
      }
      // Com a aba escondida o relógio para; ao voltar, acerta na hora.
      if (document.visibilityState === "hidden") return;
      // Até a próxima virada da menor unidade: o número troca na hora certa.
      timer = setTimeout(tick, left % step || step);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [target, fixedNow, step]);

  const now = fixedNow ?? clock;
  return useMemo(() => {
    if (target === undefined) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        remaining: 0,
        done: true,
        pending: false,
      };
    }
    if (now === undefined) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        remaining: 0,
        done: false,
        pending: true,
      };
    }
    const remaining = Math.max(0, target - now);
    const used = unitsKey.split(",").filter(Boolean) as CountdownUnit[];
    return { ...splitRemaining(remaining, used), remaining, done: remaining === 0, pending: false };
  }, [target, now, unitsKey]);
}
