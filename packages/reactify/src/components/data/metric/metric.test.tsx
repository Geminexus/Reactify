import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Metric } from "./metric";

describe("Metric — variação", () => {
  it("diz a direção em texto e formata a diferença no formato do valor", () => {
    render(
      <Metric
        label="Custo do mês"
        value={12.5}
        format="currency"
        delta={{ value: -1.25, goodWhen: "down" }}
      />,
    );

    expect(screen.getByText("queda de US$ 1,2500")).toBeInTheDocument();
  });

  it("aumento e ausência de variação", () => {
    const { rerender } = render(
      <Metric label="Execuções" value={320} format="integer" delta={{ value: 18 }} />,
    );
    expect(screen.getByText("aumento de 18")).toBeInTheDocument();

    rerender(<Metric label="Execuções" value={320} format="integer" delta={{ value: 0 }} />);
    expect(screen.getByText("sem variação")).toBeInTheDocument();
  });

  it("sem variação, o zero sai no formato do valor", () => {
    render(<Metric label="Custo" value={12.5} format="currency" delta={{ value: 0 }} />);

    expect(screen.getByText("US$ 0,0000")).toBeInTheDocument();
  });
});
