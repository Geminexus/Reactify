import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Meter } from "./meter";

const thresholds = [
  { from: 0, color: "success" },
  { from: 70, color: "warning" },
  { from: 90, color: "danger" },
] as const;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Meter", () => {
  it("é um medidor com nome, escala e a porcentagem como texto do valor", () => {
    render(<Meter label="Armazenamento usado" value={72} />);
    const meter = screen.getByRole("meter", { name: "Armazenamento usado" });
    expect(meter).toHaveAttribute("aria-valuenow", "72");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(meter).toHaveAttribute("aria-valuetext", "72%");
    expect(screen.getByText("72%")).toBeInTheDocument();
  });

  it("a porcentagem sai da escala de `min` a `max`, e o `formatValue` troca o texto", () => {
    const { rerender } = render(<Meter label="Temperatura" value={30} min={20} max={40} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "50%");
    rerender(
      <Meter
        label="Armazenamento usado"
        value={38}
        max={50}
        formatValue={(value, max) => `${value} de ${max} GB`}
      />,
    );
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "38 de 50 GB");
    expect(screen.getByText("38 de 50 GB")).toBeInTheDocument();
  });

  it("a faixa em vigor é a última que o valor alcançou", () => {
    const { rerender } = render(<Meter label="Disco" value={69} thresholds={thresholds} />);
    expect(screen.getByRole("meter")).toHaveAttribute("data-threshold", "0");
    rerender(<Meter label="Disco" value={70} thresholds={thresholds} />);
    expect(screen.getByRole("meter")).toHaveAttribute("data-threshold", "1");
    rerender(<Meter label="Disco" value={96} thresholds={thresholds} />);
    expect(screen.getByRole("meter")).toHaveAttribute("data-threshold", "2");
    expect(screen.getByRole("meter").style.getPropertyValue("--meter-color")).toBe(
      "var(--state-danger-solid)",
    );
  });

  it("valor fora da escala é limitado, com aviso em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Meter label="Estoque" value={140} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("fora da escala"));
  });

  it("no arco, o conteúdo do centro troca o texto à vista e o leitor de tela segue com o valor", () => {
    render(
      <Meter
        type="gauge"
        label="Nota média"
        value={4}
        max={5}
        formatValue={(value) => `${value} de 5`}
      >
        <strong>4,0</strong>
      </Meter>,
    );
    const meter = screen.getByRole("meter", { name: "Nota média" });
    expect(meter).toHaveAttribute("aria-valuetext", "4 de 5");
    expect(screen.getByText("4,0")).toBeInTheDocument();
    expect(screen.queryByText("4 de 5")).not.toBeInTheDocument();
  });
});
