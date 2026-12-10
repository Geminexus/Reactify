import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createContext, useContext, useState } from "react";
import { renderToString } from "react-dom/server";

import { ActionBar } from "./action-bar";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import type { ActionConfig } from "../action-menu/action-menu";

/**
 * A barra decide o que fica à vista e o que vai para "Mais ações" pela própria
 * largura (`overflowBelow`). O jsdom não faz layout: o dublê de
 * `ResizeObserver` entrega, ao observar, a largura pedida.
 */
function stubBarWidth(width: number) {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      callback: ResizeObserverCallback;
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }
      observe(target: Element) {
        this.callback(
          [{ target, contentRect: { width } } as unknown as ResizeObserverEntry],
          this as unknown as ResizeObserver,
        );
      }
      unobserve() {}
      disconnect() {}
    },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

function buildActions() {
  const onSelect = {
    invoice: vi.fn(),
    duplicate: vi.fn(),
    export: vi.fn(),
    history: vi.fn(),
    archive: vi.fn(),
  };
  const primary: ActionConfig = {
    id: "invoice",
    label: "Faturar pedido",
    onSelect: onSelect.invoice,
  };
  const actions: ActionConfig[] = [
    { id: "duplicate", label: "Duplicar", onSelect: onSelect.duplicate },
    { id: "export", label: "Exportar itens", onSelect: onSelect.export },
    { id: "history", label: "Ver entregas", onSelect: onSelect.history },
    { id: "archive", label: "Arquivar", onSelect: onSelect.archive },
    { id: "share", label: "Compartilhar", onSelect: vi.fn(), show: false },
  ];
  return { primary, actions, onSelect };
}

describe("ActionBar", () => {
  it("com a barra mais estreita que overflowBelow, mostra só a primária e leva as demais para Mais ações", async () => {
    stubBarWidth(390);
    const user = userEvent.setup();
    const { primary, actions, onSelect } = buildActions();

    render(<ActionBar primaryAction={primary} actions={actions} overflowBelow={640} />);

    expect(screen.getByRole("button", { name: "Faturar pedido" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Duplicar" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Duplicar",
      "Exportar itens",
      "Ver entregas",
      "Arquivar",
    ]);
    expect(within(menu).queryByRole("menuitem", { name: "Compartilhar" })).not.toBeInTheDocument();

    await user.click(within(menu).getByRole("menuitem", { name: "Exportar itens" }));
    expect(onSelect.export).toHaveBeenCalledTimes(1);
  });

  it("com a barra mais larga que overflowBelow, mostra as ações na barra, sem Mais ações", () => {
    stubBarWidth(1280);
    const { primary, actions } = buildActions();

    render(<ActionBar primaryAction={primary} actions={actions} overflowBelow={640} />);

    for (const name of [
      "Faturar pedido",
      "Duplicar",
      "Exportar itens",
      "Ver entregas",
      "Arquivar",
    ]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "Compartilhar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mais ações" })).not.toBeInTheDocument();
  });

  it("ação desabilitada com motivo não dispara e descreve o motivo", async () => {
    stubBarWidth(1280);
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ActionBar
        primaryAction={{
          id: "invoice",
          label: "Faturar pedido",
          onSelect,
          disabled: "Cadastre o endereço de cobrança antes de faturar.",
        }}
        actions={[]}
      />,
    );

    const button = screen.getByRole("button", { name: "Faturar pedido" });
    expect(button).toHaveAccessibleDescription("Cadastre o endereço de cobrança antes de faturar.");
    await user.click(button);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("ação com href vira link na barra", () => {
    render(
      <ActionBar
        primaryAction={{ id: "new", label: "Criar pedido", onSelect: vi.fn() }}
        actions={[{ id: "deliveries", label: "Ver entregas", href: "/entregas" }]}
      />,
    );

    expect(screen.getByRole("link", { name: "Ver entregas" })).toHaveAttribute("href", "/entregas");
  });

  it("primária loading fica desabilitada com o indicador", async () => {
    stubBarWidth(1280);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onSelect = vi.fn();

    render(
      <ActionBar primaryAction={{ id: "send", label: "Enviar fatura", loading: true, onSelect }} />,
    );

    const button = screen.getByRole("button", { name: "Enviar fatura" });
    // Carregando continua focável: desabilitado por `aria-disabled`.
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("sem overflowBelow recolhe abaixo de 360", () => {
    stubBarWidth(359);
    const { primary, actions } = buildActions();

    const { unmount } = render(<ActionBar primaryAction={primary} actions={actions} />);
    expect(screen.queryByRole("button", { name: "Duplicar" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mais ações" })).toBeInTheDocument();
    unmount();

    // `false` nunca recolhe.
    render(<ActionBar primaryAction={primary} actions={actions} overflowBelow={false} />);
    expect(screen.getByRole("button", { name: "Duplicar" })).toBeInTheDocument();
  });

  it("children fica no início e as ações no fim", () => {
    stubBarWidth(1280);
    const { primary, actions } = buildActions();

    render(
      <ActionBar aria-label="Ações da seleção" primaryAction={primary} actions={actions}>
        3 selecionados
      </ActionBar>,
    );

    const bar = screen.getByRole("group", { name: "Ações da seleção" });
    const start = within(bar).getByText("3 selecionados");
    const primaryButton = within(bar).getByRole("button", { name: "Faturar pedido" });
    const firstAction = within(bar).getByRole("button", { name: "Duplicar" });
    expect(
      start.compareDocumentPosition(firstAction) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      firstAction.compareDocumentPosition(primaryButton) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("link com confirm segue sem perguntar, como no menu e na paleta", async () => {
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
        <ActionBar primaryAction={action} />
      </KitProvider>,
    );

    await user.click(screen.getByRole("link", { name: "Abrir fatura" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("ação com href não aceita confirm"));
    error.mockRestore();
  });

  it("o dialog da ação segue o estado do app depois de aberto e lê o contexto do app", async () => {
    stubBarWidth(1280);
    const user = userEvent.setup();
    const Store = createContext("");
    function StoreName() {
      return <p>Loja: {useContext(Store)}</p>;
    }
    function Screen() {
      const [saving, setSaving] = useState(false);
      return (
        <Store.Provider value="Centro">
          <ActionBar
            primaryAction={{
              id: "new",
              label: "Novo cliente",
              dialog: {
                title: "Novo cliente",
                loading: saving,
                children: (
                  <>
                    <StoreName />
                    <button type="button" onClick={() => setSaving(true)}>
                      Salvar
                    </button>
                  </>
                ),
              },
            }}
          />
        </Store.Provider>
      );
    }
    render(
      <KitProvider>
        <Screen />
      </KitProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Novo cliente" }));
    const dialog = await screen.findByRole("dialog", { name: "Novo cliente" });
    expect(within(dialog).getByText("Loja: Centro")).toBeInTheDocument();
    expect(dialog).not.toHaveAttribute("aria-busy");
    await user.click(within(dialog).getByRole("button", { name: "Salvar" }));
    expect(dialog).toHaveAttribute("aria-busy", "true");
  });

  it("como barra, repassa as props nativas e recolhe pela própria largura", async () => {
    stubBarWidth(320);
    const user = userEvent.setup();
    const onExport = vi.fn();

    render(
      <ActionBar
        variant="bar"
        aria-label="Ferramentas da lista de pedidos"
        primaryAction={{ id: "new", label: "Novo pedido", onSelect: vi.fn() }}
        actions={[
          { id: "import", label: "Importar planilha", onSelect: vi.fn() },
          { id: "export", label: "Exportar CSV", onSelect: onExport },
        ]}
        overflowBelow={480}
      />,
    );

    const toolbar = screen.getByRole("group", { name: "Ferramentas da lista de pedidos" });
    expect(within(toolbar).getByRole("button", { name: "Novo pedido" })).toBeInTheDocument();
    expect(
      within(toolbar).queryByRole("button", { name: "Importar planilha" }),
    ).not.toBeInTheDocument();

    await user.click(within(toolbar).getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Exportar CSV" }));
    expect(onExport).toHaveBeenCalledTimes(1);
  });
});

describe("ActionBar recolher por ação", () => {
  it("destrutiva com overflow never segue no menu e avisa como deixá-la à vista", async () => {
    stubBarWidth(1280);
    const user = userEvent.setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ActionBar
        primaryAction={{ id: "send", label: "Enviar fatura", onSelect: vi.fn() }}
        actions={[
          { id: "print", label: "Imprimir", overflow: "never", onSelect: vi.fn() },
          {
            id: "cancel-order",
            label: "Cancelar pedido",
            destructive: true,
            overflow: "never",
            onSelect: vi.fn(),
          },
        ]}
      />,
    );

    expect(screen.getByRole("button", { name: "Imprimir" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancelar pedido" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    expect(await screen.findByRole("menuitem", { name: "Cancelar pedido" })).toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("(cancel-order)"));
    expect(error).toHaveBeenCalledWith(expect.stringContaining("passe-a como `primaryAction`"));
    error.mockRestore();
  });

  it("abaixo de overflowBelow, a ação never fica à vista ao lado da primária", () => {
    stubBarWidth(300);
    const { primary, actions } = buildActions();

    const { container } = render(
      <ActionBar
        primaryAction={primary}
        actions={[{ ...actions[1]!, overflow: "never" }, actions[0]!]}
        overflowBelow={360}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar itens" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Duplicar" })).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-overflow", "collapsed");
  });

  it("primária com overflow ou priority avisa que eles não valem nela", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ActionBar
        primaryAction={{ id: "send-x", label: "Enviar", overflow: "always", onSelect: vi.fn() }}
      />,
    );

    expect(screen.getByRole("button", { name: "Enviar" })).toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("a `primaryAction` fica sempre à vista"),
    );
    error.mockRestore();
  });
});

describe("ActionBar customização", () => {
  it("classNames.action e classNames.primary chegam em cada botão", () => {
    render(
      <KitDefaults
        value={{ ActionBar: { className: "custom-defaults", classNames: { action: "custom-a" } } }}
      >
        <ActionBar
          className="custom-bar"
          classNames={{ primary: "custom-primary", start: "custom-start" }}
          primaryAction={{ id: "send", label: "Enviar fatura", onSelect: vi.fn() }}
          actions={[{ id: "edit", label: "Editar", onSelect: vi.fn() }]}
        >
          <span>2 faturas</span>
        </ActionBar>
      </KitDefaults>,
    );

    expect(screen.getByRole("button", { name: "Editar" })).toHaveClass("custom-a");
    expect(screen.getByRole("button", { name: "Enviar fatura" })).toHaveClass("custom-primary");
    const start = screen.getByText("2 faturas").closest('[data-slot="action-bar-start"]');
    expect(start).toHaveClass("custom-start");
    expect(start?.parentElement).toHaveClass("custom-defaults", "custom-bar");
  });
});

describe("ActionBar link com a cara do botão", () => {
  it("recebe o className dos padrões do Button, e a classe da instância vence o conflito", () => {
    render(
      <KitDefaults value={{ Button: { className: "p-2 level-defaults" } }}>
        <ActionBar
          classNames={{ action: "p-6" }}
          actions={[{ id: "open", label: "Abrir pedido", href: "/pedidos/42" }]}
        />
      </KitDefaults>,
    );

    const link = screen.getByRole("link", { name: "Abrir pedido" });
    expect(link).toHaveClass("level-defaults", "p-6");
    expect(link).not.toHaveClass("p-2");
  });
});

describe("ActionBar medida sem cópia à vista das consultas", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("com a barra medida, cada rótulo e o Mais ações existem uma vez só para getByText e getByLabelText", () => {
    stubBarWidth(1280);
    const { primary, actions } = buildActions();

    render(<ActionBar primaryAction={primary} actions={actions} />);

    // O molde de medida não pode duplicar texto nem nome: o teste do app
    // consulta por texto (Testing Library, Playwright em modo estrito).
    expect(screen.getByText("Duplicar")).toBeInTheDocument();
    expect(screen.getByText("Faturar pedido")).toBeInTheDocument();
    expect(screen.queryByLabelText("Mais ações")).not.toBeInTheDocument();
  });

  it("no HTML do servidor, cada rótulo sai uma vez só", () => {
    const { primary, actions } = buildActions();

    const html = renderToString(<ActionBar primaryAction={primary} actions={actions} />);

    expect(html.split("Duplicar").length - 1).toBe(1);
    expect(html.split("Faturar pedido").length - 1).toBe(1);
  });

  it("trocar a priority de uma ação refaz o recolher sem esperar outro redimensionar", () => {
    stubBarWidth(400);
    // Cada botão do molde mede 100 px: na barra de 400, cabem a primária, duas
    // ações e "Mais ações".
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 100,
    } as DOMRect);
    const primary: ActionConfig = { id: "invoice", label: "Faturar pedido", onSelect: vi.fn() };
    const actionsWith = (archivePriority?: 1) => [
      { id: "duplicate", label: "Duplicar", onSelect: vi.fn() },
      { id: "export", label: "Exportar itens", onSelect: vi.fn() },
      { id: "history", label: "Ver entregas", onSelect: vi.fn() },
      { id: "archive", label: "Arquivar", priority: archivePriority, onSelect: vi.fn() },
    ];

    const { rerender } = render(<ActionBar primaryAction={primary} actions={actionsWith()} />);
    expect(screen.queryByRole("button", { name: "Arquivar" })).not.toBeInTheDocument();

    rerender(<ActionBar primaryAction={primary} actions={actionsWith(1)} />);
    expect(screen.getByRole("button", { name: "Arquivar" })).toBeInTheDocument();
  });

  it("rótulo em nó sem textValue avisa em dev: a medida do recolher pede o texto", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ActionBar
        actions={[
          {
            id: "export",
            label: (
              <>
                Exportar <strong>CSV</strong>
              </>
            ),
            onSelect: vi.fn(),
          },
        ]}
      />,
    );

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("ActionBar: rótulo que não é texto pede `textValue`"),
    );
    error.mockRestore();
  });

  it("itemProps chega ao botão de cada ação e à primária, depois do clique do kit", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    render(
      <ActionBar
        primaryAction={{ id: "send", label: "Enviar fatura", onSelect: () => calls.push("send") }}
        actions={[{ id: "duplicate", label: "Duplicar", onSelect: vi.fn() }]}
        itemProps={(action) => ({
          "data-testid": `acao-${action.id}`,
          onClick: () => calls.push(`app:${action.id}`),
        })}
      />,
    );

    expect(screen.getByTestId("acao-duplicate")).toHaveAccessibleName("Duplicar");
    await user.click(screen.getByTestId("acao-send"));
    expect(calls).toEqual(["send", "app:send"]);
  });

  it("rótulo em nó com textValue: o nome do botão é o textValue, sem o selo", () => {
    render(
      <ActionBar
        overflowBelow={false}
        primaryAction={{
          id: "export",
          label: (
            <>
              Exportar <span>novo</span>
            </>
          ),
          textValue: "Exportar",
          onSelect: vi.fn(),
        }}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar" })).toBeInTheDocument();
  });
});
