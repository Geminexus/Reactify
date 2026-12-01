import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Stepper, stepStatuses } from "./stepper";

const steps = [
  { id: "model", label: "Modelo" },
  { id: "tools", label: "Capacidades" },
  { id: "review", label: "Revisão" },
];

describe("Stepper", () => {
  it("marca anteriores como concluídas e a atual como etapa corrente", () => {
    expect(stepStatuses(steps, "tools")).toEqual(["done", "current", "upcoming"]);

    render(<Stepper steps={steps} current="tools" />);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Capacidades");
    expect(screen.getByText(/Modelo/)).toHaveTextContent("(concluída)");
  });

  it("etapa atual desconhecida falha explícito", () => {
    expect(() => stepStatuses(steps, "nada")).toThrow(/nada/);
  });
});
