import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ActionMenu } from "./action-menu";
import { KitDefaults } from "../../../lib/kit-defaults";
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

describe("ActionMenu customização", () => {
  it("classNames.item chega em cada item do menu aberto", async () => {
    const user = userEvent.setup();
    render(
      <ActionMenu
        className="custom-trigger"
        classNames={{ item: "custom-item", popup: "custom-popup" }}
        actions={[
          { id: "duplicate", label: "Duplicar", onSelect: vi.fn() },
          { id: "archive", label: "Arquivar", onSelect: vi.fn() },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Mais ações" });
    expect(trigger).toHaveClass("custom-trigger");
    await user.click(trigger);
    const items = await screen.findAllByRole("menuitem");
    expect(items).toHaveLength(2);
    items.forEach((item) => expect(item).toHaveClass("custom-item"));
    expect(screen.getByRole("menu")).toHaveClass("custom-popup");
  });

  it("classNames.reason chega no motivo da ação desabilitada", async () => {
    const user = userEvent.setup();
    render(
      <ActionMenu
        classNames={{ reason: "custom-reason" }}
        actions={[{ id: "pay", label: "Pagar", disabled: "Fatura já paga.", onSelect: vi.fn() }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    expect(await screen.findByText("Fatura já paga.")).toHaveClass("custom-reason");
  });
});

describe("ActionMenu e os padrões do Button", () => {
  it("defaults.Button.className chega ao botão de reticências", () => {
    render(
      <KitDefaults value={{ Button: { className: "custom-button-defaults" } }}>
        <ActionMenu
          className="custom-trigger"
          actions={[{ id: "duplicate", label: "Duplicar", onSelect: vi.fn() }]}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("button", { name: "Mais ações" })).toHaveClass(
      "custom-button-defaults",
      "custom-trigger",
    );
  });
});
