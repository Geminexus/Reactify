import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Page } from "./page";

describe("Page: voltar e linha acima do título", () => {
  it("back em texto vira o link 'Voltar' para o destino; em objeto, usa o rótulo dado", () => {
    const { rerender } = render(<Page back="/pedidos" title="PED-1042" />);
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute("href", "/pedidos");

    rerender(<Page back={{ href: "/pedidos", label: "Pedidos" }} title="PED-1042" />);
    expect(screen.getByRole("link", { name: "Pedidos" })).toHaveAttribute("href", "/pedidos");
  });

  it("eyebrow fica antes do título, dentro do cabeçalho, e não entra no nome do h1", () => {
    render(<Page eyebrow="Pedido" title="PED-1042" />);
    const heading = screen.getByRole("heading", { level: 1, name: "PED-1042" });
    const eyebrow = screen.getByText("Pedido");
    expect(
      eyebrow.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(eyebrow.closest("header")).not.toBeNull();
  });

  it("só o back já monta o cabeçalho", () => {
    render(<Page back="/pedidos" />);
    expect(screen.getByRole("banner")).toContainElement(
      screen.getByRole("link", { name: "Voltar" }),
    );
  });
});
