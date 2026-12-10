import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ActionMenu, type ActionConfig } from "./action-menu";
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

  it("ação com confirm só roda o onSelect depois de confirmar", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <KitProvider>
        <ActionMenu
          actions={[
            {
              id: "delete",
              label: "Excluir fatura",
              destructive: true,
              confirm: { title: "Excluir a fatura FT-1042?", confirmLabel: "Excluir fatura" },
              onSelect: onDelete,
            },
          ]}
        />
      </KitProvider>,
    );

    // Cancelar não roda a ação.
    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Excluir fatura" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Excluir a fatura FT-1042?" });
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(onDelete).not.toHaveBeenCalled();

    // Confirmar roda, uma vez.
    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Excluir fatura" }));
    const again = await screen.findByRole("alertdialog", { name: "Excluir a fatura FT-1042?" });
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(within(again).getByRole("button", { name: "Excluir fatura" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("sem confirmLabel, o botão de confirmar se chama como a ação", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <KitProvider>
        <ActionMenu
          actions={[
            {
              id: "delete",
              label: "Excluir pedido",
              destructive: true,
              confirm: { title: "Excluir o pedido #1042?" },
              onSelect: onDelete,
            },
          ]}
        />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Excluir pedido" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Excluir o pedido #1042?" });
    await user.click(within(dialog).getByRole("button", { name: "Excluir pedido" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("com rótulo em nó, o botão de confirmar se chama pelo textValue", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <KitProvider>
        <ActionMenu
          actions={[
            {
              id: "delete",
              label: (
                <>
                  Excluir <strong>pedido</strong>
                </>
              ),
              textValue: "Excluir pedido",
              destructive: true,
              confirm: { title: "Excluir o pedido #1042?" },
              onSelect: onDelete,
            },
          ]}
        />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Excluir pedido" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Excluir o pedido #1042?" });
    await user.click(within(dialog).getByRole("button", { name: "Excluir pedido" }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("rótulo em nó com textValue: o nome acessível é o textValue, sem o selo", async () => {
    const user = userEvent.setup();
    render(
      <ActionMenu
        actions={[
          {
            id: "export",
            label: (
              <>
                Exportar <span>novo</span>
              </>
            ),
            textValue: "Exportar",
            onSelect: vi.fn(),
          },
          {
            id: "invoice",
            label: (
              <>
                Ver fatura <span>novo</span>
              </>
            ),
            textValue: "Ver fatura",
            href: "/faturas/42",
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    expect(await screen.findByRole("menuitem", { name: "Exportar" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Ver fatura" })).toBeInTheDocument();
  });

  it("rótulo em nó sem textValue, com confirm: o botão usa o padrão das mensagens e avisa", async () => {
    const user = userEvent.setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitProvider>
        <ActionMenu
          actions={[
            {
              id: "archive",
              label: (
                <>
                  Arquivar <span>pedido</span>
                </>
              ),
              confirm: { title: "Arquivar o pedido #1042?" },
              onSelect: vi.fn(),
            },
          ]}
        />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Arquivar pedido" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Arquivar o pedido #1042?" });
    expect(within(dialog).getByRole("button", { name: "Sim" })).toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("ActionConfig.confirm: rótulo que não é texto pede `textValue`"),
    );
    error.mockRestore();
  });

  it("itemProps põe atributos no item e o clique do app roda depois do onSelect", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    render(
      <ActionMenu
        actions={[
          { id: "duplicate", label: "Duplicar", onSelect: () => calls.push("onSelect") },
          { id: "export", label: "Exportar", disabled: "Sem dados", onSelect: vi.fn() },
        ]}
        itemProps={(action, { disabled }) => ({
          "data-testid": `acao-${action.id}`,
          "data-disabled": "app",
          className: disabled ? "acao-off" : "acao-on",
          onClick: () => calls.push("app"),
        })}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    const item = await screen.findByTestId("acao-duplicate");
    expect(item).toHaveClass("acao-on");
    // O estado do item é do kit: o `data-disabled` do app não chega.
    expect(item).not.toHaveAttribute("data-disabled");
    expect(screen.getByTestId("acao-export")).toHaveClass("acao-off");
    await user.click(item);
    expect(calls).toEqual(["onSelect", "app"]);
  });

  it("ação em andamento fica ocupada e desabilitada", async () => {
    const user = userEvent.setup();
    render(
      <ActionMenu
        actions={[{ id: "export", label: "Exportar CSV", loading: true, onSelect: vi.fn() }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    const item = await screen.findByRole("menuitem", { name: "Exportar CSV" });
    expect(item).toHaveAttribute("aria-busy", "true");
    expect(item).toHaveAttribute("aria-disabled", "true");
  });

  it("ação com href e confirm avisa em dev e segue o link sem perguntar", async () => {
    const user = userEvent.setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onSelect = vi.fn();
    // Fora do tipo de propósito: em JS, a combinação chega.
    const action = {
      id: "open",
      label: "Abrir fatura",
      href: "#fatura",
      confirm: { title: "Abrir?", confirmLabel: "Abrir" },
      onSelect,
    } as unknown as ActionConfig;
    render(
      <KitProvider>
        <ActionMenu actions={[action]} />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Abrir fatura" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("ação com href não aceita confirm"));
    error.mockRestore();
  });

  it("ação com dialog abre o Dialog do kit, e o close() do conteúdo o fecha", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <KitProvider>
        <ActionMenu
          actions={[
            {
              id: "new",
              label: "Nova entrega",
              dialog: {
                title: "Nova entrega",
                description: "Agende a coleta do pedido.",
                onOpenChange,
                children: ({ close }) => (
                  <button type="button" onClick={close}>
                    Agendar
                  </button>
                ),
              },
            },
          ]}
        />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Nova entrega" }));
    const dialog = await screen.findByRole("dialog", { name: "Nova entrega" });
    expect(dialog).toHaveAccessibleDescription("Agende a coleta do pedido.");

    await user.click(within(dialog).getByRole("button", { name: "Agendar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("trigger livre abre o menu", async () => {
    const user = userEvent.setup();
    const onCsv = vi.fn();
    render(
      <ActionMenu
        trigger={<button type="button">Exportar ▾</button>}
        actions={[
          { id: "csv", label: "Exportar CSV", onSelect: onCsv },
          { id: "pdf", label: "Exportar PDF", onSelect: vi.fn() },
        ]}
      />,
    );

    expect(screen.queryByRole("button", { name: "Mais ações" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Exportar ▾" }));
    await user.click(await screen.findByRole("menuitem", { name: "Exportar CSV" }));
    expect(onCsv).toHaveBeenCalledTimes(1);
  });

  it("props nativas vão ao ativador", () => {
    const actions = [{ id: "duplicate", label: "Duplicar", onSelect: vi.fn() }];
    const { unmount } = render(
      <ActionMenu actions={actions} id="menu-pedido" data-row="PED-1042" />,
    );
    const ellipsis = screen.getByRole("button", { name: "Mais ações" });
    expect(ellipsis).toHaveAttribute("id", "menu-pedido");
    expect(ellipsis).toHaveAttribute("data-row", "PED-1042");
    unmount();

    render(
      <ActionMenu
        actions={actions}
        trigger={<button type="button">Exportar ▾</button>}
        id="menu-exportar"
        data-row="PED-1042"
      />,
    );
    const free = screen.getByRole("button", { name: "Exportar ▾" });
    expect(free).toHaveAttribute("id", "menu-exportar");
    expect(free).toHaveAttribute("data-row", "PED-1042");
  });

  it("label vira o nome de um trigger só de ícone", () => {
    render(
      <ActionMenu
        label="Exportar pedidos"
        trigger={
          <button type="button">
            <svg aria-hidden />
          </button>
        }
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar pedidos" })).toBeInTheDocument();
  });

  // O `warnOnce` avisa uma vez por mensagem no arquivo inteiro: o teste que
  // prova o aviso do `label` ignorado vem antes dos outros que o provocam.
  it("num trigger com texto visível, o nome é o texto e o label avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ActionMenu
        label="Ações dos pedidos"
        trigger={<button type="button">Exportar ▾</button>}
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar ▾" })).toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("o `label` fica de fora"));
    error.mockRestore();
  });

  it("aria-label do próprio trigger vence o label", () => {
    // O `label` ignorado avisa (provado acima); aqui o aviso só fica mudo.
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ActionMenu
        label="Ações"
        trigger={
          <button type="button" aria-label="Exportar pedidos">
            <svg aria-hidden />
          </button>
        }
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar pedidos" })).toBeInTheDocument();
    error.mockRestore();
  });

  // O aviso de ativador sem nome também sai uma vez só: os testes que provam a
  // ausência dele vêm antes do que o provoca.
  it("trigger nomeado por img alt ou por title não avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const actions = [{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }];
    render(
      <>
        <ActionMenu
          actions={actions}
          trigger={
            <button type="button">
              <img alt="Conta de Ana Ribeiro" src="data:," />
            </button>
          }
        />
        <ActionMenu
          actions={actions}
          trigger={
            <button type="button" title="Exportar pedidos">
              <svg aria-hidden />
            </button>
          }
        />
      </>,
    );

    expect(error).not.toHaveBeenCalledWith(expect.stringContaining("não tem nome acessível"));
    error.mockRestore();
  });

  it("label vence o aria-label do ActionMenu, com e sem trigger", () => {
    const actions = [{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }];
    render(
      <>
        <ActionMenu actions={actions} label="Ações do pedido" aria-label="Outro nome" />
        <ActionMenu
          actions={actions}
          label="Exportar pedidos"
          aria-label="Outro nome"
          trigger={
            <button type="button">
              <svg aria-hidden />
            </button>
          }
        />
      </>,
    );

    expect(screen.getByRole("button", { name: "Ações do pedido" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exportar pedidos" })).toBeInTheDocument();
  });

  it("o ref do app chega ao trigger e liga uma vez só", () => {
    const ref = vi.fn();
    const props = {
      ref,
      actions: [{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }],
    };
    const { rerender } = render(
      <ActionMenu {...props} trigger={<button type="button">Exportar ▾</button>} />,
    );
    rerender(<ActionMenu {...props} trigger={<button type="button">Exportar ▾</button>} />);

    expect(ref).toHaveBeenCalledTimes(1);
    expect(ref).toHaveBeenCalledWith(screen.getByRole("button", { name: "Exportar ▾" }));
  });

  it("trigger sem nome acessível avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ActionMenu
        trigger={
          <button type="button">
            <svg aria-hidden />
          </button>
        }
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />,
    );

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("ActionMenu: o `trigger` não tem nome acessível"),
    );
    error.mockRestore();
  });

  it("handlers do trigger e do ActionMenu rodam os dois", async () => {
    const user = userEvent.setup();
    const onTriggerFocus = vi.fn();
    const onMenuFocus = vi.fn();
    render(
      <ActionMenu
        onFocus={onMenuFocus}
        trigger={
          <button type="button" onFocus={onTriggerFocus}>
            Exportar ▾
          </button>
        }
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Exportar ▾" })).toHaveFocus();
    expect(onTriggerFocus).toHaveBeenCalledTimes(1);
    expect(onMenuFocus).toHaveBeenCalledTimes(1);
  });

  it("com trigger, variant, color e disabled não vão ao elemento e avisam", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ActionMenu
        variant="flat"
        color="primary"
        disabled="Sem pedidos para exportar"
        trigger={<button type="button">Exportar ▾</button>}
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Exportar ▾" });
    expect(trigger).not.toHaveAttribute("variant");
    expect(trigger).not.toHaveAttribute("color");
    expect(trigger).not.toHaveAttribute("disabled");
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("ActionMenu: `variant`, `color` e `disabled`"),
    );
    error.mockRestore();
  });

  it("props de botão-link não cabem no ActionMenu", () => {
    const menu = (
      <ActionMenu
        // @ts-expect-error o ativador abre o menu: não navega.
        href="/pedidos"
        actions={[{ id: "csv", label: "Exportar CSV", onSelect: vi.fn() }]}
      />
    );
    expect(menu).toBeDefined();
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
