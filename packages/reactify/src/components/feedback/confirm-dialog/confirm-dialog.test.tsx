import { useEffect, useLayoutEffect, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitProvider } from "../../../lib/kit-provider";
import { Dialog } from "../../overlay/dialog/dialog";
import { confirm, type ConfirmOptions } from "./confirm-dialog";

const options: ConfirmOptions = {
  title: "Excluir a fatura?",
  confirmLabel: "Excluir fatura",
  destructive: true,
};

/** O app só monta o `KitProvider`; o host do `confirm()` vem com ele. */
function renderApp() {
  return render(
    <KitProvider>
      <p>app</p>
    </KitProvider>,
  );
}

function ask(next = options) {
  let result!: Promise<boolean>;
  act(() => {
    result = confirm(next);
  });
  return result;
}

describe("confirm()", () => {
  it("resolve true ao confirmar", async () => {
    renderApp();
    const result = ask();
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    await expect(result).resolves.toBe(true);
  });

  it("resolve false ao cancelar", async () => {
    renderApp();
    const result = ask();
    await userEvent.click(await screen.findByRole("button", { name: "Cancelar" }));
    await expect(result).resolves.toBe(false);
  });

  it("resolve false com Esc", async () => {
    renderApp();
    const result = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    await userEvent.keyboard("{Escape}");
    await expect(result).resolves.toBe(false);
  });

  it("o KitProvider monta um host só: abre um diálogo", async () => {
    renderApp();
    void ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
  });

  it("rejeita sem KitProvider montado", async () => {
    await expect(confirm(options)).rejects.toThrow(/KitProvider/);
  });

  it("uma segunda chamada resolve a primeira com false", async () => {
    renderApp();
    const first = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    const second = ask({ ...options, title: "Excluir outro?" });
    await expect(first).resolves.toBe(false);
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    await expect(second).resolves.toBe(true);
  });

  it("desmontar o provider resolve a confirmação pendente com false", async () => {
    const { unmount } = renderApp();
    const result = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    unmount();
    await expect(result).resolves.toBe(false);
  });
});

describe("confirm() com um Dialog aberto", () => {
  function Screen() {
    const [open, setOpen] = useState(true);
    return (
      <KitProvider>
        <p>{open ? "estado: aberto" : "estado: fechado"}</p>
        <Dialog open={open} onOpenChange={setOpen} title="Editar fatura" confirmOnClose>
          <input aria-label="Nome" />
        </Dialog>
      </KitProvider>
    );
  }

  it("confirmar não fecha o Dialog de baixo nem dispara o confirmOnClose", async () => {
    render(<Screen />);
    await screen.findByRole("dialog", { name: "Editar fatura" });
    const result = ask();

    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));

    await expect(result).resolves.toBe(true);
    expect(screen.queryByRole("alertdialog", { name: "Descartar alterações?" })).toBeNull();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("Esc fecha só a confirmação", async () => {
    render(<Screen />);
    await screen.findByRole("dialog", { name: "Editar fatura" });
    const result = ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });

    await userEvent.keyboard("{Escape}");

    await expect(result).resolves.toBe(false);
    expect(screen.queryByRole("alertdialog", { name: "Descartar alterações?" })).toBeNull();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("confirm() com providers aninhados", () => {
  it("usa as mensagens do provider raiz, não as do aninhado", async () => {
    const root = (nested: boolean) => (
      <KitProvider messages={{ cancel: "Voltar" }}>
        {nested && (
          <KitProvider messages={{ cancel: "Desistir" }}>
            <p>trecho</p>
          </KitProvider>
        )}
      </KitProvider>
    );
    // O trecho aninhado monta depois da raiz: seria o último host registrado.
    const { rerender } = render(root(false));
    rerender(root(true));
    void ask();
    await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Desistir" })).not.toBeInTheDocument();
  });
});

describe("confirm() customizado", () => {
  it("confirm() com slots.title troca o texto e o alertdialog continua nomeado por ele", async () => {
    renderApp();
    void ask({
      ...options,
      slots: {
        title: (
          <>
            Excluir a fatura <strong>F-1024</strong>?
          </>
        ),
      },
    });

    const dialog = await screen.findByRole("alertdialog", { name: "Excluir a fatura F-1024?" });
    expect(within(dialog).queryByText("Excluir a fatura?")).toBeNull();
  });

  it("confirm() com slotProps leva a classe ao botão de confirmar só nesta chamada", async () => {
    renderApp();
    void ask({ ...options, slotProps: { confirmButton: { className: "custom-confirm-call" } } });

    const dialog = await screen.findByRole("alertdialog", { name: "Excluir a fatura?" });
    expect(within(dialog).getByRole("button", { name: "Excluir fatura" })).toHaveClass(
      "custom-confirm-call",
    );
  });

  it("slots.title null mantém o título padrão nomeando o alertdialog", async () => {
    renderApp();
    void ask({ ...options, slots: { title: null } });

    expect(
      await screen.findByRole("alertdialog", { name: "Excluir a fatura?" }),
    ).toBeInTheDocument();
  });

  it("slots de cancel e confirm que desenham vazio mantêm os rótulos dos botões", async () => {
    renderApp();
    const result = ask({ ...options, slots: { cancel: () => null, confirm: false } });

    expect(await screen.findByRole("button", { name: "Cancelar" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Excluir fatura" }));
    await expect(result).resolves.toBe(true);
  });

  it("confirm() com slots.confirmIcon mostra o ícone num pedido não destrutivo", async () => {
    renderApp();
    void ask({
      title: "Arquivar a tarefa?",
      confirmLabel: "Arquivar tarefa",
      slots: { confirmIcon: <span>[caixa]</span> },
    });

    const button = await screen.findByRole("button", { name: "Arquivar tarefa" });
    expect(within(button).getByText("[caixa]")).toBeInTheDocument();
  });

  it("slot confirm em função recebe kind e destructive e embrulha o rótulo padrão", async () => {
    renderApp();
    const result = ask({
      ...options,
      slots: {
        confirm: (vars, renderDefault) => (
          <>
            {renderDefault()} ({vars.kind}, {vars.destructive ? "destrutivo" : "comum"})
          </>
        ),
      },
    });

    await userEvent.click(
      await screen.findByRole("button", { name: "Excluir fatura (confirm, destrutivo)" }),
    );
    await expect(result).resolves.toBe(true);
  });

  it("defaults.Confirmation.classNames.confirm chega no botão do confirm() e do Descartar", async () => {
    function Screen() {
      const [open, setOpen] = useState(true);
      return (
        <KitProvider defaults={{ Confirmation: { classNames: { confirm: "custom-confirm" } } }}>
          <Dialog open={open} onOpenChange={setOpen} title="Editar fatura" confirmOnClose>
            <input aria-label="Nome" />
          </Dialog>
        </KitProvider>
      );
    }
    render(<Screen />);
    await screen.findByRole("dialog", { name: "Editar fatura" });

    const result = ask();
    expect(await screen.findByRole("button", { name: "Excluir fatura" })).toHaveClass(
      "custom-confirm",
    );
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await expect(result).resolves.toBe(false);

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    const discard = await screen.findByRole("alertdialog", { name: "Descartar alterações?" });
    expect(within(discard).getByRole("button", { name: "Descartar" })).toHaveClass(
      "custom-confirm",
    );
  });
});

describe("confirm() na montagem de um filho", () => {
  it("confirm() no efeito de montagem de um filho abre a confirmação", async () => {
    function Child() {
      useEffect(() => {
        void confirm(options);
      }, []);
      return <p>filho</p>;
    }
    render(
      <KitProvider>
        <Child />
      </KitProvider>,
    );

    expect(
      await screen.findByRole("alertdialog", { name: "Excluir a fatura?" }),
    ).toBeInTheDocument();
  });
});

describe("confirm() no layout effect de um filho", () => {
  it("confirm() no useLayoutEffect de montagem de um filho abre a confirmação", async () => {
    function Child() {
      useLayoutEffect(() => {
        void confirm(options);
      }, []);
      return <p>filho</p>;
    }
    render(
      <KitProvider>
        <Child />
      </KitProvider>,
    );

    expect(
      await screen.findByRole("alertdialog", { name: "Excluir a fatura?" }),
    ).toBeInTheDocument();
  });
});

describe("confirm() com onConfirm assíncrono", () => {
  it("onConfirm assíncrono mantém aberta com carregando e resolve true ao terminar", async () => {
    renderApp();
    let finish!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    let settled: boolean | undefined;
    const result = ask({ ...options, onConfirm }).then((value) => {
      settled = value;
      return value;
    });

    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alertdialog")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Excluir fatura" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();

    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog", { name: "Excluir a fatura?" })).toBeInTheDocument();
    expect(settled).toBeUndefined();

    await act(async () => finish());
    await expect(result).resolves.toBe(true);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("confirm() novo durante o envio espera: o primeiro resolve true e depois abre o segundo", async () => {
    renderApp();
    let finish!: () => void;
    const first = ask({
      ...options,
      onConfirm: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    const second = ask({ ...options, title: "Excluir outro?" });

    expect(screen.getByRole("alertdialog", { name: "Excluir a fatura?" })).toBeInTheDocument();
    await act(async () => finish());
    await expect(first).resolves.toBe(true);
    await screen.findByRole("alertdialog", { name: "Excluir outro?" });
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await expect(second).resolves.toBe(false);
  });

  it("confirm() novo depois de uma falha respeita a fila", async () => {
    renderApp();
    let fail!: () => void;
    const first = ask({
      ...options,
      onConfirm: () =>
        new Promise<void>((_resolve, reject) => {
          fail = () => reject(new Error("Falha de rede"));
        }),
    });
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    const second = ask({ ...options, title: "Excluir o pedido 1042?" });
    await act(async () => fail());
    await screen.findByRole("alert");

    // A caixa com o erro segue, e o terceiro entra atrás do segundo.
    const third = ask({ ...options, title: "Excluir o cliente?" });
    expect(screen.getByRole("alertdialog", { name: "Excluir a fatura?" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await expect(first).resolves.toBe(false);
    await screen.findByRole("alertdialog", { name: "Excluir o pedido 1042?" });
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await expect(second).resolves.toBe(false);
    await screen.findByRole("alertdialog", { name: "Excluir o cliente?" });
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await expect(third).resolves.toBe(false);
  });

  it("confirm() novo depois de uma falha, sem fila, abre sem o erro do anterior", async () => {
    renderApp();
    const first = ask({ ...options, onConfirm: () => Promise.reject(new Error("Falha de rede")) });
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    await screen.findByRole("alert");

    void ask({ ...options, title: "Excluir o pedido 1042?" });

    await expect(first).resolves.toBe(false);
    await screen.findByRole("alertdialog", { name: "Excluir o pedido 1042?" });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("onConfirm que lança antes da Promise mostra o erro e não segura a fila", async () => {
    renderApp();
    void ask({
      ...options,
      onConfirm: () => {
        throw { problem: { detail: "Fatura já paga" } };
      },
    });
    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Fatura já paga");

    // Sem envio em andamento, o pedido novo troca a caixa na hora.
    void ask({ ...options, title: "Excluir o pedido 1042?" });
    expect(
      await screen.findByRole("alertdialog", { name: "Excluir o pedido 1042?" }),
    ).toBeInTheDocument();
  });

  it("onConfirm que rejeita mostra o erro na caixa e deixa tentar de novo", async () => {
    renderApp();
    const onConfirm = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce({ problem: { detail: "Fatura já paga" } })
      .mockResolvedValueOnce(undefined);
    const result = ask({ ...options, onConfirm });

    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Não foi possível concluir");
    expect(alert).toHaveTextContent("Fatura já paga");
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeEnabled();

    await userEvent.click(screen.getByRole("button", { name: "Excluir fatura" }));
    await expect(result).resolves.toBe(true);
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it("onConfirm que não devolve Promise (JS) resolve true e fecha", async () => {
    renderApp();
    const result = ask({ ...options, onConfirm: () => undefined as never });

    await userEvent.click(await screen.findByRole("button", { name: "Excluir fatura" }));

    await expect(result).resolves.toBe(true);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });
});
