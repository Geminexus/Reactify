import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KitDefaults } from "./kit-defaults";
import { useDebouncedCallback, useDebouncedValue } from "./use-debounced";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useDebouncedValue", () => {
  it("devolve o valor na hora e muda só depois do delay sem mudar", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 200), {
      initialProps: { value: "a" },
    });
    expect(result.current).toBe("a");
    rerender({ value: "b" });
    act(() => vi.advanceTimersByTime(199));
    expect(result.current).toBe("a");
    rerender({ value: "c" });
    act(() => vi.advanceTimersByTime(199));
    expect(result.current).toBe("a");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("c");
  });

  it("sem delay vale o Timing.debounce do KitDefaults", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <KitDefaults value={{ Timing: { debounce: 500 } }}>{children}</KitDefaults>
    );
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value), {
      initialProps: { value: 1 },
      wrapper,
    });
    rerender({ value: 2 });
    act(() => vi.advanceTimersByTime(499));
    expect(result.current).toBe(1);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(2);
  });

  it("sem delay nem padrão vale 300 ms", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value), {
      initialProps: { value: 1 },
    });
    rerender({ value: 2 });
    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe(1);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(2);
  });
});

describe("useDebouncedCallback", () => {
  it("roda só a última chamada, com a versão mais recente do callback", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(({ cb }) => useDebouncedCallback(cb, 100), {
      initialProps: { cb: first },
    });
    const stable = result.current;
    act(() => result.current("a"));
    act(() => vi.advanceTimersByTime(60));
    rerender({ cb: second });
    act(() => result.current("b"));
    act(() => vi.advanceTimersByTime(99));
    expect(second).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledWith("b");
    expect(result.current).toBe(stable);
  });

  it("cancel desarma sem rodar", () => {
    const cb = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(cb, 100));
    act(() => result.current("a"));
    act(() => result.current.cancel());
    act(() => vi.advanceTimersByTime(500));
    expect(cb).not.toHaveBeenCalled();
  });

  it("flush roda já a pendente uma vez só, e sem pendente não faz nada", () => {
    const cb = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(cb, 100));
    act(() => result.current.flush());
    expect(cb).not.toHaveBeenCalled();
    act(() => result.current("a", 1));
    act(() => result.current.flush());
    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb).toHaveBeenCalledWith("a", 1);
    act(() => vi.advanceTimersByTime(500));
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("desmontar desarma a espera", () => {
    const cb = vi.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(cb, 100));
    act(() => result.current("a"));
    unmount();
    act(() => vi.advanceTimersByTime(500));
    expect(cb).not.toHaveBeenCalled();
  });

  it("sem delay vale o Timing.debounce do KitDefaults: não roda em 499, roda em 500", () => {
    const cb = vi.fn();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <KitDefaults value={{ Timing: { debounce: 500 } }}>{children}</KitDefaults>
    );
    const { result } = renderHook(() => useDebouncedCallback(cb), { wrapper });
    act(() => result.current("a"));
    act(() => vi.advanceTimersByTime(499));
    expect(cb).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(cb).toHaveBeenCalledWith("a");
  });

  it("chamada depois de desmontar é ignorada", () => {
    const cb = vi.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(cb, 100));
    unmount();
    act(() => result.current("a"));
    act(() => vi.advanceTimersByTime(500));
    expect(cb).not.toHaveBeenCalled();
  });

  it("mudar o delay vale para as próximas chamadas; a pendente mantém o antigo", () => {
    const cb = vi.fn();
    const { result, rerender } = renderHook(({ delay }) => useDebouncedCallback(cb, delay), {
      initialProps: { delay: 100 },
    });
    act(() => result.current("old"));
    rerender({ delay: 300 });
    act(() => vi.advanceTimersByTime(100));
    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb).toHaveBeenLastCalledWith("old");
    act(() => result.current("new"));
    act(() => vi.advanceTimersByTime(299));
    expect(cb).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(1));
    expect(cb).toHaveBeenLastCalledWith("new");
  });

  it("o valor função é guardado como valor, não como atualizador", () => {
    const fn = () => "x";
    const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 100), {
      initialProps: { v: (() => "y") as () => string },
    });
    rerender({ v: fn });
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe(fn);
  });
});
