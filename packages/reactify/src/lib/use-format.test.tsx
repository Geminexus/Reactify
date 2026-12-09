import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { KitProvider } from "./kit-provider";
import { useFormat } from "./use-format";

const nbsp = "\u00a0";

function withKit(props: { locale?: string; currency?: string }) {
  return ({ children }: { children: ReactNode }) => (
    <KitProvider themeStorageKey={null} {...props}>
      {children}
    </KitProvider>
  );
}

describe("useFormat", () => {
  it("sem provider, formata em pt-BR e em real", () => {
    const { result } = renderHook(() => useFormat());
    expect(result.current.formatNumber("currency", 1234.5)).toBe(`R$${nbsp}1.234,50`);
    expect(result.current.formatDate("2026-03-09", "date")).toBe("09/03/2026");
    expect(result.current.formatCount(48210)).toBe("48.210");
  });

  it("segue o locale e a moeda do KitProvider", () => {
    const { result } = renderHook(() => useFormat(), {
      wrapper: withKit({ locale: "en-US", currency: "USD" }),
    });
    expect(result.current.formatNumber("currency", 1234.5)).toBe("$1,234.50");
    expect(result.current.formatNumber("compact", 48_210)).toBe("48.2K");
    expect(result.current.formatDate("2026-03-09", "date")).toBe("3/9/26");
    expect(result.current.formatCount(48210)).toBe("48,210");
    expect(result.current.formatBytes(1_258_291)).toBe("1.2 MB");
  });

  it("a moeda do provider vale com o locale padrão", () => {
    const { result } = renderHook(() => useFormat(), { wrapper: withKit({ currency: "EUR" }) });
    expect(result.current.formatNumber("currency", 10)).toBe(`€${nbsp}10,00`);
  });

  it("ordena texto pelo locale do provider", () => {
    const names = ["Zoe", "Åsa"];
    // Uma raiz por vez: duas `KitProvider` raiz juntas avisam.
    const en = renderHook(() => useFormat(), { wrapper: withKit({ locale: "en-US" }) });
    expect([...names].sort(en.result.current.compareText)).toEqual(["Åsa", "Zoe"]);
    en.unmount();
    const sv = renderHook(() => useFormat(), { wrapper: withKit({ locale: "sv-SE" }) });
    expect([...names].sort(sv.result.current.compareText)).toEqual(["Zoe", "Åsa"]);
  });

  it("moeda inválida no provider falha", () => {
    const { result } = renderHook(() => useFormat(), { wrapper: withKit({ currency: "REAL" }) });
    expect(() => result.current.formatNumber("currency", 1)).toThrow(RangeError);
  });
});
