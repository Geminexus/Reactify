import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createKit } from "./kit-config";
import { KitProvider } from "./kit-provider";
import { KitScript, kitScript } from "./theme";
import type { KitInitOptions } from "./kit-init";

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
    script: KitInitOptions;
    provider: Parameters<typeof createKit>[0];
    mobileBreakpoint?: "lg";
  }> = [
    { name: "sem nada", storage: {}, script: {}, provider: {} },
    {
      name: "marca, escala mobile e tamanho gravado",
      storage: { "kit-size": "large" },
      script: { config: { brand: "#7c3aed", scale: { mobile: 1.1 } } },
      provider: { brand: "#7c3aed", scale: { mobile: 1.1 } },
    },
    {
      name: "mobileBreakpoint lg e tema escuro gravado",
      storage: { "kit-theme": "dark" },
      script: { mobileBreakpoint: "lg" },
      provider: {},
      mobileBreakpoint: "lg",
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
      <KitProvider
        kit={createKit(item.provider)}
        display={item.mobileBreakpoint ? { mobileBreakpoint: item.mobileBreakpoint } : undefined}
      >
        <p>app</p>
      </KitProvider>,
    );
    expect(snapshotRoot()).toEqual(fromScript);
    view.unmount();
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
});
