import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Page } from "./page";
import { KitDefaults } from "../../../lib/kit-defaults";

afterEach(() => vi.restoreAllMocks());

function renderPage(saveBar: { dirty: boolean; saving?: boolean }) {
  const onSave = vi.fn();
  const onDiscard = vi.fn();
  const view = render(
    <Page title="Política de frete" saveBar={{ ...saveBar, onSave, onDiscard }}>
      <p>Regras de frete grátis</p>
    </Page>,
  );
  return { ...view, onSave, onDiscard };
}

describe("Page — cabeçalho componível", () => {
  it("sem título nem nada de cabeçalho, não há header e o conteúdo é o primeiro filho", () => {
    const { container } = render(
      <Page>
        <p>Só conteúdo</p>
      </Page>,
    );

    expect(container.querySelector("header")).toBeNull();
    const root = container.querySelector("[data-slot='page']");
    expect(root?.firstElementChild).toHaveTextContent("Só conteúdo");
  });

  it("breadcrumbsPlacement controla se a trilha vem antes ou depois do título", () => {
    const breadcrumbs = <nav aria-label="Trilha">Pedidos</nav>;
    const { rerender } = render(
      <Page title="Pedido 1042" breadcrumbs={breadcrumbs} breadcrumbsPlacement="top" />,
    );
    const order = () => {
      const trail = screen.getByRole("navigation", { name: "Trilha" });
      const heading = screen.getByRole("heading", { name: "Pedido 1042" });
      return trail.compareDocumentPosition(heading);
    };
    // O título vem depois da trilha.
    expect(order() & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    rerender(<Page title="Pedido 1042" breadcrumbs={breadcrumbs} breadcrumbsPlacement="bottom" />);
    expect(order() & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });

  it("slots.title em função embrulha o padrão e o h1 segue com o título", () => {
    render(
      <Page
        title="Pedido 1042"
        slots={{
          title: ({ title }, renderDefault) => (
            <div data-testid="wrap" data-title={String(title)}>
              {renderDefault()}
            </div>
          ),
        }}
      />,
    );

    const wrap = screen.getByTestId("wrap");
    expect(wrap).toHaveAttribute("data-title", "Pedido 1042");
    expect(within(wrap).getByRole("heading", { level: 1, name: "Pedido 1042" })).toBeVisible();
  });

  it("header (nome antigo) ainda vale e avisa uma vez", async () => {
    // Módulo novo: o aviso único não depende de outro teste já ter avisado.
    vi.resetModules();
    const { Page: FreshPage } = await import("./page");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container, rerender } = render(<FreshPage title="Pedido 1042" header="surface" />);
    expect(container.querySelector("header")).toHaveAttribute("data-header-variant", "surface");
    rerender(<FreshPage title="Pedido 1042" header="surface" />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("Page: `header` foi renomeada para `headerVariant`.");
  });

  it("headerVariant vence header", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Page title="Pedido 1042" header="surface" headerVariant="plain" />,
    );
    expect(container.querySelector("header")).toHaveAttribute("data-header-variant", "plain");
  });

  it("a instância vence o KitDefaults, nos dois nomes", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container, rerender } = render(
      <KitDefaults value={{ Page: { headerVariant: "surface" } }}>
        <Page title="Pedido 1042" header="plain" />
      </KitDefaults>,
    );
    const variant = () => container.querySelector("header")?.getAttribute("data-header-variant");
    expect(variant()).toBe("plain");

    rerender(
      <KitDefaults value={{ Page: { headerVariant: "surface" } }}>
        <Page title="Pedido 1042" headerVariant="plain" />
      </KitDefaults>,
    );
    expect(variant()).toBe("plain");

    rerender(
      <KitDefaults value={{ Page: { headerVariant: "surface" } }}>
        <Page title="Pedido 1042" />
      </KitDefaults>,
    );
    expect(variant()).toBe("surface");
  });

  it("KitDefaults Page.width vale para a Page sem width", () => {
    const { rerender, container } = render(
      <KitDefaults value={{ Page: { width: "narrow" } }}>
        <Page title="Ajustes" />
      </KitDefaults>,
    );
    const root = () => container.querySelector("[data-slot='page']");
    expect(root()).toHaveAttribute("data-width", "narrow");

    rerender(
      <KitDefaults value={{ Page: { width: "narrow" } }}>
        <Page title="Ajustes" width="contained" />
      </KitDefaults>,
    );
    expect(root()).toHaveAttribute("data-width", "contained");
  });
});

describe("Page — ações do cabeçalho", () => {
  it("sem layout (jsdom), a ação secundária fica à vista, fora do Mais ações", () => {
    render(
      <Page
        title="Pedido 4521"
        primaryAction={{ id: "invoice", label: "Faturar pedido", onSelect: () => {} }}
        actions={[{ id: "export", label: "Exportar", onSelect: () => {} }]}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar" })).toBeInTheDocument();
  });
});

describe("Page — barra de salvar", () => {
  it("não aparece sem alteração pendente", () => {
    renderPage({ dirty: false });

    expect(screen.queryByRole("button", { name: "Descartar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("aparece com alteração pendente e some quando ela é resolvida", () => {
    const { rerender, onSave, onDiscard } = renderPage({ dirty: true });
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();

    rerender(
      <Page title="Política de frete" saveBar={{ dirty: false, onSave, onDiscard }}>
        <p>Regras de frete grátis</p>
      </Page>,
    );
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("placement top põe a barra antes do conteúdo e bottom depois", () => {
    const view = (placement: "top" | "bottom") => (
      <Page title="Política de frete" saveBar={{ dirty: true, placement, onSave, onDiscard }}>
        <p>Regras de frete grátis</p>
      </Page>
    );
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    const { rerender } = render(view("top"));
    const bar = () => screen.getByRole("region", { name: "Alterações não salvas" });
    const content = () => screen.getByText("Regras de frete grátis");

    expect(
      bar().compareDocumentPosition(content()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    rerender(view("bottom"));
    expect(
      bar().compareDocumentPosition(content()) & Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
  });

  it("KitDefaults SaveBar.placement top, sem placement na instância, põe a barra antes do conteúdo", () => {
    render(
      <KitDefaults value={{ SaveBar: { placement: "top" } }}>
        <Page
          title="Política de frete"
          saveBar={{ dirty: true, onSave: vi.fn(), onDiscard: vi.fn() }}
        >
          <p>Regras de frete grátis</p>
        </Page>
      </KitDefaults>,
    );
    const bar = screen.getByRole("region", { name: "Alterações não salvas" });
    const content = screen.getByText("Regras de frete grátis");

    expect(bar.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("Descartar chama onDiscard e Salvar chama onSave", async () => {
    const user = userEvent.setup();
    const { onSave, onDiscard } = renderPage({ dirty: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("salvando, não deixa descartar nem salvar de novo", async () => {
    const user = userEvent.setup();
    const { onSave, onDiscard } = renderPage({ dirty: true, saving: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    await user.click(screen.getByRole("button", { name: /Salvar|Salvando/ }));
    expect(onDiscard).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
