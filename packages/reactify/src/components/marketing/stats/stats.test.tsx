import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Stats } from "./stats";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Stats", () => {
  it("é uma lista de pares: cada rótulo com o valor final e a descrição", () => {
    render(
      <Stats
        label="Números da loja"
        animate={false}
        items={[
          { value: 12480, label: "pedidos entregues", description: "nos últimos 12 meses" },
          { value: 0.98, format: "percent", label: "no prazo" },
          { value: 4.9, format: "decimal", fractionDigits: 1, label: "de avaliação", suffix: "/5" },
        ]}
      />,
    );
    const list = screen.getByLabelText("Números da loja");
    expect(list.tagName).toBe("DL");
    const terms = within(list).getAllByRole("term");
    expect(terms.map((term) => term.textContent)).toEqual([
      "pedidos entregues",
      "no prazo",
      "de avaliação",
    ]);
    const first = terms[0].parentElement as HTMLElement;
    const definitions = within(first).getAllByRole("definition");
    expect(definitions[0]).toHaveTextContent("12.480");
    expect(definitions[1]).toHaveTextContent("nos últimos 12 meses");
    expect(terms[2].parentElement).toHaveTextContent("4,9/5");
  });

  it("as colunas seguem a quantidade de itens, entre 2 e 4, e o `columns` vence", () => {
    const items = [1, 2, 3, 4, 5].map((value) => ({ value, label: `número ${value}` }));
    const { rerender, container } = render(<Stats animate={false} items={items.slice(0, 1)} />);
    const root = () => container.querySelector('[data-slot="stats"]');
    expect(root()).toHaveAttribute("data-columns", "2");
    rerender(<Stats animate={false} items={items.slice(0, 3)} />);
    expect(root()).toHaveAttribute("data-columns", "3");
    rerender(<Stats animate={false} items={items} />);
    expect(root()).toHaveAttribute("data-columns", "4");
    rerender(<Stats animate={false} items={items} columns={2} />);
    expect(root()).toHaveAttribute("data-columns", "2");
  });

  it("sem itens, avisa em dev como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Stats items={[]} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`items` veio vazio"));
  });
});
