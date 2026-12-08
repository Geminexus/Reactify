import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ButtonToggle } from "../components/actions/button-toggle/button-toggle";
import { Card } from "../components/content/card/card";
import { List } from "../components/data/list/list";
import { Alert } from "../components/feedback/alert/alert";
import { Pagination } from "../components/navigation/pagination/pagination";
import { createKit } from "./kit-config";
import { useKitConfig, type KitConfigValue } from "./kit-config-state";
import { KitDefaults } from "./kit-defaults";
import { KitProvider } from "./kit-provider";
import { useKitPreferences, type KitPreferencesValue } from "./preferences";

const html = document.documentElement;

afterEach(() => {
  html.removeAttribute("style");
  for (const name of [...html.getAttributeNames()]) {
    if (name.startsWith("data-")) html.removeAttribute(name);
  }
});

function Controls({
  onRead,
}: {
  onRead: (config: KitConfigValue, prefs: KitPreferencesValue) => void;
}) {
  onRead(useKitConfig(), useKitPreferences());
  return null;
}

describe("KitProvider escreve a config visual no html", () => {
  it("marca, raio e escala viram variáveis e atributos", () => {
    render(
      <KitProvider kit={createKit({ brand: "#e11d48", radius: "lg", scale: 1.1 })}>x</KitProvider>,
    );
    expect(html.style.getPropertyValue("--brand")).toBe("#e11d48");
    expect(html.style.getPropertyValue("--kit-radius-factor")).toBe("1.5");
    expect(html.style.getPropertyValue("--kit-scale-md")).toBe("1.1");
    expect(html).toHaveAttribute("data-radius", "lg");
  });

  it("updateConfig troca e depois remove a troca", () => {
    let config!: KitConfigValue;
    render(
      <KitProvider>
        <Controls onRead={(value) => (config = value)} />
      </KitProvider>,
    );
    expect(html.style.getPropertyValue("--brand")).toBe("");
    act(() => config.updateConfig({ brand: "#0ea5e9" }));
    expect(html.style.getPropertyValue("--brand")).toBe("#0ea5e9");
    act(() => config.updateConfig({ brand: undefined }));
    expect(html.style.getPropertyValue("--brand")).toBe("");
  });

  it("trocar o kit para um sem marca remove a variável", () => {
    const { rerender } = render(<KitProvider kit={createKit({ brand: "#e11d48" })}>x</KitProvider>);
    expect(html.style.getPropertyValue("--brand")).toBe("#e11d48");
    rerender(<KitProvider kit={createKit({})}>x</KitProvider>);
    expect(html.style.getPropertyValue("--brand")).toBe("");
  });

  it("com marca no kit, a troca vale e removê-la volta à marca do kit", () => {
    let config!: KitConfigValue;
    render(
      <KitProvider kit={createKit({ brand: "#e11d48" })}>
        <Controls onRead={(value) => (config = value)} />
      </KitProvider>,
    );
    act(() => config.updateConfig({ brand: "#000" }));
    expect(html.style.getPropertyValue("--brand")).toBe("#000");
    act(() => config.updateConfig({ brand: undefined }));
    expect(html.style.getPropertyValue("--brand")).toBe("#e11d48");
  });

  it("mobileBreakpoint lg sem escala escreve a escala do celular", () => {
    render(<KitProvider display={{ mobileBreakpoint: "lg" }}>x</KitProvider>);
    expect(html.style.getPropertyValue("--kit-scale-md")).toBe("1.0667");
    expect(html.style.getPropertyValue("--kit-scale-lg")).toBe("1");
  });

  it("desmontar remove o que o provider escreveu", () => {
    const { unmount } = render(
      <KitProvider kit={createKit({ brand: "#e11d48", radius: "lg", density: "compact" })}>
        x
      </KitProvider>,
    );
    expect(html).toHaveAttribute("data-kit-density", "compact");
    unmount();
    expect(html.style.getPropertyValue("--brand")).toBe("");
    expect(html).not.toHaveAttribute("data-radius");
    expect(html).not.toHaveAttribute("data-kit-density");
  });
});

describe("densidade global", () => {
  it("defaults.global.density do provider da raiz vai ao html, não ao React", () => {
    render(
      <KitProvider defaults={{ global: { density: "compact" } }}>
        <Card title="Pedido 1042" />
      </KitProvider>,
    );
    expect(html).toHaveAttribute("data-kit-density", "compact");
    const card = screen.getByText("Pedido 1042").closest("[data-slot=card]")!;
    // Sem prop nem padrão no React, o cartão lê a variável da subárvore.
    expect(card.className).not.toContain("--density-compact-block-padding");
    expect(card.className).toContain("p-(--density-block-padding)");
  });

  it("Pagination, Alert, ButtonToggle e List leem as variáveis da subárvore", () => {
    render(
      <KitProvider defaults={{ global: { density: "compact" } }}>
        <Pagination page={2} pageCount={12} />
        <Alert title="Pedido enviado" />
        <ButtonToggle
          label="Exibição"
          items={[
            { value: "lista", label: "Lista" },
            { value: "grade", label: "Grade" },
          ]}
        />
        <List
          label="Clientes"
          items={[{ id: "cl_1", name: "Padaria Central" }]}
          render={(row) => ({ id: row.id, title: row.name })}
        />
      </KitProvider>,
    );
    expect(html).toHaveAttribute("data-kit-density", "compact");
    // Sem prop nem padrão no React, cada peça segue a densidade do `<html>`.
    const previous = screen.getByRole("button", { name: "Página anterior" });
    expect(previous.className).toContain("sm:size-(--density-pagination-size)");
    const alert = screen.getByText("Pedido enviado").closest("[role=status]")!;
    expect(alert.className).toContain("px-(--density-alert-padding-x)");
    const toggle = screen.getByRole("button", { name: "Lista" });
    expect(toggle.className).toContain("h-(--density-control-height)");
    const item = screen.getByText("Padaria Central").closest("[data-slot=list-item]")!;
    expect(item.className).toContain("py-(--density-row-padding-y)");
    expect(item.className).not.toContain("--density-comfortable-row-padding-y");
  });

  it("a density da config vence a de defaults.global", () => {
    render(
      <KitProvider
        kit={createKit({ density: "comfortable" })}
        defaults={{ global: { density: "compact" } }}
      >
        x
      </KitProvider>,
    );
    expect(html).toHaveAttribute("data-kit-density", "comfortable");
  });

  it("density responsiva vira os atributos por breakpoint", () => {
    render(
      <KitProvider kit={createKit({ density: { base: "compact", lg: "default" } })}>x</KitProvider>,
    );
    expect(html).toHaveAttribute("data-kit-density", "compact");
    expect(html).toHaveAttribute("data-kit-density-lg", "default");
  });

  it("KitDefaults dentro da árvore continua chegando como prop", () => {
    render(
      <KitProvider defaults={{ global: { density: "comfortable" } }}>
        <KitDefaults value={{ global: { density: "compact" } }}>
          <Card title="Pedido 1042" />
        </KitDefaults>
      </KitProvider>,
    );
    const card = screen.getByText("Pedido 1042").closest("[data-slot=card]")!;
    expect(card.className).toContain("--density-compact-block-padding");
  });

  it("chave por componente continua no React", () => {
    render(
      <KitProvider defaults={{ Card: { density: "compact" } }}>
        <Card title="Pedido 1042" />
      </KitProvider>,
    );
    const card = screen.getByText("Pedido 1042").closest("[data-slot=card]")!;
    expect(card.className).toContain("--density-compact-block-padding");
  });
});

describe("preferências no html", () => {
  it("setPreference grava data-density e data-size", () => {
    let prefs!: KitPreferencesValue;
    render(
      <KitProvider preferences={{ storageKey: null }}>
        <Controls onRead={(_, value) => (prefs = value)} />
      </KitProvider>,
    );
    act(() => prefs.setPreference("density", "comfortable"));
    act(() => prefs.setPreference("size", "x-large"));
    expect(html).toHaveAttribute("data-density", "comfortable");
    expect(html).toHaveAttribute("data-size", "x-large");
    act(() => prefs.setPreference("density", undefined));
    expect(html).not.toHaveAttribute("data-density");
  });
});
