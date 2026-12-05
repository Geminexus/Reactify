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

  it("setas chegam ao item com motivo e Tab sai do grupo", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ButtonToggle
          label="Exibição"
          iconOnly
          defaultValue={["lista"]}
          items={[
            { value: "lista", label: "Lista", icon: <svg /> },
            { value: "mapa", label: "Mapa", icon: <svg />, disabled: "Sem endereço cadastrado" },
          ]}
        />
        <button type="button">Exportar</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Lista" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Mapa" })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Exportar" })).toHaveFocus();
  });

  it("mandatory sem valor inicial avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonToggle
        label="Ordem dos pedidos"
        mandatory
        items={[
          { value: "recentes", label: "Recentes" },
          { value: "antigos", label: "Antigos" },
        ]}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("ButtonToggle.value"));
    error.mockRestore();
  });

  it("valor fora dos items avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonToggle
        label="Período das entregas"
        defaultValue={["60"]}
        items={[
          { value: "7", label: "7 dias" },
          { value: "30", label: "30 dias" },
        ]}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining('"60"'));
    error.mockRestore();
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

    expect(year).toHaveAccessibleDescription("Indisponível: Disponível no plano anual");

    await user.click(year);

    expect(year).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("setas e End passam pelo item com motivo na ponta do grupo", async () => {
    const user = userEvent.setup();
    render(
      <ButtonToggle
        label="Período"
        defaultValue={["7"]}
        items={[
          { value: "7", label: "7 dias" },
          { value: "30", label: "30 dias" },
          { value: "365", label: "12 meses", disabled: "Disponível no plano anual" },
        ]}
      />,
    );
    const first = screen.getByRole("button", { name: "7 dias" });
    const last = screen.getByRole("button", { name: "12 meses" });

    await user.tab();
    await user.keyboard("{End}");
    expect(last).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(first).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(last).toHaveFocus();

    await user.keyboard("{End}");
    expect(last).toHaveFocus();
  });
});
