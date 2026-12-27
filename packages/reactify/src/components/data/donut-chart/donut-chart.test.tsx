import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DonutChart } from "./donut-chart";

const categories = [
  { label: "Cafés", value: 60 },
  { label: "Chás", value: 30 },
  { label: "Sucos", value: 10 },
];

describe("DonutChart", () => {
  it("mostra o total no miolo e a participação de cada fatia na tabela", () => {
    render(<DonutChart label="Vendas por categoria" items={categories} />);
    const plot = screen.getByRole("img", { name: /Vendas por categoria/ });
    expect(plot).toHaveTextContent("100");
    expect(plot).toHaveTextContent("Total");

    const table = screen.getByRole("table", { name: "Vendas por categoria" });
    expect(within(table).getByRole("row", { name: /Cafés/ })).toHaveTextContent(/60\s?%/);
    expect(within(table).getByRole("row", { name: /Total/ })).toHaveTextContent(/100\s?%/);
  });

  it("valor zero ou negativo não vira fatia", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <DonutChart
        label="Vendas por categoria"
        items={[...categories, { label: "Devoluções", value: -5 }, { label: "Brindes", value: 0 }]}
      />,
    );
    expect(container.querySelectorAll("[data-slot=donut-chart-slice]")).toHaveLength(3);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("valor negativo"));
    error.mockRestore();
  });

  it("as setas percorrem as fatias e Enter ativa a fatia", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(
      <DonutChart label="Vendas por categoria" items={categories} onItemClick={onItemClick} />,
    );
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    const tooltip = document.querySelector("[data-slot=donut-chart-tooltip]");
    expect(tooltip).toHaveTextContent("Chás");
    expect(tooltip).toHaveTextContent("30");
    await user.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenCalledWith(categories[1]);
  });
});
