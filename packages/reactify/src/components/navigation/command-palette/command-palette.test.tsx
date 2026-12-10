import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CommandPalette, type CommandGroupConfig } from "./command-palette";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { defaultMessages } from "../../../lib/messages";

beforeAll(() => {
  // O cmdk rola o item selecionado para a vista; o jsdom não implementa.
  Element.prototype.scrollIntoView = vi.fn();
});

function orderGroups(onSend = vi.fn(), onCreate = vi.fn()): CommandGroupConfig[] {
  return [
    {
      id: "orders",
      label: "Pedidos",
      items: [
        { id: "send", label: "Enviar pedido", onSelect: onSend },
        { id: "new", label: "Criar pedido", onSelect: onCreate },
      ],
    },
    {
      id: "account",
      label: "Conta",
      items: [{ id: "settings", label: "Abrir configurações", onSelect: vi.fn() }],
    },
  ];
}

/** Paleta controlada pelo próprio teste, como num app: o atalho abre e fecha. */
function Harness({ groups = orderGroups() }: { groups?: CommandGroupConfig[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <textarea aria-label="Notas" />
      <CommandPalette open={open} onOpenChange={setOpen} groups={groups} />
    </>
  );
}

describe("CommandPalette", () => {
  it("Ctrl+K abre mesmo com o foco num campo, Esc fecha e o foco volta ao campo", async () => {
    render(<Harness />);
    const notes = screen.getByRole("textbox", { name: "Notas" });
    await userEvent.click(notes);

    await userEvent.keyboard("{Control>}k{/Control}");
    expect(await screen.findByRole("dialog", { name: "Paleta de comandos" })).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(notes).toHaveFocus());
  });

  it("digitar filtra os itens", async () => {
    render(<CommandPalette open onOpenChange={vi.fn()} groups={orderGroups()} />);

    await userEvent.type(screen.getByRole("combobox"), "criar");

    expect(screen.getByRole("option", { name: "Criar pedido" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Enviar pedido" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Abrir configurações" })).not.toBeInTheDocument();
  });

  it("a busca casa só com o rótulo, nunca com o id interno", async () => {
    render(<CommandPalette open onOpenChange={vi.fn()} groups={orderGroups()} />);

    // "settings" é só o id de "Abrir configurações".
    await userEvent.type(screen.getByRole("combobox"), "settings");

    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  it("o botão Fechar fecha e devolve o foco para onde estava", async () => {
    render(<Harness />);
    const notes = screen.getByRole("textbox", { name: "Notas" });
    await userEvent.click(notes);
    await userEvent.keyboard("{Control>}k{/Control}");
    const dialog = await screen.findByRole("dialog", { name: "Paleta de comandos" });

    await userEvent.click(within(dialog).getByRole("button", { name: "Fechar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(notes).toHaveFocus());
  });

  it("comando desabilitado com motivo mostra o motivo e não executa", async () => {
    const onExport = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={[
          {
            id: "files",
            label: "Arquivos",
            items: [
              {
                id: "export",
                label: "Exportar",
                disabled: "Sem permissão para exportar.",
                onSelect: onExport,
              },
            ],
          },
        ]}
      />,
    );

    const option = screen.getByRole("option", { name: /Exportar/ });
    expect(within(option).getByText("Sem permissão para exportar.")).toBeInTheDocument();
    await userEvent.click(option);
    expect(onExport).not.toHaveBeenCalled();
  });

  it("sem resultado, mostra o estado vazio", async () => {
    render(<CommandPalette open onOpenChange={vi.fn()} groups={orderGroups()} />);

    await userEvent.type(screen.getByRole("combobox"), "zzz");

    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("Nenhuma ação encontrada.")).toBeInTheDocument();
  });

  it("comando com confirm fecha a paleta antes de perguntar e só roda ao confirmar", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const groups: CommandGroupConfig[] = [
      {
        id: "orders",
        label: "Pedidos",
        items: [
          {
            id: "cancel",
            label: "Cancelar pedido",
            destructive: true,
            confirm: { title: "Cancelar o pedido PED-1042?", confirmLabel: "Cancelar pedido" },
            onSelect: onCancel,
          },
        ],
      },
    ];
    const pick = async () => {
      await user.keyboard("{Control>}k{/Control}");
      await user.click(await screen.findByRole("option", { name: "Cancelar pedido" }));
      // A paleta já fechou: a pergunta fica sozinha.
      const dialog = await screen.findByRole("alertdialog", {
        name: "Cancelar o pedido PED-1042?",
      });
      await waitFor(() => expect(screen.queryByRole("combobox")).not.toBeInTheDocument());
      return dialog;
    };
    render(
      <KitProvider>
        <CommandPalette groups={groups} />
      </KitProvider>,
    );

    const first = await pick();
    await user.click(within(first).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(onCancel).not.toHaveBeenCalled();

    const second = await pick();
    await user.click(within(second).getByRole("button", { name: "Cancelar pedido" }));
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
  });

  it("comando em andamento fica ocupado e desabilitado", () => {
    render(
      <CommandPalette
        defaultOpen
        groups={[
          {
            id: "orders",
            label: "Pedidos",
            items: [{ id: "sync", label: "Sincronizar estoque", loading: true, onSelect: vi.fn() }],
          },
        ]}
      />,
    );

    const option = screen.getByRole("option", { name: "Sincronizar estoque" });
    expect(option).toHaveAttribute("aria-busy", "true");
    expect(option).toHaveAttribute("aria-disabled", "true");
  });

  it("Enter executa o item ativo e fecha", async () => {
    const onSend = vi.fn();
    const onCreate = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette open onOpenChange={onOpenChange} groups={orderGroups(onSend, onCreate)} />,
    );

    // "criar" casa com um item só: o ativo não depende da ordenação da busca.
    await userEvent.type(screen.getByRole("combobox"), "criar{Enter}");

    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onSend).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("o nome da lista vem das messages do KitProvider", () => {
    render(
      <KitProvider messages={{ ...defaultMessages, commandPaletteSuggestions: "Atalhos" }}>
        <CommandPalette open onOpenChange={vi.fn()} groups={orderGroups()} />
      </KitProvider>,
    );

    expect(screen.getByRole("listbox", { name: "Atalhos" })).toBeInTheDocument();
    expect(screen.queryByRole("listbox", { name: "Sugestões" })).not.toBeInTheDocument();
  });

  it("recentes vêm primeiro, na ordem dada, sem repetir no grupo de origem", () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={orderGroups()}
        recent={["settings", "new", "removido"]}
      />,
    );

    const names = screen.getAllByRole("option").map((option) => option.textContent);
    expect(names).toEqual(["Abrir configurações", "Criar pedido", "Enviar pedido"]);
    const recent = screen.getByRole("group", { name: "Recentes" });
    expect(within(recent).getAllByRole("option")).toHaveLength(2);
    // O grupo que ficou sem item (todos foram para os recentes) some.
    expect(screen.queryByRole("group", { name: "Conta" })).not.toBeInTheDocument();
  });

  it("ação oculta não aparece, nem pelos recentes", () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        recent={["secret"]}
        groups={[
          {
            id: "orders",
            label: "Pedidos",
            items: [
              { id: "send", label: "Enviar pedido", onSelect: vi.fn() },
              { id: "secret", label: "Ação restrita", show: false, onSelect: vi.fn() },
            ],
          },
        ]}
      />,
    );

    expect(screen.queryByRole("option", { name: "Ação restrita" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Recentes" })).not.toBeInTheDocument();
  });

  it("ignora tecla repetida, Shift ou Alt junto, defaultPrevented e shortcut desligado", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <CommandPalette open={false} onOpenChange={onOpenChange} groups={[]} />,
    );

    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true, repeat: true });
    fireEvent.keyDown(document.body, { key: "K", ctrlKey: true, shiftKey: true });
    fireEvent.keyDown(document.body, { key: "k", metaKey: true, altKey: true });
    const prevented = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    prevented.preventDefault();
    document.body.dispatchEvent(prevented);
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(
      <CommandPalette open={false} onOpenChange={onOpenChange} groups={[]} shortcut={false} />,
    );
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("comando com href navega pelo link do KitProvider ao teclar Enter e fecha", async () => {
    const onNavigate = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(href);
            }}
          >
            {children}
          </a>
        )}
      >
        <CommandPalette
          open
          onOpenChange={onOpenChange}
          groups={[
            {
              id: "go",
              label: "Ir para",
              items: [{ id: "invoices", label: "Faturas", href: "/faturas" }],
            },
          ]}
        />
      </KitProvider>,
    );

    await userEvent.type(screen.getByRole("combobox"), "fat{Enter}");

    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/faturas");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("CommandPalette estado e busca", () => {
  it("sem open, Ctrl+K abre e fecha", async () => {
    render(<CommandPalette groups={orderGroups()} />);

    await userEvent.keyboard("{Control>}k{/Control}");
    expect(await screen.findByRole("dialog", { name: "Paleta de comandos" })).toBeInTheDocument();

    await userEvent.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("o trigger abre sem estado no app e a busca limpa ao fechar", async () => {
    render(
      <CommandPalette
        groups={orderGroups()}
        trigger={<button type="button">Abrir paleta</button>}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir paleta" }));
    await userEvent.type(await screen.findByRole("combobox"), "criar");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await userEvent.click(screen.getByRole("button", { name: "Abrir paleta" }));
    expect(await screen.findByRole("combobox")).toHaveValue("");
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("acha pelo keywords e pela description, sem acento", async () => {
    render(
      <CommandPalette
        defaultOpen
        groups={[
          {
            id: "orders",
            label: "Pedidos",
            items: [
              {
                id: "delete",
                label: "Excluir pedido",
                keywords: ["remover", "apagar"],
                onSelect: vi.fn(),
              },
              {
                id: "finance",
                label: "Abrir financeiro",
                description: "Faturas em aberto",
                onSelect: vi.fn(),
              },
              { id: "settings", label: "Abrir configurações", onSelect: vi.fn() },
            ],
          },
        ]}
      />,
    );
    const input = screen.getByRole("combobox");

    await userEvent.type(input, "remover");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Excluir pedido",
    ]);

    await userEvent.clear(input);
    await userEvent.type(input, "faturas");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: /Abrir financeiro/ })).toHaveTextContent(
      "Faturas em aberto",
    );

    await userEvent.clear(input);
    await userEvent.type(input, "CONFIGURACOES");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Abrir configurações",
    ]);
  });

  it("com o filtro padrão, quem casa no rótulo vem antes de quem casa só na descrição", async () => {
    render(
      <CommandPalette
        defaultOpen
        groups={[
          {
            id: "finance",
            label: "Financeiro",
            items: [
              {
                id: "open",
                label: "Abrir financeiro",
                description: "Faturas em aberto",
                onSelect: vi.fn(),
              },
              { id: "issue", label: "Emitir fatura", onSelect: vi.fn() },
            ],
          },
        ]}
      />,
    );

    await userEvent.type(screen.getByRole("combobox"), "fatura");

    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Emitir fatura",
      "Abrir financeiroFaturas em aberto",
    ]);
  });

  it("no comando desabilitado, o motivo ocupa o lugar da descrição", () => {
    render(
      <CommandPalette
        defaultOpen
        groups={[
          {
            id: "finance",
            label: "Financeiro",
            items: [
              {
                id: "issue",
                label: "Emitir fatura",
                description: "Rascunho a partir de um pedido",
                disabled: "Sem permissão para emitir faturas.",
                onSelect: vi.fn(),
              },
            ],
          },
        ]}
      />,
    );

    const option = screen.getByRole("option", { name: /Emitir fatura/ });
    expect(option).toHaveTextContent("Sem permissão para emitir faturas.");
    expect(option).not.toHaveTextContent("Rascunho a partir de um pedido");
  });

  it("a busca controlada não limpa ao fechar", async () => {
    const onSearchChange = vi.fn();
    render(
      <CommandPalette
        defaultOpen
        search="criar"
        onSearchChange={onSearchChange}
        groups={orderGroups()}
      />,
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    expect(onSearchChange).not.toHaveBeenCalled();
  });

  it("filter false mostra os grupos como vieram e onSearchChange recebe o texto", async () => {
    const onSearchChange = vi.fn();
    render(
      <CommandPalette
        defaultOpen
        filter={false}
        onSearchChange={onSearchChange}
        groups={orderGroups()}
      />,
    );

    await userEvent.type(screen.getByRole("combobox"), "zzz");

    expect(onSearchChange).toHaveBeenLastCalledWith("zzz");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Enviar pedido",
      "Criar pedido",
      "Abrir configurações",
    ]);
  });

  it("loading anuncia carregando", () => {
    render(<CommandPalette defaultOpen loading groups={orderGroups()} />);

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.queryByText("Nenhuma ação encontrada.")).not.toBeInTheDocument();
  });

  it("carregando, o esqueleto lê o respiro da opção", () => {
    render(<CommandPalette defaultOpen loading groups={orderGroups()} />);
    const skeleton = screen.getByRole("status", { name: "Carregando" });

    // A forma `list` aponta a linha para a variável da lista; a paleta a troca
    // pelo respiro da opção na raiz do esqueleto.
    expect(skeleton).toHaveClass("[--density-list-row-padding-y:var(--density-option-padding-y)]");
    expect(skeleton.querySelector("[aria-hidden] > div")).toHaveClass(
      "[--density-row-padding-y:var(--density-list-row-padding-y)]",
    );
  });

  it("busca no servidor: filter false com loading anuncia carregando e repassa o texto", async () => {
    const onSearchChange = vi.fn();
    render(
      <CommandPalette
        defaultOpen
        filter={false}
        loading
        onSearchChange={onSearchChange}
        groups={orderGroups()}
      />,
    );

    await userEvent.type(screen.getByRole("combobox"), "pedido");

    expect(onSearchChange).toHaveBeenLastCalledWith("pedido");
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.queryByText("Nenhuma ação encontrada.")).not.toBeInTheDocument();
  });

  it("closeOnSelect false mantém aberta depois da escolha", async () => {
    const onCreate = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        defaultOpen
        closeOnSelect={false}
        onOpenChange={onOpenChange}
        groups={orderGroups(vi.fn(), onCreate)}
      />,
    );

    await userEvent.click(screen.getByRole("option", { name: "Criar pedido" }));

    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("CommandPalette classNames", () => {
  it("classNames.input e item chegam nas partes e a dos padrões soma na lista", () => {
    render(
      <KitDefaults value={{ CommandPalette: { classNames: { list: "custom-list-defaults" } } }}>
        <CommandPalette
          open
          onOpenChange={vi.fn()}
          groups={orderGroups()}
          className="custom-popup"
          classNames={{ input: "custom-input", item: "custom-item", group: "custom-group" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("combobox")).toHaveClass("custom-input");
    expect(screen.getByRole("option", { name: "Enviar pedido" })).toHaveClass("custom-item");
    expect(screen.getByRole("listbox")).toHaveClass("custom-list-defaults");
    expect(screen.getByRole("dialog")).toHaveClass("custom-popup");
    expect(screen.getByText("Pedidos").closest("[data-slot=command-palette-group]")).toHaveClass(
      "custom-group",
    );
  });

  it("classNames.empty chega na mensagem sem resultado e close no botão Fechar", async () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={orderGroups()}
        classNames={{ empty: "custom-empty", close: "custom-close" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveClass("custom-close");

    await userEvent.type(screen.getByRole("combobox"), "zzzz");

    expect(screen.getByText("Nenhuma ação encontrada.")).toHaveClass("custom-empty");
  });

  it("o comando destrutivo vai para o fim do grupo e dos recentes, com o ícone de alerta", () => {
    const groups: CommandGroupConfig[] = [
      {
        id: "orders",
        label: "Pedidos",
        items: [
          { id: "delete", label: "Excluir pedido", destructive: true, onSelect: vi.fn() },
          { id: "send", label: "Enviar pedido", onSelect: vi.fn() },
          { id: "new", label: "Criar pedido", onSelect: vi.fn() },
        ],
      },
    ];
    render(
      <CommandPalette open onOpenChange={vi.fn()} groups={groups} recent={["delete", "send"]} />,
    );

    const names = screen.getAllByRole("option").map((option) => option.textContent);
    expect(names.map((name) => name?.slice(0, 6))).toEqual(["Enviar", "Exclui", "Criar "]);
    expect(screen.getByRole("option", { name: /Excluir pedido/ })).toHaveAttribute(
      "data-variant",
      "destructive",
    );
    expect(
      screen.getByRole("option", { name: /Excluir pedido/ }).querySelector("svg"),
    ).not.toBeNull();
  });

  it("acha pelo textValue quando o rótulo é nó, nomeia pelo textValue e aceita grupo em nó", async () => {
    const groups: CommandGroupConfig[] = [
      {
        id: "orders",
        label: <em>Pedidos</em>,
        items: [
          {
            id: "send",
            label: (
              <>
                Enviar <b>12</b>
              </>
            ),
            textValue: "Enviar pedido",
            onSelect: vi.fn(),
          },
          { id: "new", label: "Criar pedido", onSelect: vi.fn() },
        ],
      },
    ];
    render(<CommandPalette open onOpenChange={vi.fn()} groups={groups} />);
    await userEvent.type(screen.getByRole("combobox"), "enviar ped");

    expect(screen.getByRole("option", { name: "Enviar pedido" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Criar pedido" })).not.toBeInTheDocument();
    expect(screen.getByText("Pedidos").tagName).toBe("EM");
  });

  it("rótulo em nó sem textValue avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={[
          { id: "g", label: "G", items: [{ id: "x", label: <b>Sem texto</b>, onSelect: vi.fn() }] },
        ]}
      />,
    );
    expect(error.mock.calls.flat().join(" ")).toContain("textValue");
    error.mockRestore();
  });

  it("itemProps chega na opção e a ref e os eventos, no quadro", async () => {
    const onPointerEnter = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={orderGroups()}
        data-testid="paleta"
        onPointerEnter={onPointerEnter}
        itemProps={(action) => ({ "data-testid": `cmd-${action.id}`, className: "do-app" })}
      />,
    );
    const option = screen.getByTestId("cmd-send");
    expect(option).toHaveAttribute("role", "option");
    expect(option).toHaveClass("do-app");
    fireEvent.pointerEnter(screen.getByTestId("paleta"));
    expect(onPointerEnter).toHaveBeenCalledTimes(1);
  });

  it("slotProps.listItem troca a classe das partes do conteúdo", () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={orderGroups()}
        slotProps={{ listItem: { classNames: { title: "titulo-do-app" } } }}
      />,
    );
    expect(screen.getByText("Enviar pedido")).toHaveClass("titulo-do-app");
  });

  it("itemProps encadeia onClick e onPointerMove do app aos do kit (o clique depois do onSelect)", async () => {
    const calls: string[] = [];
    const groups: CommandGroupConfig[] = [
      {
        id: "g",
        label: "G",
        items: [{ id: "send", label: "Enviar pedido", onSelect: () => calls.push("select") }],
      },
    ];
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={groups}
        itemProps={() => ({
          onClick: () => calls.push("app-click"),
          onPointerMove: () => calls.push("app-move"),
        })}
      />,
    );
    const option = screen.getByRole("option", { name: "Enviar pedido" });
    fireEvent.pointerMove(option);
    expect(calls).toEqual(["app-move"]);
    await userEvent.click(option);
    // O clique traz o próprio movimento do ponteiro antes.
    expect(calls.slice(-2)).toEqual(["select", "app-click"]);
  });

  it("itemProps não troca o estado do kit e chega na opção do comando com href", () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={[
          {
            id: "g",
            label: "G",
            items: [
              { id: "first", label: "Primeiro", onSelect: vi.fn() },
              { id: "inv", label: "Ver fatura", href: "/faturas/42", destructive: true },
            ],
          },
        ]}
        itemProps={(action) => ({
          role: "button",
          "aria-selected": true,
          "data-variant": "x",
          "data-testid": `cmd-${action.id}`,
        })}
      />,
    );
    const option = screen.getByTestId("cmd-inv");
    expect(option).toHaveAttribute("role", "option");
    expect(option).toHaveAttribute("aria-selected", "false");
    expect(option).toHaveAttribute("data-variant", "destructive");
  });

  it("classNames.groupHeading, slots.empty e slots.footer", async () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={orderGroups()}
        classNames={{ groupHeading: "titulo-grupo" }}
        slots={{ empty: <p>Tente outro termo</p>, footer: <p>Enter executa</p> }}
      />,
    );
    expect(screen.getByText("Pedidos")).toHaveClass("titulo-grupo");
    expect(screen.getByText("Enter executa")).toBeInTheDocument();
    await userEvent.type(screen.getByRole("combobox"), "zzzz");
    expect(await screen.findByText("Tente outro termo")).toBeInTheDocument();
  });

  it("slots.item envolve o conteúdo padrão e a opção segue escolhendo o comando", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={orderGroups(onSend)}
        slots={{
          item: ({ item }, renderDefault) =>
            item.id === "send" ? (
              <>
                {renderDefault()}
                <span>novo</span>
              </>
            ) : (
              renderDefault()
            ),
        }}
      />,
    );
    const option = screen.getByRole("option", { name: /Enviar pedido/ });
    expect(within(option).getByText("novo")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Criar pedido" })).toBeInTheDocument();
    await user.click(option);
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("comando com dialog fecha a paleta e abre o Dialog do kit", async () => {
    const user = userEvent.setup();
    const groups: CommandGroupConfig[] = [
      {
        id: "orders",
        label: "Pedidos",
        items: [
          {
            id: "new",
            label: "Novo pedido",
            dialog: { title: "Novo pedido", children: <p>Itens do pedido</p> },
          },
        ],
      },
    ];
    render(
      <KitProvider>
        <CommandPalette groups={groups} />
      </KitProvider>,
    );

    await user.keyboard("{Control>}k{/Control}");
    await user.click(await screen.findByRole("option", { name: "Novo pedido" }));
    const dialog = await screen.findByRole("dialog", { name: "Novo pedido" });
    expect(within(dialog).getByText("Itens do pedido")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("combobox")).not.toBeInTheDocument());
  });
});
