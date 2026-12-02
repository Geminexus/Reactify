import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Stepper, stepStatuses } from "./stepper";

const steps = [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento" },
];

describe("Stepper", () => {
  it("marca anteriores como concluídas e a atual como etapa corrente", () => {
    expect(stepStatuses(steps, "shipping")).toEqual(["done", "current", "upcoming"]);

    render(<Stepper steps={steps} current="shipping" />);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Entrega");
    expect(screen.getByText(/Carrinho/)).toHaveTextContent("(concluída)");
  });

  it("etapa atual desconhecida falha explícito", () => {
    expect(() => stepStatuses(steps, "nada")).toThrow(/nada/);
  });

  it("com clickable, clicar num passo anterior ou posterior chama onStepChange com o id dele", async () => {
    const onStepChange = vi.fn();
    render(<Stepper steps={steps} current="shipping" clickable onStepChange={onStepChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(onStepChange).toHaveBeenLastCalledWith("cart");

    await userEvent.click(screen.getByRole("button", { name: /Pagamento/ }));
    expect(onStepChange).toHaveBeenLastCalledWith("payment");
  });

  it("com clickable, clicar na etapa atual não chama onStepChange", async () => {
    const onStepChange = vi.fn();
    render(<Stepper steps={steps} current="shipping" clickable onStepChange={onStepChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Entrega/ }));
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it("sem clickable, nenhum passo é botão", () => {
    render(<Stepper steps={steps} current="shipping" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
