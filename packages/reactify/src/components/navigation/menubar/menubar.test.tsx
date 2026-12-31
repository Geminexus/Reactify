import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Menubar, type MenubarMenuConfig } from "./menubar";

function setup(collapsed = false) {
  const onNew = vi.fn();
  const onUndo = vi.fn();
  const onSidebar = vi.fn();
  const menus: MenubarMenuConfig[] = [
    {
      id: "arquivo",
      label: "Arquivo",
      actions: [
        { id: "novo", label: "Novo pedido", shortcut: "mod+n", onSelect: onNew },
        { type: "separator", id: "fio" },
        {
          type: "submenu",
          id: "exportar",
          label: "Exportar",
          actions: [{ id: "csv", label: "Planilha CSV", onSelect: () => {} }],
        },
        // Fio no fim: não sobra na tela.
        { type: "separator", id: "fio-do-fim" },
        { id: "oculta", label: "Só para gestores", show: false, onSelect: () => {} },
      ],
    },
    {
      id: "editar",
      label: "Editar",
      actions: [{ id: "desfazer", label: "Desfazer", onSelect: onUndo }],
    },
    {
      id: "exibir",
      label: "Exibir",
      actions: [
        {
          type: "checkbox",
          id: "lateral",
          label: "Barra lateral",
          shortcut: "mod+b",
          defaultChecked: true,
          onCheckedChange: onSidebar,
        },
      ],
    },
    // Sem item à vista: o menu não aparece.
    { id: "vazio", label: "Ajuda", actions: [] },
  ];
  render(<Menubar collapsed={collapsed} menus={menus} />);
  return { onNew, onUndo, onSidebar };
}

describe("Menubar", () => {
  it("é uma barra de menus com nome, e o menu sem item à vista não aparece", () => {
    setup();
    expect(screen.getByRole("menubar", { name: "Barra de menus" })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Arquivo",
      "Editar",
      "Exibir",
    ]);
  });

  it("pelo teclado: uma parada de Tab, as setas andam entre os menus e a escolha roda a ação", async () => {
    const { onUndo } = setup();
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByRole("menuitem", { name: "Arquivo" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "Editar" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    const undo = await screen.findByRole("menuitem", { name: "Desfazer" });
    await user.click(undo);
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("o menu mostra o atalho, guarda o submenu e não deixa fio sobrando", async () => {
    const { onNew } = setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole("menuitem", { name: "Arquivo" }));
    const item = await screen.findByRole("menuitem", { name: "Novo pedido" });
    // O atalho fica à vista, fora do nome do item.
    expect(item).toHaveTextContent("N");
    expect(screen.getByRole("menuitem", { name: "Exportar" })).toHaveAttribute(
      "aria-haspopup",
      "menu",
    );
    expect(screen.getAllByRole("separator")).toHaveLength(1);
    expect(screen.queryByRole("menuitem", { name: "Só para gestores" })).not.toBeInTheDocument();
    await user.click(item);
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it("o item de ligar e desligar avisa a troca e mantém o menu aberto", async () => {
    const { onSidebar } = setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole("menuitem", { name: "Exibir" }));
    const toggle = await screen.findByRole("menuitemcheckbox", { name: "Barra lateral" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.click(toggle);
    expect(onSidebar).toHaveBeenCalledWith(false, expect.anything());
    expect(screen.getByRole("menuitemcheckbox", { name: "Barra lateral" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("recolhida, vira um botão só e cada menu, um submenu dele", async () => {
    setup(true);
    const user = userEvent.setup();
    expect(screen.queryByRole("menubar")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Menu" }));
    const names = (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
    expect(names).toEqual(["Arquivo", "Editar", "Exibir"]);
  });
});
