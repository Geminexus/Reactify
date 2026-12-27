import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "./badge";

function indicator(container: HTMLElement) {
  return container.querySelector<HTMLElement>('[data-slot="badge-indicator"]');
}

describe("Badge", () => {
  it("para a contagem no teto e some no zero", () => {
    const { container, rerender } = render(
      <Badge content={120}>
        <button type="button">Notificações</button>
      </Badge>,
    );
    expect(screen.getByText("99+")).toBeInTheDocument();

    rerender(
      <Badge content={0}>
        <button type="button">Notificações</button>
      </Badge>,
    );
    // Escondido, o selo sai da tela e da leitura, com o último texto até sumir.
    expect(indicator(container)).toHaveAttribute("data-invisible");
    expect(indicator(container)).toHaveAttribute("aria-hidden", "true");
    expect(indicator(container)).toHaveTextContent("99+");

    rerender(
      <Badge content={0} showZero>
        <button type="button">Notificações</button>
      </Badge>,
    );
    expect(indicator(container)).not.toHaveAttribute("data-invisible");
    expect(indicator(container)).toHaveTextContent("0");
  });

  it("lê o rótulo com a contagem exata no lugar do texto do selo", () => {
    render(
      <Badge content={1200} label={{ one: "# notificação", other: "# notificações" }}>
        <button type="button">Notificações</button>
      </Badge>,
    );
    expect(screen.getByText("1.200 notificações")).toBeInTheDocument();
    expect(screen.getByText("99+")).toHaveAttribute("aria-hidden", "true");
  });

  it("em linha, sem nada a mostrar, não desenha", () => {
    const { container } = render(<Badge content={0} />);
    expect(container).toBeEmptyDOMElement();
  });
});
