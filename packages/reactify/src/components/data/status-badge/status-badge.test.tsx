import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { StatusBadge } from "./status-badge";

describe("StatusBadge", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("um status fora do mapa lança um erro com o nome do status", () => {
    // O React registra o erro de renderização no console; aqui ele é o esperado.
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<StatusBadge status="archived" />)).toThrow(/archived/);
  });

  it("um status do mapa estendido mostra o ícone e o rótulo passados", () => {
    render(
      <StatusBadge
        status="archived"
        statuses={{
          archived: {
            color: "neutral",
            icon: <svg data-testid="archive-icon" />,
            label: "Arquivado",
          },
        }}
      />,
    );

    expect(screen.getByText("Arquivado")).toBeInTheDocument();
    expect(screen.getByTestId("archive-icon")).toBeInTheDocument();
  });

  it("uma entrada de statuses com a chave de um status padrão o substitui", () => {
    render(
      <StatusBadge
        status="success"
        statuses={{ success: { color: "success", icon: null, label: "Entregue" } }}
      />,
    );

    expect(screen.getByText("Entregue")).toBeInTheDocument();
  });
});
