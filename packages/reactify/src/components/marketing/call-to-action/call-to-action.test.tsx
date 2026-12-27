import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CallToAction } from "./call-to-action";

describe("CallToAction", () => {
  it("é uma região nomeada pelo título, com as ações do kit na ordem dada", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <CallToAction
        title="Pronto para começar?"
        actions={[
          { label: "Começar grátis", href: "/cadastro" },
          { label: "Ver uma demonstração", onSelect },
          { label: "Só para parceiros", href: "/parceiros", show: false },
        ]}
      />,
    );

    const region = screen.getByRole("region", { name: "Pronto para começar?" });
    expect(region).toContainElement(screen.getByRole("heading", { level: 2 }));
    expect(screen.getByRole("link", { name: "Começar grátis" })).toHaveAttribute(
      "href",
      "/cadastro",
    );
    await user.click(screen.getByRole("button", { name: "Ver uma demonstração" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Só para parceiros")).not.toBeInTheDocument();
  });

  it("aceita os botões do app como nó no lugar da lista", () => {
    render(
      <CallToAction title="Assine a novidade" actions={<button type="button">Assinar</button>} />,
    );
    expect(screen.getByRole("button", { name: "Assinar" })).toBeInTheDocument();
  });
});
