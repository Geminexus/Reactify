import { afterEach, describe, expect, it, vi } from "vitest";

import { applyRootState, kitInit, resolveRootState, type RootState } from "./kit-init";
import { KIT_INIT_RECORD } from "./root-layers";

const scaleKeys = ["base", "sm", "md", "lg", "xl"].map((bp) => `--kit-scale-${bp}`);
const scales = (state: RootState) => scaleKeys.map((key) => state.vars[key]);

describe("resolveRootState", () => {
  it("sem entrada, não escreve nada (vale o CSS padrão)", () => {
    expect(resolveRootState({})).toEqual({ vars: {}, attrs: {} });
  });

  it("breakpoint de celular desconhecido cai em `md`", () => {
    const state = resolveRootState({
      config: { scale: { mobile: 1.1 } },
      mobileBreakpoint: "huge" as "lg",
    });
    expect(scales(state)).toEqual(["1.1", "1.1", "1", "1", "1"]);
  });

  it("`base` não é breakpoint de celular: cai em `md`", () => {
    const state = resolveRootState({
      config: { scale: { mobile: 1.1 } },
      mobileBreakpoint: "base" as "lg",
    });
    expect(scales(state)).toEqual(["1.1", "1.1", "1", "1", "1"]);
  });

  it("cor que o navegador recusa não vira `--brand`", () => {
    const supports = vi.fn((_property: string, value: string) => value !== "#zzz");
    vi.stubGlobal("CSS", { supports });
    try {
      const state = resolveRootState({ config: { brand: "#zzz", brandAccent: "#0ea5e9" } });
      expect(state.vars).not.toHaveProperty("--brand");
      expect(state.vars["--brand-accent"]).toBe("#0ea5e9");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("escala única vale em todos os breakpoints", () => {
    expect(scales(resolveRootState({ config: { scale: 1.2 } }))).toEqual(Array(5).fill("1.2"));
  });

  it("`mobile` vale até o breakpoint de celular e volta a 1 a partir dele", () => {
    const state = resolveRootState({ config: { scale: { mobile: 1.1 } } });
    expect(scales(state)).toEqual(["1.1", "1.1", "1", "1", "1"]);
  });

  it("o padrão segue o `mobileBreakpoint` quando não é `md`", () => {
    expect(scales(resolveRootState({ mobileBreakpoint: "lg" }))).toEqual([
      "1.0667",
      "1.0667",
      "1.0667",
      "1",
      "1",
    ]);
  });

  it("escala por breakpoint herda o anterior", () => {
    const state = resolveRootState({ config: { scale: { base: 1, lg: 1.2 } } });
    expect(scales(state)).toEqual(["1", "1", "1", "1.2", "1.2"]);
    const invalidOther = resolveRootState({ config: { scale: { mobile: 1.1, lg: "x" } as never } });
    expect(scales(invalidOther)).toEqual(Array(5).fill("1"));
  });

  it("`mobile` misturado a outras chaves é ignorado (regra do kit)", () => {
    const state = resolveRootState({
      config: {
        scale: { mobile: 1.1, lg: 1.2 },
        density: { mobile: "compact", lg: "comfortable" },
      },
    });
    expect(scales(state)).toEqual(["1", "1", "1", "1.2", "1.2"]);
    expect(state.attrs).toMatchObject({
      "data-kit-density": "default",
      "data-kit-density-md": "default",
      "data-kit-density-lg": "comfortable",
    });
  });

  it("escala e densidade de forma ou tipo inválido contam como ausentes", () => {
    const bad = [{}, "x", { foo: 1 }, Number.NaN, { base: "x" }] as never[];
    for (const value of bad) {
      expect(resolveRootState({ config: { scale: value } }).vars).toEqual({});
      expect(resolveRootState({ config: { density: value } }).attrs).toEqual({});
    }
    const mixed = resolveRootState({ config: { scale: { base: 1.2, md: Number.NaN } as never } });
    expect(scales(mixed)).toEqual(Array(5).fill("1.2"));
  });

  it("raio fora da lista (inclusive chave de protótipo) é ignorado", () => {
    const state = resolveRootState({ config: { radius: "constructor" as never } });
    expect(state).toEqual({ vars: {}, attrs: {} });
  });

  it("marca e fontes viram variáveis", () => {
    const state = resolveRootState({
      config: {
        brand: "#e11d48",
        brandAccent: "#0ea5e9",
        neutral: "oklch(0.55 0.1 150)",
        font: { sans: "A", mono: "B", display: "C" },
      },
    });
    expect(state.vars).toMatchObject({
      "--brand": "#e11d48",
      "--brand-accent": "#0ea5e9",
      "--neutral": "oklch(0.55 0.1 150)",
      "--font-sans": "A",
      "--font-mono": "B",
      "--font-display": "C",
    });
  });

  it("raio vira fator e atributo", () => {
    const state = resolveRootState({ config: { radius: "lg" } });
    expect(state.vars["--kit-radius-factor"]).toBe("1.5");
    expect(state.attrs["data-radius"]).toBe("lg");
  });

  it("densidade do app por breakpoint", () => {
    const state = resolveRootState({ config: { density: { base: "compact", md: "default" } } });
    expect(state.attrs).toMatchObject({
      "data-kit-density": "compact",
      "data-kit-density-sm": "compact",
      "data-kit-density-md": "default",
      "data-kit-density-lg": "default",
      "data-kit-density-xl": "default",
    });
  });

  it("densidade `mobile` volta ao padrão no breakpoint de celular", () => {
    const state = resolveRootState({ config: { density: { mobile: "comfortable" } } });
    expect(state.attrs["data-kit-density"]).toBe("comfortable");
    expect(state.attrs["data-kit-density-md"]).toBe("default");
  });

  it("densidade única só escreve a base", () => {
    const state = resolveRootState({ config: { density: "compact" } });
    expect(state.attrs).toEqual({ "data-kit-density": "compact" });
  });

  it("preferências da pessoa", () => {
    expect(resolveRootState({ size: "large" }).attrs["data-size"]).toBe("large");
    expect(resolveRootState({ density: "compact" }).attrs["data-density"]).toBe("compact");
    expect(resolveRootState({ theme: "dark" }).theme).toBe("dark");
  });

  it("é autocontida: serializada com toString dá o mesmo resultado", () => {
    const input = { config: { scale: { mobile: 1.1 }, brand: "#e11d48" } } as const;
    const rebuilt = new Function(
      "return " + resolveRootState.toString(),
    )() as typeof resolveRootState;
    expect(rebuilt(input)).toEqual(resolveRootState(input));
  });
});

describe("applyRootState", () => {
  it("remove o que estava no estado anterior e saiu do novo", () => {
    const html = document.createElement("html");
    const previous = resolveRootState({ config: { brand: "#fff", radius: "lg" }, theme: "dark" });
    applyRootState(previous, undefined, html);
    expect(html.style.getPropertyValue("--brand")).toBe("#fff");
    expect(html.getAttribute("data-radius")).toBe("lg");
    expect(html.classList.contains("dark")).toBe(true);

    applyRootState(resolveRootState({ config: { radius: "sm" } }), previous, html);
    expect(html.style.getPropertyValue("--brand")).toBe("");
    expect(html.getAttribute("data-radius")).toBe("sm");
    expect(html.classList.contains("dark")).toBe(true);
  });

  it("remove atributo que estava no anterior e saiu do novo", () => {
    const html = document.createElement("html");
    const previous = resolveRootState({ size: "large", density: "compact" });
    applyRootState(previous, undefined, html);
    applyRootState(resolveRootState({ size: "large" }), previous, html);
    expect(html.getAttribute("data-size")).toBe("large");
    expect(html.hasAttribute("data-density")).toBe(false);
  });

  it("troca a classe do tema só quando o estado tem tema", () => {
    const html = document.createElement("html");
    html.classList.add("light");
    applyRootState({ vars: {}, attrs: {} }, undefined, html);
    expect([...html.classList]).toEqual(["light"]);
    applyRootState({ theme: "dark", vars: {}, attrs: {} }, undefined, html);
    expect([...html.classList]).toEqual(["dark"]);
  });
});

describe("kitInit", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute("class");
    document.documentElement.removeAttribute("style");
    for (const name of ["data-size", "data-density"])
      document.documentElement.removeAttribute(name);
    delete (document.documentElement as unknown as Record<symbol, unknown>)[KIT_INIT_RECORD];
  });

  const html = () => document.documentElement;

  it("storage que lança não quebra e aplica o padrão", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("bloqueado");
      },
    });
    expect(() => kitInit({ defaultTheme: "dark" }, resolveRootState, applyRootState)).not.toThrow();
    expect(html().classList.contains("dark")).toBe(true);
  });

  it("ignora valor gravado inválido", () => {
    localStorage.setItem("kit-size", "huge");
    kitInit({}, resolveRootState, applyRootState);
    expect(html().hasAttribute("data-size")).toBe(false);
  });

  it("usa defaultSize e defaultDensity com storage vazio ou valor inválido", () => {
    const options = { defaultSize: "small", defaultDensity: "comfortable" } as const;
    kitInit(options, resolveRootState, applyRootState);
    expect(html().getAttribute("data-size")).toBe("small");
    expect(html().getAttribute("data-density")).toBe("comfortable");
    html().removeAttribute("data-size");
    html().removeAttribute("data-density");
    localStorage.setItem("kit-size", "huge");
    localStorage.setItem("kit-density", "huge");
    kitInit(options, resolveRootState, applyRootState);
    expect(html().getAttribute("data-size")).toBe("small");
    expect(html().getAttribute("data-density")).toBe("comfortable");
  });

  it("ignora defaults inválidos", () => {
    kitInit(
      { defaultTheme: "blue" as never, defaultSize: "huge" as never, defaultDensity: "x" as never },
      resolveRootState,
      applyRootState,
    );
    expect(html().classList.contains("blue")).toBe(false);
    expect(html().classList.contains("light")).toBe(true);
    expect(html().hasAttribute("data-size")).toBe(false);
    expect(html().hasAttribute("data-density")).toBe(false);
  });

  it("aplica tema, tamanho e densidade gravados", () => {
    localStorage.setItem("kit-theme", "dark");
    localStorage.setItem("kit-size", "large");
    localStorage.setItem("kit-density", "compact");
    kitInit({}, resolveRootState, applyRootState);
    expect(html().classList.contains("dark")).toBe(true);
    expect(html().getAttribute("data-size")).toBe("large");
    expect(html().getAttribute("data-density")).toBe("compact");
  });

  it("`system` resolve por matchMedia", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      media: query,
      matches: query === "(prefers-color-scheme: dark)",
    }));
    kitInit({}, resolveRootState, applyRootState);
    expect(html().classList.contains("dark")).toBe(true);
  });

  it("`storageKey: null` não lê; `themeStorageKey` vence o prefixo", () => {
    localStorage.setItem("kit-size", "large");
    localStorage.setItem("meu-tema", "dark");
    kitInit(
      { storageKey: null, themeStorageKey: "meu-tema", defaultTheme: "light" },
      resolveRootState,
      applyRootState,
    );
    expect(html().hasAttribute("data-size")).toBe(false);
    expect(html().classList.contains("dark")).toBe(true);
  });

  it("aplica a config visual", () => {
    kitInit(
      { config: { brand: "#e11d48" }, defaultTheme: "light" },
      resolveRootState,
      applyRootState,
    );
    expect(html().style.getPropertyValue("--brand")).toBe("#e11d48");
  });

  it("registra no `<html>` o que escreveu, sem o tema", () => {
    localStorage.setItem("kit-size", "large");
    kitInit(
      { config: { brand: "#e11d48" }, defaultTheme: "dark" },
      resolveRootState,
      applyRootState,
    );
    expect((html() as unknown as Record<symbol, unknown>)[KIT_INIT_RECORD]).toEqual({
      vars: { "--brand": "#e11d48" },
      attrs: { "data-size": "large" },
    });
  });
});

describe("autocontenção das três funções", () => {
  afterEach(() => {
    localStorage.clear();
    const html = document.documentElement;
    html.removeAttribute("class");
    html.removeAttribute("style");
    html.removeAttribute("data-size");
    delete (html as unknown as Record<symbol, unknown>)[KIT_INIT_RECORD];
  });

  const rebuild = <T>(fn: T): T => new Function("return " + String(fn))() as T;

  it("applyRootState serializada funciona", () => {
    const html = document.createElement("html");
    const state = resolveRootState({ config: { brand: "#fff" }, theme: "dark" });
    rebuild(applyRootState)(state, undefined, html);
    expect(html.style.getPropertyValue("--brand")).toBe("#fff");
    expect(html.classList.contains("dark")).toBe(true);
  });

  it("kitInit serializada funciona com as outras duas serializadas", () => {
    localStorage.setItem("kit-size", "large");
    rebuild(kitInit)(
      { defaultTheme: "dark", config: { brand: "#e11d48" } },
      rebuild(resolveRootState),
      rebuild(applyRootState),
    );
    const html = document.documentElement;
    expect(html.getAttribute("data-size")).toBe("large");
    expect(KIT_INIT_RECORD in html).toBe(true);
    expect(html.style.getPropertyValue("--brand")).toBe("#e11d48");
    expect(html.classList.contains("dark")).toBe(true);
  });
});
