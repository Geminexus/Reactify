import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Page } from "./page";
import { KitDefaults } from "../../../lib/kit-defaults";

function renderPage(saveBar: { dirty: boolean; saving?: boolean }) {
  const onSave = vi.fn();
  const onReset = vi.fn();
  const view = render(
    <Page title="Política de frete" saveBar={{ ...saveBar, onSave, onReset }}>
      <p>Regras de frete grátis</p>
    </Page>,
  );
  return { ...view, onSave, onReset };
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

  it("header (nome antigo) ainda desenha a superfície e avisa uma vez", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container, rerender } = render(<Page title="Pedido 1042" header="surface" />);
    const surfaceHeader = () => container.querySelector("header");
    expect(surfaceHeader()?.className).toContain("bg-card");
    rerender(<Page title="Pedido 1042" header="surface" />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("Page: `header` foi renomeada para `headerVariant`.");
    error.mockRestore();
  });

  it("headerVariant vence header", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Page title="Pedido 1042" header="surface" headerVariant="plain" />,
    );
    expect(container.querySelector("header")?.className).not.toContain("bg-card");
    vi.restoreAllMocks();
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

describe("Page — barra de salvar", () => {
  it("não aparece sem alteração pendente", () => {
    renderPage({ dirty: false });

    expect(screen.queryByRole("button", { name: "Descartar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("aparece com alteração pendente e some quando ela é resolvida", () => {
    const { rerender, onSave, onReset } = renderPage({ dirty: true });
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();

    rerender(
      <Page title="Política de frete" saveBar={{ dirty: false, onSave, onReset }}>
        <p>Regras de frete grátis</p>
      </Page>,
    );
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("placement top põe a barra antes do conteúdo e bottom depois", () => {
    const view = (placement: "top" | "bottom") => (
      <Page title="Política de frete" saveBar={{ dirty: true, placement, onSave, onReset }}>
        <p>Regras de frete grátis</p>
      </Page>
    );
    const onSave = vi.fn();
    const onReset = vi.fn();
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
          saveBar={{ dirty: true, onSave: vi.fn(), onReset: vi.fn() }}
        >
          <p>Regras de frete grátis</p>
        </Page>
      </KitDefaults>,
    );
    const bar = screen.getByRole("region", { name: "Alterações não salvas" });
    const content = screen.getByText("Regras de frete grátis");

    expect(bar.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("Descartar chama onReset e Salvar chama onSave", async () => {
    const user = userEvent.setup();
    const { onSave, onReset } = renderPage({ dirty: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("salvando, não deixa descartar nem salvar de novo", async () => {
    const user = userEvent.setup();
    const { onSave, onReset } = renderPage({ dirty: true, saving: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    await user.click(screen.getByRole("button", { name: /Salvar|Salvando/ }));
    expect(onReset).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
