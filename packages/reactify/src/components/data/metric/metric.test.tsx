import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { enUSMessages } from "../../../lib/messages/en-US";
import { Metric } from "./metric";

// O texto da tela \u00e9 comparado com o espa\u00e7o normalizado: o espa\u00e7o r\u00edgido do
// `Intl` entre o s\u00edmbolo e o n\u00famero vira espa\u00e7o comum.
describe("Metric — variação", () => {
  it("diz a direção em texto e formata a diferença no formato do valor", () => {
    render(
      <Metric
        label="Receita do mês"
        value={12.5}
        format="currency"
        delta={{ value: -1.25, goodWhen: "up" }}
      />,
    );

    expect(screen.getByText("queda de R$ 1,25")).toBeInTheDocument();
  });

  it("aumento e ausência de variação", () => {
    const { rerender } = render(
      <Metric label="Pedidos" value={320} format="integer" delta={{ value: 18 }} />,
    );
    expect(screen.getByText("aumento de 18")).toBeInTheDocument();

    rerender(<Metric label="Pedidos" value={320} format="integer" delta={{ value: 0 }} />);
    expect(screen.getByText("sem variação")).toBeInTheDocument();
  });

  it("sem variação, o zero sai no formato do valor", () => {
    render(<Metric label="Receita" value={12.5} format="currency" delta={{ value: 0 }} />);

    expect(screen.getByText("R$ 0,00")).toBeInTheDocument();
  });

  it("valor e variação seguem o locale, a moeda e as mensagens do KitProvider", () => {
    render(
      <KitProvider locale="en-US" currency="USD" messages={enUSMessages} themeStorageKey={null}>
        <Metric
          label="Revenue"
          value={48_210.5}
          format="currency"
          delta={{ value: 1_250, goodWhen: "up" }}
        />
      </KitProvider>,
    );

    expect(screen.getByText("$48,210.50")).toBeInTheDocument();
    expect(screen.getByText("increase of $1,250.00")).toBeInTheDocument();
  });
});
