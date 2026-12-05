import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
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

  it("disabled não abre", async () => {
    const user = userEvent.setup();
    render(
      <ContextMenu disabled actions={[{ id: "duplicate", label: "Duplicar", onSelect: vi.fn() }]}>
        <div>Pedido PED-1042</div>
      </ContextMenu>,
    );

    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("Pedido PED-1042") });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
