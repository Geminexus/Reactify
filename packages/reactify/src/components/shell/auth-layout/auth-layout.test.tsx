import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { AuthLayout } from "./auth-layout";
import { KitProvider } from "../../../lib/kit-provider";

describe("AuthLayout", () => {
  it("o título é o h1 e dá nome ao único main da tela", () => {
    render(
      <AuthLayout title="Entrar" aside={<p>Depoimento</p>} legal="Termos de uso">
        <button type="button">Continuar</button>
      </AuthLayout>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Entrar" })).toBeInTheDocument();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("main", { name: "Entrar" })).toContainElement(
      screen.getByRole("button", { name: "Continuar" }),
    );
    expect(screen.getByRole("complementary")).toHaveTextContent("Depoimento");
  });

  it("sem aside a superfície é card; com aside, plain; variant dado vence", () => {
    const { container, rerender } = render(<AuthLayout title="Entrar" />);
    const root = () => container.querySelector("[data-slot=auth-layout]");
    expect(root()).toHaveAttribute("data-variant", "card");
    expect(root()).not.toHaveAttribute("data-aside");

    rerender(<AuthLayout title="Entrar" aside={<p>Marca</p>} asidePosition="start" />);
    expect(root()).toHaveAttribute("data-variant", "plain");
    expect(root()).toHaveAttribute("data-aside", "start");

    rerender(<AuthLayout title="Entrar" aside={<p>Marca</p>} variant="card" />);
    expect(root()).toHaveAttribute("data-variant", "card");
  });

  it("brandHref faz da marca o link do app", () => {
    render(
      <KitProvider>
        <AuthLayout title="Entrar" brand="Loja Aurora" brandHref="/" />
      </KitProvider>,
    );
    expect(screen.getByRole("link", { name: "Loja Aurora" })).toHaveAttribute("href", "/");
  });
});
