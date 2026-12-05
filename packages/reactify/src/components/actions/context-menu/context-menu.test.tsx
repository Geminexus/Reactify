import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ContextMenu } from "./context-menu";
import { KitProvider } from "../../../lib/kit-provider";

describe("ContextMenu", () => {
  it("clique direito abre e a ação roda", async () => {
    const user = userEvent.setup();
    const onDuplicate = vi.fn();
    render(
      <ContextMenu
        actions={[
          { id: "delete", label: "Excluir pedido", destructive: true, onSelect: vi.fn() },
          { id: "duplicate", label: "Duplicar pedido", onSelect: onDuplicate },
        ]}
      >
        <div>Pedido PED-1042</div>
      </ContextMenu>,
    );

    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitem");
    // A destrutiva vai para o fim, como no ActionMenu.
    expect(items.map((item) => item.textContent)).toEqual(["Duplicar pedido", "Excluir pedido"]);

    await user.click(within(menu).getByRole("menuitem", { name: "Duplicar pedido" }));
    expect(onDuplicate).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("ação com confirm confirma antes", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <KitProvider>
        <ContextMenu
          actions={[
            {
              id: "delete",
              label: "Excluir pedido",
              destructive: true,
              confirm: { title: "Excluir o pedido PED-1042?", confirmLabel: "Excluir pedido" },
              onSelect: onDelete,
            },
          ]}
        >
          <div>Pedido PED-1042</div>
        </ContextMenu>
      </KitProvider>,
    );

    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    await user.click(await screen.findByRole("menuitem", { name: "Excluir pedido" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Excluir o pedido PED-1042?" });
    // O menu fecha antes de a confirmação abrir.
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "Excluir pedido" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("Cancelar na confirmação não roda o onSelect", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <KitProvider>
        <ContextMenu
          actions={[
            {
              id: "delete",
              label: "Excluir pedido",
              destructive: true,
              confirm: { title: "Excluir o pedido PED-1042?" },
              onSelect: onDelete,
            },
          ]}
        >
          <div>Pedido PED-1042</div>
        </ContextMenu>
      </KitProvider>,
    );

    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    await user.click(await screen.findByRole("menuitem", { name: "Excluir pedido" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Excluir o pedido PED-1042?" });
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("disabled não abre", async () => {
    const user = userEvent.setup();
    const actions = [{ id: "duplicate", label: "Duplicar", onSelect: vi.fn() }];
    const area = <div>Pedido PED-1042</div>;
    const { rerender } = render(
      <ContextMenu disabled actions={actions}>
        {area}
      </ContextMenu>,
    );

    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    // Controle: o mesmo gesto, sem `disabled`, abre.
    rerender(<ContextMenu actions={actions}>{area}</ContextMenu>);
    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("o contextmenu do teclado (Shift+F10) na área focada abre o menu", async () => {
    render(
      <ContextMenu actions={[{ id: "duplicate", label: "Duplicar", onSelect: vi.fn() }]}>
        <div tabIndex={0}>Pedido PED-1042</div>
      </ContextMenu>,
    );

    const area = screen.getByText("Pedido PED-1042");
    area.focus();
    // O navegador traduz Shift+F10 e a tecla de menu num `contextmenu` no foco.
    fireEvent.contextMenu(area);
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });

  it("as partes são as do ActionMenu", async () => {
    const user = userEvent.setup();
    render(
      <ContextMenu
        classNames={{
          popup: "custom-popup",
          item: "custom-item",
          icon: "custom-icon",
          reason: "custom-reason",
          separator: "custom-separator",
        }}
        actions={[
          {
            id: "share",
            label: "Compartilhar",
            icon: <svg aria-hidden />,
            disabled: "Só o setor jurídico compartilha.",
            onSelect: vi.fn(),
          },
          { id: "delete", label: "Excluir", destructive: true, onSelect: vi.fn() },
        ]}
      >
        <div>Pedido PED-1042</div>
      </ContextMenu>,
    );

    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveClass("custom-popup");
    within(menu)
      .getAllByRole("menuitem")
      .forEach((item) => expect(item).toHaveClass("custom-item"));
    expect(screen.getByText("Só o setor jurídico compartilha.")).toHaveClass("custom-reason");
    expect(within(menu).getByRole("separator")).toHaveClass("custom-separator");
    expect(menu.querySelector(".custom-icon")).not.toBeNull();
  });
});
