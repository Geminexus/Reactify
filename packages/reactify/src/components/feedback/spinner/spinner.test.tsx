import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("sem `label`, é um status com o texto do idioma", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("o texto segue o locale do provider", () => {
    render(
      <KitProvider locale="en-US" toaster={false}>
        <Spinner />
      </KitProvider>,
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("o `label` dado é o nome", () => {
    render(<Spinner label="Carregando pedidos" />);
    expect(screen.getByRole("status", { name: "Carregando pedidos" })).toBeInTheDocument();
  });

  it("`label={null}` deixa o indicador decorativo, fora da árvore de acessibilidade", () => {
    const { container } = render(<Spinner label={null} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="spinner"]')).toHaveAttribute("aria-hidden", "true");
  });

  it("o tom do kit vira a cor do traço; sem `color`, herda a do texto", () => {
    const { container, rerender } = render(<Spinner color="primary" />);
    const root = () => container.querySelector<HTMLElement>('[data-slot="spinner"]')!;
    expect(root().style.getPropertyValue("--spinner-color")).toBe("var(--primary-outline)");
    rerender(<Spinner />);
    expect(root().style.getPropertyValue("--spinner-color")).toBe("");
  });
});
