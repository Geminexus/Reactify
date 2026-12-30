import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { splitRemaining, useCountdown } from "./use-countdown";

const START = new Date("2026-03-09T12:00:00Z").getTime();

describe("splitRemaining", () => {
  it("parte o que falta em dias, horas, minutos e segundos", () => {
    expect(splitRemaining(90_061_000)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 });
  });

  it("a maior unidade pedida absorve o resto, e a menor arredonda para cima", () => {
    expect(splitRemaining(90_061_000, ["hours", "minutes"])).toEqual({
      days: 0,
      hours: 25,
      minutes: 2,
      seconds: 0,
    });
  });

  it("faltando menos de um segundo ainda mostra 1; passado, zera", () => {
    expect(splitRemaining(400).seconds).toBe(1);
    expect(splitRemaining(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(START);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("anda na virada de cada segundo e chama o onComplete uma vez no zero", () => {
    const onComplete = vi.fn();
    // Meio segundo fora da virada: o primeiro passo é curto, os outros de 1 s.
    const { result } = renderHook(() => useCountdown(START + 2500, { onComplete }));
    expect(result.current).toMatchObject({ seconds: 3, done: false, pending: false });
    act(() => void vi.advanceTimersByTime(500));
    expect(result.current.seconds).toBe(2);
    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current.seconds).toBe(1);
    expect(onComplete).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current).toMatchObject({ seconds: 0, remaining: 0, done: true });
    act(() => void vi.advanceTimersByTime(5000));
    expect(onComplete).toHaveBeenCalledTimes(1);
    // No zero, o temporizador para.
    expect(vi.getTimerCount()).toBe(0);
  });

  it("data já passada na montagem: `done`, sem chamar o onComplete", () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useCountdown(START - 1000, { onComplete }));
    expect(result.current.done).toBe(true);
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("com `now` fixo não usa o relógio", () => {
    const { result } = renderHook(() =>
      useCountdown(START + 90_061_000, { now: START, units: ["days", "hours"] }),
    );
    expect(result.current).toMatchObject({ days: 1, hours: 2, pending: false });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("data inválida conta como passada e avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => useCountdown("amanhã"));
    expect(result.current.done).toBe(true);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("useCountdown"));
    error.mockRestore();
  });
});
