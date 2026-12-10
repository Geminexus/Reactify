import { afterEach, describe, expect, it, vi } from "vitest";

import { createKit, validateKitConfig, type KitConfig } from "./kit-config";

function spyError() {
  return vi.spyOn(console, "error").mockImplementation(() => {});
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// O jsdom não traz `CSS.supports`: simula só o que os testes de cor precisam.
const fakeCss = {
  supports: (_property: string, value: string) => /^(#[0-9a-f]{3,8}|red)$/i.test(value),
};

describe("createKit", () => {
  it("devolve a config igual quando tudo é válido", () => {
    vi.stubGlobal("CSS", fakeCss);
    const spy = spyError();
    const config: KitConfig = {
      brand: "#16a34a",
      radius: "lg",
      font: { sans: "Inter, sans-serif" },
      scale: { base: 1, md: 1.2 },
      density: { mobile: "compact" },
      preferences: { storageKey: null, defaults: { size: "large", theme: "dark" } },
    };
    expect(createKit(config)).toEqual(config);
    expect(spy).not.toHaveBeenCalled();
  });

  it("cor inválida avisa citando a chave e remove a chave", () => {
    vi.stubGlobal("CSS", fakeCss);
    const spy = spyError();
    const result = createKit({ brand: "azulzinho", radius: "md" });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toMatch(/`brand`.*cor CSS/);
    expect(result).toEqual({ radius: "md" });
  });

  it("escala fora de 0,5 a 2 avisa e remove", () => {
    const spy = spyError();
    expect(createKit({ scale: 3 })).toEqual({});
    expect(createKit({ scale: { md: 0.2 } })).toEqual({});
    expect(spy).toHaveBeenCalledTimes(2);
    for (const call of spy.mock.calls) expect(call[0]).toContain("entre 0,5 e 2");
  });

  it("chave de breakpoint desconhecida lista as aceitas", () => {
    const spy = spyError();
    const result = createKit({ scale: { tablet: 1 } } as unknown as KitConfig);
    expect(spy.mock.calls[0]?.[0]).toContain("base, sm, md, lg, xl, mobile");
    expect(result).toEqual({});
  });

  it("raio inválido lista as opções", () => {
    const spy = spyError();
    const result = createKit({ radius: "xl" } as unknown as KitConfig);
    expect(spy.mock.calls[0]?.[0]).toContain("none, sm, md, lg, full");
    expect(result).toEqual({});
  });

  it("densidade inválida avisa e remove", () => {
    const spy = spyError();
    const result = createKit({ density: "tiny" } as unknown as KitConfig);
    expect(spy.mock.calls[0]?.[0]).toContain("default, comfortable, compact");
    expect(result).toEqual({});
  });

  it("fonte que não é texto avisa e remove só a entrada", () => {
    const spy = spyError();
    const result = createKit({ font: { sans: "Inter", mono: 12 } } as unknown as KitConfig);
    expect(spy.mock.calls[0]?.[0]).toContain("font.mono");
    expect(result).toEqual({ font: { sans: "Inter" } });
  });

  it("padrões de preferência inválidos avisam e saem", () => {
    const spy = spyError();
    const result = createKit({
      preferences: { defaults: { size: "huge", density: "tiny", theme: "blue" } },
    } as unknown as KitConfig);
    expect(spy).toHaveBeenCalledTimes(3);
    expect(result).toEqual({ preferences: { defaults: {} } });
  });

  it("sem CSS.supports, não rejeita a cor", () => {
    const spy = spyError();
    vi.stubGlobal("CSS", undefined);
    expect(createKit({ brandAccent: "qualquer" })).toEqual({ brandAccent: "qualquer" });
    expect(spy).not.toHaveBeenCalled();
  });

  // Só tipo: quem confere é o tsc (`@ts-expect-error` falha se o tipo aceitar).
  it("tipos fechados", () => {
    spyError();
    // @ts-expect-error raio fora das opções
    createKit({ radius: "xl" });
    // @ts-expect-error tamanho fora das opções
    createKit({ preferences: { defaults: { size: "huge" } } });
  });

  it("entrada inválida sai e as válidas ficam", () => {
    const spy = spyError();
    expect(createKit({ scale: { base: 1.1, md: 3 } })).toEqual({ scale: { base: 1.1 } });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("`mobile` misturado a outros breakpoints avisa e sai", () => {
    const spy = spyError();
    expect(createKit({ scale: { md: 1.2, mobile: 0.9 } })).toEqual({ scale: { md: 1.2 } });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toContain("só vale sozinho");
  });

  it("`display` que não é objeto avisa e sai", () => {
    const spy = spyError();
    const result = createKit({ display: 5 as never });
    expect(result.display).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("valida o `display.mobileBreakpoint`", () => {
    const spy = spyError();
    const result = createKit({ display: { mobileBreakpoint: "huge" as "md" } });
    expect(result.display?.mobileBreakpoint).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(createKit({ display: { mobileBreakpoint: "lg" } }).display).toEqual({
      mobileBreakpoint: "lg",
    });
  });

  it("valida `preferences.value` e o tipo do `storageKey`", () => {
    const spy = spyError();
    const result = createKit({
      preferences: { storageKey: 5, value: { size: "huge", theme: "dark" } },
    } as unknown as KitConfig);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ preferences: { value: { theme: "dark" } } });
  });

  it("valor sem protótipo na mensagem não lança", () => {
    vi.stubGlobal("CSS", fakeCss);
    const spy = spyError();
    const bare = Object.create(null) as unknown;
    expect(() => createKit({ brand: bare } as unknown as KitConfig)).not.toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe("guarda de matiz da marca", () => {
  it("marca perto do erro avisa uma vez com a distância calculada", () => {
    const spy = spyError();
    const config = createKit({ brand: "#e11d48" });
    expect(config).toEqual({ brand: "#e11d48" });
    const hue = spy.mock.calls.filter(([m]) => /matiz/.test(String(m)));
    expect(hue).toHaveLength(1);
    expect(hue[0]?.[0]).toMatch(/createKit: a marca \(#e11d48\) tem o matiz a 22\.4° do erro/);
    expect(hue[0]?.[0]).toMatch(/--destructive/);
  });

  it("marca perto do andamento não avisa (o CSS o afasta sozinho)", () => {
    const spy = spyError();
    createKit({ brand: "#2563eb" });
    expect(spy).not.toHaveBeenCalled();
  });

  it("avisa uma vez por marca, mesmo vindo de rótulos diferentes", () => {
    const spy = spyError();
    createKit({ brand: "rgb(225, 29, 72)" });
    validateKitConfig({ brand: "rgb(225, 29, 72)" }, "KitProvider");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("marca longe dos dois, cinza ou em notação não lida não avisa nem lança", () => {
    vi.stubGlobal("CSS", fakeCss);
    const spy = spyError();
    createKit({ brand: "#16a34a" });
    createKit({ brand: "#808080" });
    createKit({ brand: "red" });
    expect(spy).not.toHaveBeenCalled();
  });
});
