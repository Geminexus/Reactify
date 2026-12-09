import { afterEach, describe, expect, it } from "vitest";

import { claimRootLayer, countRootLayers, KIT_INIT_RECORD } from "./root-layers";

const html = document.documentElement;
const brand = () => html.style.getPropertyValue("--brand");

afterEach(() => {
  html.removeAttribute("style");
  for (const name of [...html.getAttributeNames()]) {
    if (name.startsWith("data-")) html.removeAttribute(name);
  }
  delete (html as unknown as Record<symbol, unknown>)[KIT_INIT_RECORD];
});

describe("claimRootLayer", () => {
  it("a camada de cima vale", () => {
    const first = claimRootLayer("pedidos");
    const second = claimRootLayer("produtos");
    first.apply({ vars: { "--brand": "#e11d48" }, attrs: { "data-density": "compact" } });
    second.apply({ vars: { "--brand": "#0ea5e9" } });
    expect(brand()).toBe("#0ea5e9");
    expect(html).toHaveAttribute("data-density", "compact");
    // Atualizar a de baixo não a põe em cima: vale a ordem de montagem.
    first.apply({ vars: { "--brand": "#000" } });
    expect(brand()).toBe("#0ea5e9");
    expect(html).not.toHaveAttribute("data-density");
    first.release();
    second.release();
  });

  it("soltar em qualquer ordem volta a de baixo e, sem camada, o original", () => {
    html.style.setProperty("--brand", "#111");
    html.setAttribute("data-density", "comfortable");
    const first = claimRootLayer("pedidos");
    const second = claimRootLayer("produtos");
    const third = claimRootLayer("clientes");
    first.apply({ vars: { "--brand": "#e11d48" }, attrs: { "data-density": "compact" } });
    second.apply({ vars: { "--brand": "#0ea5e9" } });
    third.apply({ vars: { "--brand": "#16a34a" } });

    second.release();
    expect(brand()).toBe("#16a34a");
    third.release();
    expect(brand()).toBe("#e11d48");
    expect(html).toHaveAttribute("data-density", "compact");
    first.release();
    expect(brand()).toBe("#111");
    expect(html).toHaveAttribute("data-density", "comfortable");
  });

  it("chave que sai do estado devolve o original e o valor de quem está embaixo", () => {
    const first = claimRootLayer("pedidos");
    const second = claimRootLayer("produtos");
    first.apply({ vars: { "--shell-top": "64px" } });
    second.apply({ vars: { "--shell-top": "56px" } });
    second.apply({});
    expect(html.style.getPropertyValue("--shell-top")).toBe("64px");
    first.apply({});
    expect(html.style.getPropertyValue("--shell-top")).toBe("");
    first.release();
    second.release();
  });

  it("apply depois do release não escreve", () => {
    const layer = claimRootLayer("pedidos");
    layer.release();
    layer.apply({ vars: { "--brand": "#e11d48" } });
    expect(brand()).toBe("");
    expect(countRootLayers("pedidos")).toBe(0);
  });

  it("conta as camadas vivas por dono", () => {
    const first = claimRootLayer("KitProvider");
    const second = claimRootLayer("KitProvider");
    expect(countRootLayers("KitProvider")).toBe(2);
    first.release();
    expect(countRootLayers("KitProvider")).toBe(1);
    second.release();
    expect(countRootLayers("KitProvider")).toBe(0);
  });

  it("o registro do script é consumido e as chaves dele saem", () => {
    // Como o script da primeira pintura: escreve e registra o que escreveu.
    html.style.setProperty("--brand", "#zzz");
    html.setAttribute("data-size", "huge");
    html.setAttribute("data-radius", "md");
    (html as unknown as Record<symbol, unknown>)[KIT_INIT_RECORD] = {
      vars: { "--brand": "#zzz" },
      attrs: { "data-size": "huge", "data-radius": "md" },
    };
    // Escrito pelo app, fora do registro: é o original.
    html.setAttribute("data-density", "compact");

    // Camada sem `consumeInit` (a casca, filha, aplica antes do provider) não toca no registro.
    const shell = claimRootLayer("AppShell");
    shell.apply({ vars: { "--shell-top": "64px" } });
    expect(KIT_INIT_RECORD in html).toBe(true);
    expect(brand()).toBe("#zzz");

    const layer = claimRootLayer("KitProvider", { consumeInit: true });
    layer.apply({ attrs: { "data-radius": "lg", "data-density": "comfortable" } });
    expect(KIT_INIT_RECORD in html).toBe(false);
    expect(brand()).toBe("");
    expect(html).not.toHaveAttribute("data-size");
    expect(html).toHaveAttribute("data-radius", "lg");
    expect(html).toHaveAttribute("data-density", "comfortable");

    layer.release();
    shell.release();
    // Das chaves do script, o original é "ausente"; a do app volta.
    expect(html).not.toHaveAttribute("data-radius");
    expect(html).toHaveAttribute("data-density", "compact");
  });

  it("o original volta com a prioridade (`!important`)", () => {
    html.style.setProperty("--brand", "#111", "important");
    const layer = claimRootLayer("pedidos");
    layer.apply({ vars: { "--brand": "#e11d48" } });
    expect(brand()).toBe("#e11d48");
    layer.release();
    expect(brand()).toBe("#111");
    expect(html.style.getPropertyPriority("--brand")).toBe("important");
  });
});
