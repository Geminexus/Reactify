import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ActionMenu } from "./action-menu";
import { KitProvider } from "../../../lib/kit-provider";

describe("ActionMenu", () => {
  it("leva a ação destrutiva para o fim e descreve o motivo da desabilitada", async () => {
    // O item desabilitado tem `pointer-events: none`; o clique forçado prova
    // que o próprio menu também não dispara a ação.
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onDownload = vi.fn();

    render(
      <ActionMenu
        actions={[
          { id: "delete", label: "Excluir cliente", destructive: true, onSelect: vi.fn() },
          { id: "duplicate", label: "Duplicar", onSelect: vi.fn() },
          {
            id: "download",
            label: "Baixar contrato",
            disabled: "Este cliente ainda não assinou contrato.",
            onSelect: onDownload,
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitem");
    expect(items).toHaveLength(3);
    ["Duplicar", "Baixar contrato", "Excluir cliente"].forEach((name, index) => {
      expect(items[index]).toHaveAccessibleName(name);
    });

    const download = within(menu).getByRole("menuitem", { name: "Baixar contrato" });
    expect(download).toHaveAccessibleDescription("Este cliente ainda não assinou contrato.");
    await user.click(download);
    expect(onDownload).not.toHaveBeenCalled();
  });

  it("sem ação visível não desenha o menu", () => {
    render(
      <ActionMenu
        actions={[{ id: "share", label: "Compartilhar", show: false, onSelect: vi.fn() }]}
      />,
    );

    expect(screen.queryByRole("button", { name: "Mais ações" })).not.toBeInTheDocument();
  });

  it("ação com href é um link de verdade, desenhado pelo KitProvider", async () => {
    const user = userEvent.setup();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a href={href} data-router="1" {...props}>
            {children}
          </a>
        )}
      >
        <ActionMenu
          actions={[
            { id: "open", label: "Abrir cliente", href: "/clientes/42" },
            { id: "duplicate", label: "Duplicar", onSelect: vi.fn() },
          ]}
        />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    const item = await screen.findByRole("menuitem", { name: "Abrir cliente" });
    expect(item).toHaveAttribute("href", "/clientes/42");
    expect(item).toHaveAttribute("data-router", "1");
  });
});
