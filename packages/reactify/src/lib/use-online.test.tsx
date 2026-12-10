import { renderToString } from "react-dom/server";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useOnline } from "./use-online";

function setOnLine(value: boolean) {
  vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(value);
}

describe("useOnline", () => {
  afterEach(() => vi.restoreAllMocks());

  it("começa com o valor de navigator.onLine", () => {
    setOnLine(false);
    const { result } = renderHook(() => useOnline());
    expect(result.current).toBe(false);
  });

  it("acompanha os eventos offline e online", () => {
    setOnLine(true);
    const { result } = renderHook(() => useOnline());
    expect(result.current).toBe(true);

    act(() => {
      setOnLine(false);
      window.dispatchEvent(new Event("offline"));
    });
    expect(result.current).toBe(false);

    act(() => {
      setOnLine(true);
      window.dispatchEvent(new Event("online"));
    });
    expect(result.current).toBe(true);
  });

  it("usa um ouvinte por evento para todos os usos", () => {
    setOnLine(true);
    const add = vi.spyOn(window, "addEventListener");
    const a = renderHook(() => useOnline());
    const b = renderHook(() => useOnline());
    const events = add.mock.calls
      .map(([name]) => name)
      .filter((n) => n === "online" || n === "offline");
    expect(events.sort()).toEqual(["offline", "online"]);
    a.unmount();
    b.unmount();
  });

  it("no servidor (SSR) vale true, mesmo sem rede no cliente", () => {
    setOnLine(false);
    function Probe() {
      return <span>{String(useOnline())}</span>;
    }
    expect(renderToString(<Probe />)).toContain("true");
  });
});
