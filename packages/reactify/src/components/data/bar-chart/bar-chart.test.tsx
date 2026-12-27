import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { BarChart } from "./bar-chart";

const months = [
  { label: "Jan", receita: 42_000, despesa: 31_000 },
  { label: "Fev", receita: 48_200, despesa: 29_500 },
  { label: "Mar", receita: 45_100, despesa: 33_200 },
];
const series = [
  { key: "receita", label: "Receita" },
  { key: "despesa", label: "Despesa" },
];

const tooltip = () => document.querySelector("[data-slot=bar-chart-tooltip]");

describe("BarChart", () => {
  it("tem nome, e a tabela de dados traz cada categoria com os valores formatados", () => {
    render(
      <BarChart
        label="Receita e despesa por mês"
        items={months}
        series={series}
        format="currency"
      />,
    );
    expect(screen.getByRole("group", { name: "Receita e despesa por mês" })).toBeInTheDocument();

    const table = screen.getByRole("table", { name: "Receita e despesa por mês" });
    expect(within(table).getByRole("columnheader", { name: "Receita" })).toBeInTheDocument();
    const row = within(table).getByRole("row", { name: /Fev/ });
    expect(row).toHaveTextContent(/48\.200,00/);
    expect(row).toHaveTextContent(/29\.500,00/);
  });

  it("as setas percorrem as categorias numa parada de Tab só, e Enter ativa a categoria", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(
      <BarChart
        label="Receita e despesa por mês"
        items={months}
        series={series}
        onItemClick={onItemClick}
      />,
    );
    await user.tab();
    expect(screen.getByRole("img", { name: /Receita e despesa por mês/ })).toHaveFocus();
    expect(tooltip()).toBeNull();

    await user.keyboard("{ArrowRight}");
    expect(tooltip()).toHaveTextContent("Jan");
    await user.keyboard("{ArrowRight}");
    expect(tooltip()).toHaveTextContent("Fev");
    expect(tooltip()).toHaveTextContent("48.200");
    await user.keyboard("{End}");
    expect(tooltip()).toHaveTextContent("Mar");

    await user.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenCalledWith(months[2]);

    await user.keyboard("{Escape}");
    expect(tooltip()).toBeNull();
  });

  it("a legenda esconde e mostra a série, e a última à vista não some", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <BarChart label="Receita e despesa por mês" items={months} series={series} />,
    );
    const bars = () => container.querySelectorAll("[data-slot=bar-chart-bar]").length;
    expect(bars()).toBe(6);

    const expense = screen.getByRole("button", { name: "Despesa" });
    await user.click(expense);
    expect(expense).toHaveAttribute("aria-pressed", "false");
    expect(bars()).toBe(3);

    await user.click(screen.getByRole("button", { name: "Receita" }));
    expect(screen.getByRole("button", { name: "Receita" })).toHaveAttribute("aria-pressed", "true");
    expect(bars()).toBe(3);
  });

  it("sem itens mostra o vazio; carregando, a região que anuncia", () => {
    const { rerender } = render(<BarChart label="Pedidos por mês" items={[]} />);
    expect(screen.getByText("Sem dados para mostrar")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();

    rerender(<BarChart label="Pedidos por mês" items={[]} loading />);
    expect(screen.getByRole("status", { name: /Pedidos por mês/ })).toBeInTheDocument();
  });
});
