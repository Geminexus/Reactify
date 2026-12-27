import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ButtonToggle } from "./button-toggle";
import { ChipGroup } from "../../content/chip/chip-group";

const periods = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
];

describe("seleção única em valor simples (single)", () => {
  it("ButtonToggle: value é o item marcado e o onValueChange recebe o valor, não a lista", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ButtonToggle
        single
        label="Período"
        items={periods}
        value="7"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("button", { name: "7 dias" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "30 dias" }));
    expect(onValueChange).toHaveBeenLastCalledWith("30");

    // Desmarcar o marcado entrega `undefined`.
    await user.click(screen.getByRole("button", { name: "7 dias" }));
    expect(onValueChange).toHaveBeenLastCalledWith(undefined);
  });

  it("ChipGroup: não controlado parte do defaultValue simples e null é nenhum marcado", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ChipGroup
        single
        label="Período"
        items={periods}
        defaultValue="30"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("button", { name: "30 dias" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "7 dias" }));
    expect(onValueChange).toHaveBeenLastCalledWith("7");

    rerender(<ChipGroup single label="Período" items={periods} value={null} />);
    expect(screen.getByRole("button", { name: "7 dias" })).toHaveAttribute("aria-pressed", "false");
  });
});
