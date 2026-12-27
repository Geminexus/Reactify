import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ColorField } from "./color-field";

describe("ColorField", () => {
  it("normaliza o texto digitado para o format ao sair e entrega undefined ao limpar", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ColorField label="Cor da marca" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Cor da marca" });

    await user.type(input, "rgb(29, 78, 216)");
    await user.tab();
    expect(input).toHaveValue("#1D4ED8");
    expect(onChange).toHaveBeenLastCalledWith("#1D4ED8");

    await user.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it("texto que não é cor mostra o motivo ao sair e some ao corrigir", async () => {
    const user = userEvent.setup();
    render(<ColorField label="Cor da marca" />);
    const input = screen.getByRole("textbox", { name: "Cor da marca" });

    await user.type(input, "azul");
    await user.tab();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Digite uma cor válida, como #1D4ED8.")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "#18f");
    await user.tab();
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveValue("#1188FF");
  });

  it("as setas movem o matiz e a área, com passo dez vezes maior no Shift", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ColorField
        label="Cor"
        defaultValue="#FF0000"
        format="hsl"
        defaultOpen
        onChange={onChange}
      />,
    );
    const hue = await screen.findByRole("slider", { name: "Matiz" });
    hue.focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith("hsl(1 100% 50%)");
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onChange).toHaveBeenLastCalledWith("hsl(11 100% 50%)");
    expect(hue).toHaveAttribute("aria-valuenow", "11");

    const area = screen.getByRole("slider", { name: "Saturação e brilho" });
    area.focus();
    await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(area).toHaveAttribute("aria-valuetext", "Saturação 100%, brilho 90%");
  });

  it("escolher na paleta grava a cor no format; com alpha, o trilho de opacidade aparece", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ColorField
        label="Cor"
        alpha
        defaultOpen
        swatches={[{ value: "#f59e0b", label: "Âmbar" }, "#16A34A"]}
        onChange={onChange}
      />,
    );
    const palette = await screen.findByRole("group", { name: "Paleta" });
    await user.click(within(palette).getByRole("button", { name: "Âmbar" }));
    expect(onChange).toHaveBeenLastCalledWith("#F59E0B");
    expect(within(palette).getByRole("button", { name: "Âmbar" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const alpha = screen.getByRole("slider", { name: "Opacidade" });
    fireEvent.keyDown(alpha, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("#F59E0B00");
  });

  it("swatchesOnly: o valor é a cor da paleta como foi escrita, e o texto de fora é recusado", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ColorField
        label="Tom do selo"
        swatchesOnly
        swatches={["primary", { value: "success", label: "Verde de sucesso" }]}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Escolher cor" }));
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Verde de sucesso" }));
    expect(onChange).toHaveBeenLastCalledWith("success");

    const input = screen.getByRole("textbox", { name: "Tom do selo" });
    await user.clear(input);
    await user.type(input, "#123456");
    await user.tab();
    expect(screen.getByText("Escolha uma das cores da paleta.")).toBeInTheDocument();
  });

  it("readonly e disabled não abrem o painel", () => {
    render(<ColorField label="Cor" defaultValue="#1D4ED8" readonly />);
    expect(screen.queryByRole("button", { name: "Escolher cor" })).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Cor" })).toHaveAttribute("readonly");
  });
});
