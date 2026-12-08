import { useLayoutEffect } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createKit } from "./kit-config";
import { KitProvider, useKit, type KitContextValue } from "./kit-provider";
import { useKitConfig, useVisualConfig, type KitConfigValue } from "./kit-config-state";
import { useFormat } from "./use-format";

function Probe({ onRead }: { onRead: (kit: KitContextValue, config: KitConfigValue) => void }) {
  onRead(useKit(), useKitConfig());
  return null;
}

function setup(props: Parameters<typeof KitProvider>[0] extends infer P ? Partial<P> : never) {
  const reads: Array<{ kit: KitContextValue; config: KitConfigValue }> = [];
  const ui = (extra: object = {}) => (
    <KitProvider {...props} {...extra}>
      <Probe onRead={(kit, config) => reads.push({ kit, config })} />
    </KitProvider>
  );
  const view = render(ui());
  const last = () => reads[reads.length - 1]!;
  return { ...view, last, rerenderWith: (extra: object) => view.rerender(ui(extra)) };
}

afterEach(() => vi.restoreAllMocks());

describe("KitProvider com kit", () => {
  it("a chave do kit vale quando não há prop solta", () => {
    function Money() {
      return <span>{useFormat().formatNumber("currency", 10)}</span>;
    }
    render(
      <KitProvider kit={createKit({ locale: "en-US", currency: "USD" })}>
        <Money />
      </KitProvider>,
    );
    expect(screen.getByText("$10.00")).toBeInTheDocument();
  });

  it("a prop solta vence a chave do kit", () => {
    const { last } = setup({ kit: createKit({ locale: "en-US" }), locale: "pt-BR" });
    expect(last().kit.locale).toBe("pt-BR");
  });

  it("updateConfig troca a chave e avisa o onConfigChange com a config resultante", () => {
    const onConfigChange = vi.fn();
    const { last } = setup({ kit: { locale: "en-US" }, onConfigChange });
    act(() => last().config.updateConfig({ currency: "USD" }));
    expect(last().kit.currency).toBe("USD");
    expect(last().config.config).toMatchObject({ locale: "en-US", currency: "USD" });
    expect(onConfigChange).toHaveBeenCalledTimes(1);
    expect(onConfigChange).toHaveBeenCalledWith({ locale: "en-US", currency: "USD" }, ["currency"]);
  });

  it("a troca vence a prop solta", () => {
    const { last } = setup({ locale: "pt-BR" });
    act(() => last().config.updateConfig({ locale: "en-US" }));
    expect(last().kit.locale).toBe("en-US");
  });

  it("chave undefined no patch remove a troca", () => {
    const { last } = setup({ locale: "pt-BR" });
    act(() => last().config.updateConfig({ locale: "en-US" }));
    act(() => last().config.updateConfig({ locale: undefined }));
    expect(last().kit.locale).toBe("pt-BR");
  });

  it("a prop que muda depois da troca descarta a troca daquela chave", () => {
    const { last, rerenderWith } = setup({ locale: "pt-BR" });
    act(() => last().config.updateConfig({ locale: "en-US", currency: "USD" }));
    rerenderWith({ locale: "es-ES" });
    expect(last().kit.locale).toBe("es-ES");
    expect(last().kit.currency).toBe("USD");
  });

  it("a chave do kit que muda descarta a troca", () => {
    const { last, rerenderWith } = setup({ kit: { locale: "pt-BR" } });
    act(() => last().config.updateConfig({ locale: "en-US" }));
    rerenderWith({ kit: { locale: "es-ES" } });
    expect(last().kit.locale).toBe("es-ES");
  });

  it("kit inline e igual não descarta a troca", () => {
    const { last, rerenderWith } = setup({ kit: { locale: "pt-BR", messages: { retry: "x" } } });
    act(() => last().config.updateConfig({ locale: "en-US" }));
    rerenderWith({ kit: { locale: "pt-BR", messages: { retry: "x" } } });
    expect(last().kit.locale).toBe("en-US");
  });

  it("resetConfig volta ao valor da prop e avisa as chaves trocadas", () => {
    const onConfigChange = vi.fn();
    const { last } = setup({ locale: "pt-BR", onConfigChange });
    act(() => last().config.updateConfig({ locale: "en-US" }));
    onConfigChange.mockClear();
    act(() => last().config.resetConfig());
    expect(last().kit.locale).toBe("pt-BR");
    expect(onConfigChange).toHaveBeenCalledWith({ locale: "pt-BR" }, ["locale"]);
  });

  it("a mudança de prop não chama o onConfigChange", () => {
    const onConfigChange = vi.fn();
    const { rerenderWith } = setup({ locale: "pt-BR", onConfigChange });
    rerenderWith({ locale: "en-US" });
    expect(onConfigChange).not.toHaveBeenCalled();
  });

  it("duas trocas no mesmo tick se somam", () => {
    const { last } = setup({});
    act(() => {
      last().config.updateConfig({ locale: "en-US" });
      last().config.updateConfig({ currency: "USD" });
    });
    expect(last().kit).toMatchObject({ locale: "en-US", currency: "USD" });
  });

  it("chave visual trocada não cria um novo objeto em useKit()", () => {
    const { last } = setup({});
    const before = last().kit;
    act(() => last().config.updateConfig({ brand: "#000000" }));
    expect(last().kit).toBe(before);
    expect(last().config.config.brand).toBe("#000000");
  });

  it("a prop preferences vence kit.preferences", () => {
    const { last } = setup({
      kit: { preferences: { storageKey: null, defaults: { size: "large" } } },
      preferences: { storageKey: null, defaults: { size: "small" } },
    });
    expect(last().config.config.preferences?.defaults?.size).toBe("small");
  });

  it("provider aninhado com chave visual avisa uma vez e ignora a chave", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let nested: KitConfigValue | undefined;
    function Grab() {
      nested = useKitConfig();
      return null;
    }
    const tree = (
      <KitProvider>
        <KitProvider kit={{ brand: "#000000", locale: "en-US" }}>
          <Grab />
        </KitProvider>
      </KitProvider>
    );
    const view = render(tree);
    view.rerender(tree);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]![0]).toContain("`brand`");
    expect(nested!.config.brand).toBeUndefined();
    expect(nested!.config.locale).toBe("en-US");
  });

  it("o provider aninhado não esconde a config visual da raiz", () => {
    let visual: unknown;
    function Grab() {
      visual = useVisualConfig();
      return null;
    }
    render(
      <KitProvider kit={{ brand: "#112233" }}>
        <KitProvider locale="en-US">
          <Grab />
        </KitProvider>
      </KitProvider>,
    );
    expect(visual).toEqual({ brand: "#112233" });
  });

  it("updateConfig com chave visual no aninhado avisa e ignora", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let nested: KitConfigValue | undefined;
    function Grab() {
      nested = useKitConfig();
      return null;
    }
    const onChange = vi.fn();
    render(
      <KitProvider>
        <KitProvider onConfigChange={onChange}>
          <Grab />
        </KitProvider>
      </KitProvider>,
    );
    act(() => nested!.updateConfig({ radius: "lg" }));
    expect(nested!.config.radius).toBeUndefined();
    expect(error.mock.calls.some((call) => String(call[0]).startsWith("updateConfig:"))).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("preferences num provider aninhado avisa e não aparece na config", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let nested: KitConfigValue | undefined;
    function Grab() {
      nested = useKitConfig();
      return null;
    }
    render(
      <KitProvider>
        <KitProvider preferences={{ storageKey: null }}>
          <Grab />
        </KitProvider>
      </KitProvider>,
    );
    expect(nested!.config.preferences).toBeUndefined();
    expect(error.mock.calls.some((call) => String(call[0]).includes("`preferences`"))).toBe(true);
  });

  it("resetConfig sem trocas não chama o onConfigChange", () => {
    const onConfigChange = vi.fn();
    const { last } = setup({ locale: "pt-BR", onConfigChange });
    act(() => last().config.resetConfig());
    expect(onConfigChange).not.toHaveBeenCalled();
  });

  it("updateConfig de um filho no mesmo commit do descarte não ressuscita a troca", () => {
    function Child({ locale }: { locale: string }) {
      const { updateConfig } = useKitConfig();
      useLayoutEffect(() => {
        if (locale === "es-ES") updateConfig({ currency: "EUR" });
      }, [locale, updateConfig]);
      return null;
    }
    const reads: KitContextValue[] = [];
    function Read() {
      reads.push(useKit());
      return null;
    }
    let api: KitConfigValue | undefined;
    function Grab() {
      api = useKitConfig();
      return null;
    }
    const ui = (locale: string) => (
      <KitProvider locale={locale}>
        <Child locale={locale} />
        <Read />
        <Grab />
      </KitProvider>
    );
    const view = render(ui("pt-BR"));
    act(() => api!.updateConfig({ locale: "en-US" }));
    view.rerender(ui("es-ES"));
    expect(reads[reads.length - 1]).toMatchObject({ locale: "es-ES", currency: "EUR" });
  });

  it("useKitConfig fora do provider avisa e não faz nada", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let value: KitConfigValue | undefined;
    function Grab() {
      value = useKitConfig();
      return null;
    }
    render(<Grab />);
    value!.updateConfig({ locale: "en-US" });
    expect(value!.config).toEqual({});
    expect(error).toHaveBeenCalled();
  });
});
