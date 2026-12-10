import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useCopy } from "./use-copy";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("useCopy", () => {
  it("copia, marca copied pelo timeout e volta", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const { result } = renderHook(() => useCopy({ timeout: 500 }));

    let ok = false;
    await act(async () => {
      ok = await result.current.copy("PED-1");
    });
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("PED-1");
    expect(result.current.copied).toBe(true);

    act(() => vi.advanceTimersByTime(500));
    expect(result.current.copied).toBe(false);
  });

  it("na recusa devolve false, chama onError e não marca copied", async () => {
    const error = new Error("negado");
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.reject(error) } });
    const onError = vi.fn();
    const { result } = renderHook(() => useCopy({ onError }));

    let ok = true;
    await act(async () => {
      ok = await result.current.copy("x");
    });
    expect(ok).toBe(false);
    expect(onError).toHaveBeenCalledWith(error);
    expect(result.current.copied).toBe(false);
  });

  it("anuncia o texto de `announce`, e `false` não anuncia", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.resolve() } });
    const loud = renderHook(() => useCopy({ announce: "Rastreio copiado" }));
    await act(async () => {
      await loud.result.current.copy("x");
    });
    const region = () => document.querySelector("[data-kit-announcer=polite]")?.textContent;
    expect(region()).toBe("Rastreio copiado");

    const quiet = renderHook(() => useCopy({ announce: false }));
    await act(async () => {
      await quiet.result.current.copy("y");
    });
    expect(region()).toBe("Rastreio copiado");
  });

  it("segunda cópia com copied já true reinicia o prazo", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { clipboard: { writeText: () => Promise.resolve() } });
    const { result } = renderHook(() => useCopy({ timeout: 1000 }));
    await act(async () => {
      await result.current.copy("a");
    });
    act(() => vi.advanceTimersByTime(600));
    await act(async () => {
      await result.current.copy("a");
    });
    act(() => vi.advanceTimersByTime(600));
    expect(result.current.copied).toBe(true);
    act(() => vi.advanceTimersByTime(400));
    expect(result.current.copied).toBe(false);
  });
});
