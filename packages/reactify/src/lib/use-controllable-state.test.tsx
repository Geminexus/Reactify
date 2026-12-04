import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useControllableState } from "./use-controllable-state";

describe("useControllableState", () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it("não controlado guarda o defaultValue e muda com setValue", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState({ defaultValue: "a", onChange, name: "Teste.nao-controlado" }),
    );
    expect(result.current[0]).toBe("a");
    act(() => result.current[1]("b"));
    expect(result.current[0]).toBe("b");
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("controlado devolve o value e só avisa pelo onChange", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState({ value: "a", defaultValue: "x", onChange, name: "Teste.controlado" }),
    );
    expect(result.current[0]).toBe("a");
    act(() => result.current[1]("b"));
    expect(result.current[0]).toBe("a");
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("controlado para não controlado avisa uma vez e mantém o último valor", () => {
    const { result, rerender } = renderHook(
      (props: { value?: string }) =>
        useControllableState({ value: props.value, defaultValue: "x", name: "Teste.alterna" }),
      { initialProps: { value: "a" } as { value?: string } },
    );
    rerender({ value: undefined });
    rerender({ value: undefined });
    expect(result.current[0]).toBe("a");
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(String(errorSpy.mock.calls[0]?.[0])).toContain("Teste.alterna");
  });

  it("não controlado para controlado avisa uma vez", () => {
    const { result, rerender } = renderHook(
      (props: { value?: string }) =>
        useControllableState({ value: props.value, defaultValue: "x", name: "Teste.inverso" }),
      { initialProps: {} as { value?: string } },
    );
    rerender({ value: "c" });
    expect(result.current[0]).toBe("c");
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(String(errorSpy.mock.calls[0]?.[0])).toContain("Teste.inverso");
  });

  it("defaultValue trocado depois de montar não muda o estado", () => {
    const { result, rerender } = renderHook(
      (props: { defaultValue: string }) =>
        useControllableState({ defaultValue: props.defaultValue, name: "Teste.padrao" }),
      { initialProps: { defaultValue: "a" } },
    );
    rerender({ defaultValue: "z" });
    expect(result.current[0]).toBe("a");
  });
});
