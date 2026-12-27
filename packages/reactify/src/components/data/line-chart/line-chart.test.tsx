import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { LineChart } from "./line-chart";

describe("LineChart", () => {
  it("valor ausente abre um buraco na linha e aparece como 'Sem valor' na tabela", () => {
    const { container } = render(
      <LineChart
        label="Pedidos por semana"
        items={[
          { label: "S1", value: 120 },
          { label: "S2", value: 164 },
          { label: "S3", value: null },
          { label: "S4", value: 149 },
          { label: "S5", value: 171 },
        ]}
      />,
    );
    expect(container.querySelectorAll("[data-slot=line-chart-line]")).toHaveLength(2);
    const table = screen.getByRole("table", { name: "Pedidos por semana" });
    expect(within(table).getByRole("row", { name: /S3/ })).toHaveTextContent("Sem valor");
  });

  it("as setas percorrem os pontos e a dica traz o valor de cada série", async () => {
    const user = userEvent.setup();
    render(
      <LineChart
        label="Pedidos e entregas"
        items={[
          { label: "S1", pedidos: 128, entregas: 120 },
          { label: "S2", pedidos: 164, entregas: 151 },
        ]}
        series={[
          { key: "pedidos", label: "Pedidos" },
          { key: "entregas", label: "Entregas" },
        ]}
      />,
    );
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    const tooltip = document.querySelector("[data-slot=line-chart-tooltip]");
    expect(tooltip).toHaveTextContent("S2");
    expect(tooltip).toHaveTextContent("Pedidos");
    expect(tooltip).toHaveTextContent("164");
    expect(tooltip).toHaveTextContent("151");
  });
});
