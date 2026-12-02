import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Progress } from "./progress";

describe("Progress", () => {
  it.each(["linear", "circular"] as const)(
    "%s com valor mostra a porcentagem e expõe o valor ao leitor de tela",
    (variant) => {
      render(<Progress label="Importando pedidos" variant={variant} value={40} showValue />);

      const bar = screen.getByRole("progressbar", { name: "Importando pedidos" });
      expect(bar).toHaveAttribute("aria-valuenow", "40");
      expect(screen.getByText("40%")).toBeVisible();
    },
  );

  it.each(["linear", "circular"] as const)(
    "%s sem valor é indeterminado: sem número para o leitor de tela nem porcentagem",
    (variant) => {
      render(<Progress label="Gerando relatório" variant={variant} showValue />);

      const bar = screen.getByRole("progressbar", { name: "Gerando relatório" });
      expect(bar).not.toHaveAttribute("aria-valuenow");
      expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    },
  );

  it("com o rótulo escondido, o nome continua acessível e a porcentagem segue à vista", () => {
    render(<Progress label="Enviando fatura.pdf" value={75} showValue hideLabel />);

    expect(screen.getByRole("progressbar", { name: "Enviando fatura.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "75",
    );
    expect(screen.getByText("75%")).toBeVisible();
  });
});
