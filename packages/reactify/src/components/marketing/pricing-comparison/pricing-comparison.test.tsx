import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { PricingComparison, type PricingComparisonProps } from "./pricing-comparison";

const plans: PricingComparisonProps["plans"] = [
  { id: "essencial", name: "Essencial", price: 49, period: "/mês" },
  { id: "profissional", name: "Profissional", price: 129, period: "/mês", featured: true },
  { id: "rede", name: "Rede", price: "Sob consulta" },
];

const groups: PricingComparisonProps["groups"] = [
  {
    label: "Pedidos",
    features: [
      { label: "Lojas", values: { essencial: "1", profissional: "3", rede: "Ilimitadas" } },
      {
        label: "Conciliação de faturas",
        hint: "Cruza os pedidos pagos com as faturas emitidas.",
        values: { essencial: false, profissional: true, rede: true },
      },
    ],
  },
];

function setup(props: Partial<PricingComparisonProps> = {}) {
  return render(
    <KitProvider>
      <PricingComparison label="Comparação dos planos" plans={plans} groups={groups} {...props} />
    </KitProvider>,
  );
}

// A linha de um recurso, pelo cabeçalho dela.
function rowOf(name: string) {
  const header = screen.getByRole("rowheader", { name: new RegExp(name) });
  return header.closest("tr")!;
}

describe("PricingComparison", () => {
  it("é uma tabela com legenda, um cabeçalho de coluna por plano e um de linha por recurso", () => {
    setup();
    const table = screen.getByRole("table", { name: "Comparação dos planos" });
    for (const name of ["Essencial", "Profissional", "Rede"]) {
      expect(within(table).getByRole("columnheader", { name: new RegExp(name) })).toBeVisible();
    }
    expect(within(table).getByRole("rowheader", { name: "Lojas" })).toBeInTheDocument();
  });

  it("diz em texto se o plano tem o recurso; ausente conta como não incluído", () => {
    setup({
      groups: [
        {
          label: "Pedidos",
          features: [{ label: "Relatórios", values: { essencial: false, profissional: true } }],
        },
      ],
    });
    const cells = within(rowOf("Relatórios")).getAllByRole("cell", { hidden: true });
    expect(cells.map((cell) => cell.textContent)).toEqual([
      "Não incluído",
      "Incluído",
      "Não incluído",
    ]);
    expect(cells[1]).toHaveAttribute("data-included");
    expect(cells[0]).not.toHaveAttribute("data-included");
  });

  it("mostra o valor em texto como veio e o preço na moeda do provider", () => {
    setup();
    expect(within(rowOf("Lojas")).getByText("Ilimitadas")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /Essencial/ })).toHaveTextContent("R$ 49");
    expect(screen.getByRole("columnheader", { name: /Rede/ })).toHaveTextContent("Sob consulta");
  });

  it("começa no plano em destaque e o seletor troca o plano à vista", async () => {
    const onPlanChange = vi.fn();
    setup({ onPlanChange });
    const featured = screen.getByRole("columnheader", { name: /Profissional/ });
    expect(featured).toHaveAttribute("data-selected");
    expect(featured).toHaveTextContent("Mais escolhido");

    const picker = screen.getByRole("group", { name: "Plano" });
    await userEvent.click(within(picker).getByRole("button", { name: "Rede" }));
    expect(onPlanChange).toHaveBeenCalledExactlyOnceWith("rede");
    expect(screen.getByRole("columnheader", { name: /Rede/ })).toHaveAttribute("data-selected");
    expect(featured).not.toHaveAttribute("data-selected");
    // As células do plano seguem o cabeçalho.
    const selected = rowOf("Lojas").querySelectorAll("td[data-selected]");
    expect(selected).toHaveLength(1);
    expect(selected[0]).toHaveAttribute("data-plan", "rede");
  });

  it("a dica do recurso é um botão com nome, e abre no foco", async () => {
    setup();
    const hint = screen.getByRole("button", { name: "Sobre Conciliação de faturas" });
    hint.focus();
    expect(
      await screen.findByText("Cruza os pedidos pagos com as faturas emitidas."),
    ).toBeInTheDocument();
  });

  it("com um plano só, não há seletor", () => {
    setup({ plans: plans.slice(0, 1) });
    expect(screen.queryByRole("group", { name: "Plano" })).not.toBeInTheDocument();
  });
});
