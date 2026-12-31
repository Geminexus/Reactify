import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

// O menu carrega sob demanda? Estático aqui, para o `findBy` não esperar a
// primeira transformação do módulo.
import "../action-menu/action-menu";
import { SplitButton } from "./split-button";

function setup(props: Partial<Parameters<typeof SplitButton>[0]> = {}) {
  const onSave = vi.fn();
  const onSaveAndNew = vi.fn();
  render(
    <SplitButton
      onClick={onSave}
      actions={[
        { id: "novo", label: "Salvar e novo", onSelect: onSaveAndNew },
        { id: "rascunho", label: "Salvar como rascunho", onSelect: () => {} },
      ]}
      {...props}
    >
      Salvar
    </SplitButton>,
  );
  return { onSave, onSaveAndNew };
}

describe("SplitButton", () => {
  it("o botão roda a ação principal e a seta tem nome próprio e diz que abre um menu", async () => {
    const { onSave } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    const toggle = screen.getByRole("button", { name: "Mais opções de Salvar" });
    expect(toggle).toHaveAttribute("aria-haspopup", "menu");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("pelo teclado: Tab chega à seta, Enter abre o menu e a escolha roda a ação", async () => {
    const { onSave, onSaveAndNew } = setup();
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveFocus();
    await user.tab();
    const toggle = screen.getByRole("button", { name: "Mais opções de Salvar" });
    expect(toggle).toHaveFocus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(within(menu).getByRole("menuitem", { name: "Salvar e novo" }));
    expect(onSaveAndNew).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("em andamento, o botão segue com o mesmo nome e a seta fica bloqueada", () => {
    setup({ loading: true });
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Mais opções de Salvar" })).toBeDisabled();
  });

  it("com motivo, o botão o descreve e a seta fica bloqueada", () => {
    setup({ disabled: "Preencha o cliente" });
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAccessibleDescription(
      /Preencha o cliente/,
    );
    expect(screen.getByRole("button", { name: "Mais opções de Salvar" })).toBeDisabled();
  });

  it("sem ação à vista, sobra só o botão", () => {
    setup({ actions: [{ id: "novo", label: "Salvar e novo", onSelect: () => {}, show: false }] });
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
