import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createKit } from "./kit-config";
import { KitProvider, type KitProviderProps } from "./kit-provider";
import { KitScript, kitScript, type KitScriptOptions } from "./theme";

// O script roda como o do `<head>`: avaliado solto, sobre o documento real.
const run = (script: string) => new Function(script)();

// Retrato completo do `<html>`: classe, atributos e estilo inline.
function snapshotRoot() {
  const root = document.documentElement;
  const attrs: Record<string, string> = {};
  for (const name of root.getAttributeNames().sort()) {
    attrs[name] = root.getAttribute(name) as string;
  }
  return { classes: [...root.classList].sort(), attrs };
}

function clearRoot() {
  const root = document.documentElement;
  for (const name of root.getAttributeNames()) root.removeAttribute(name);
}

afterEach(() => {
  clearRoot();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("kitScript", () => {
  const cases: Array<{
    name: string;
    storage: Record<string, string>;
    script: KitScriptOptions;
    provider: Partial<KitProviderProps>;
  }> = [
    { name: "sem nada", storage: {}, script: {}, provider: {} },
    {
      name: "marca, escala mobile e tamanho gravado",
      storage: { "kit-size": "large" },
      script: { config: createKit({ brand: "#7c3aed", scale: { mobile: 1.1 } }) },
      provider: { kit: createKit({ brand: "#7c3aed", scale: { mobile: 1.1 } }) },
    },
    {
      name: "mobileBreakpoint lg e tema escuro gravado",
      storage: { "kit-theme": "dark" },
      script: { mobileBreakpoint: "lg" },
      provider: { display: { mobileBreakpoint: "lg" } },
    },
    {
      name: "config do kit passada inteira (chave, padrões e breakpoint vêm dela)",
      storage: { "app-theme": "dark", "app-density": "compact" },
      script: {
        config: createKit({
          brand: "#7c3aed",
          preferences: { storageKey: "app", defaults: { size: "large" } },
          display: { mobileBreakpoint: "lg" },
        }),
      },
      provider: {
        kit: createKit({
          brand: "#7c3aed",
          preferences: { storageKey: "app", defaults: { size: "large" } },
          display: { mobileBreakpoint: "lg" },
        }),
      },
    },
    {
      name: "densidade global dos padrões vira a densidade visual",
      storage: {},
      script: { config: createKit({ defaults: { global: { density: "compact" } } }) },
      provider: { kit: createKit({ defaults: { global: { density: "compact" } } }) },
    },
    {
      name: "densidade da config vence a global dos padrões",
      storage: {},
      script: {
        config: createKit({ density: "comfortable", defaults: { global: { density: "compact" } } }),
      },
      provider: {
        kit: createKit({ density: "comfortable", defaults: { global: { density: "compact" } } }),
      },
    },
    {
      name: "preferências controladas (value) ignoram o que está gravado",
      storage: { "kit-size": "large", "kit-theme": "light" },
      script: { config: createKit({ preferences: { value: { size: "small", theme: "dark" } } }) },
      provider: { kit: createKit({ preferences: { value: { size: "small", theme: "dark" } } }) },
    },
    {
      name: "controladas sem tema: o tema vem dos padrões",
      storage: { "kit-theme": "light" },
      script: {
        config: createKit({
          preferences: { value: { size: "small" }, defaults: { theme: "dark" } },
        }),
      },
      provider: {
        kit: createKit({
          preferences: { value: { size: "small" }, defaults: { theme: "dark" } },
        }),
      },
    },
    {
      name: "storageKey null ignora o que está gravado",
      storage: { "kit-theme": "dark", "kit-size": "large" },
      script: { storageKey: null },
      provider: { preferences: { storageKey: null } },
    },
    {
      name: "storageKey própria",
      storage: { "x-theme": "dark", "x-size": "small" },
      script: { storageKey: "x" },
      provider: { preferences: { storageKey: "x" } },
    },
    {
      name: "densidade padrão",
      storage: {},
      script: { defaultDensity: "compact" },
      provider: { preferences: { defaults: { density: "compact" } } },
    },
  ];

  it.each(cases)("paridade com o provider: $name", (item) => {
    for (const [key, value] of Object.entries(item.storage)) {
      window.localStorage.setItem(key, value);
    }
    run(kitScript(item.script));
    const fromScript = snapshotRoot();

    clearRoot();
    const view = render(
      <KitProvider {...item.provider}>
        <p>app</p>
      </KitProvider>,
    );
    expect(snapshotRoot()).toEqual(fromScript);
    view.unmount();
  });

  it("a opção explícita vence o que vem da config do kit", () => {
    const kit = createKit({
      preferences: { storageKey: "app", defaults: { size: "large" } },
      display: { mobileBreakpoint: "lg" },
    });
    const script = kitScript({ config: kit, storageKey: "other", defaultSize: "small" });
    window.localStorage.setItem("app-size", "x-large");
    run(script);
    expect(document.documentElement).toHaveAttribute("data-size", "small");
  });

  it("só a parte visual da config entra no script (sem ícones nem mensagens)", () => {
    const script = kitScript({
      config: {
        brand: "#7c3aed",
        icons: { x: <svg /> } as never,
        messages: { retry: "Segredo" },
        locale: "pt-BR",
      },
    });
    expect(script).toContain("#7c3aed");
    expect(script).not.toContain("Segredo");
    expect(script).not.toContain("icons");
    expect(script).not.toContain("pt-BR");
    expect(() => run(script)).not.toThrow();
  });

  it("não deixa `</script` nem separadores de linha escaparem", () => {
    const separator = String.fromCharCode(0x2028);
    const script = kitScript({
      config: { brand: `</script><script>alert(1)</script>${separator}` },
    });
    expect(script).not.toContain("</script");
    expect(script).not.toContain(separator);
  });

  it("a saída é autocontida: sem helper injetado nem import", () => {
    const script = kitScript();
    expect(script).not.toContain("__name");
    expect(script).not.toMatch(/\bimport\b/);
  });

  it("opção inválida avisa e cai no padrão, sem lançar", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const script = kitScript({
      defaultSize: "huge" as "large",
      config: { radius: "huge" as "lg" },
    });
    expect(() => run(script)).not.toThrow();
    expect(document.documentElement).not.toHaveAttribute("data-size");
    expect(document.documentElement).not.toHaveAttribute("data-radius");
    expect(warn).toHaveBeenCalled();
  });
});

describe("KitScript", () => {
  it("usa o nonce do KitProvider e o nonce próprio vence", () => {
    expect(
      renderToString(
        <KitProvider nonce="n1">
          <KitScript />
        </KitProvider>,
      ),
    ).toContain('nonce="n1"');
    const own = renderToString(
      <KitProvider nonce="n1">
        <KitScript nonce="n2" />
      </KitProvider>,
    );
    expect(own).toContain('nonce="n2"');
    expect(own).not.toContain('nonce="n1"');
  });

  it("leva o nonce no HTML renderizado", () => {
    expect(renderToString(<KitScript nonce="abc" />)).toContain('nonce="abc"');
  });

  it("hidrata sem aviso", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(<KitScript nonce="abc" defaultSize="large" />);
    document.body.append(container);
    await act(async () => {
      hydrateRoot(container, <KitScript nonce="abc" defaultSize="large" />);
    });
    expect(error).not.toHaveBeenCalled();
    container.remove();
  });

  it("hidrata sem aviso quando o navegador esconde o nonce (getAttribute devolve vazio)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(<KitScript nonce="abc" />).replace(
      'nonce="abc"',
      'nonce=""',
    );
    document.body.append(container);
    await act(async () => {
      hydrateRoot(container, <KitScript nonce="abc" />);
    });
    expect(error).not.toHaveBeenCalled();
    container.remove();
  });
});
