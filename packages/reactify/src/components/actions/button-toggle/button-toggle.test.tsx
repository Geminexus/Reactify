import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ButtonToggle } from "./button-toggle";

describe("ButtonToggle", () => {
  it("iconOnly usa o label como nome", () => {
    render(
      <ButtonToggle
        label="Exibição"
        iconOnly
        defaultValue={["lista"]}
        items={[
          { value: "lista", label: "Lista", icon: <svg /> },
          { value: "grade", label: "Grade", icon: <svg /> },
        ]}
      />,
    );

    expect(screen.getByRole("group", { name: "Exibição" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lista" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Grade" })).toHaveAttribute("aria-pressed", "false");
  });

  it("item desabilitado com motivo descreve o motivo", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ButtonToggle
        label="Período"
        defaultValue={["30"]}
        onValueChange={onValueChange}
        items={[
          { value: "30", label: "30 dias" },
          { value: "365", label: "12 meses", disabled: "Disponível no plano anual" },
        ]}
      />,
    );
    const year = screen.getByRole("button", { name: "12 meses" });

    expect(year).toHaveAccessibleDescription("Disponível no plano anual");
    expect(year).toHaveAttribute("aria-disabled", "true");

    await user.click(year);

    expect(year).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
