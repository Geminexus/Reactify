import { useEffect } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { toast, ToastCard, Toaster } from "./toast";

// O jsdom não tem `matchMedia`; o sonner lê o tema do sistema por ele.
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

// O estado dos toasts é global (do sonner): cada teste começa sem nenhum.
afterEach(() => {
  act(() => {
    toast.dismiss();
  });
});

// Promessa que o teste resolve ou rejeita na hora que quiser.
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("Toast", () => {
  it("dispensa pelo botão de fechar, além do gesto", async () => {
    render(<Toaster />);

    act(() => {
      toast.success("Cliente salvo");
    });

    expect(await screen.findByText("Cliente salvo")).toBeInTheDocument();
    // `fireEvent`: o `pointerdown` do userEvent dispara o arrasto do sonner, que
    // pede `setPointerCapture`, ausente no jsdom.
    fireEvent.click(screen.getByRole("button", { name: "Fechar notificação" }));

    await waitFor(() => expect(screen.queryByText("Cliente salvo")).not.toBeInTheDocument());
  });

  it("toast.promise mostra o texto de carregando e depois o de sucesso", async () => {
    render(<Toaster />);
    const upload = deferred<{ total: number }>();

    act(() => {
      void toast.promise(upload.promise, {
        loading: "Enviando faturas",
        success: (result) => `${result.total} faturas enviadas`,
        error: "Não deu para enviar as faturas",
      });
    });

    expect(await screen.findByText("Enviando faturas")).toBeInTheDocument();

    await act(async () => {
      upload.resolve({ total: 3 });
      await upload.promise;
    });

    expect(await screen.findByText("3 faturas enviadas")).toBeInTheDocument();
    expect(screen.queryByText("Enviando faturas")).not.toBeInTheDocument();
  });

  it("toast.promise rejeitada troca o carregando pelo erro", async () => {
    render(<Toaster />);
    const upload = deferred<void>();

    act(() => {
      toast
        .promise(upload.promise, {
          loading: "Gerando relatório de vendas",
          success: "Relatório pronto",
          error: (reason) => `Falhou: ${String(reason)}`,
        })
        .catch(() => {});
    });

    expect(await screen.findByText("Gerando relatório de vendas")).toBeInTheDocument();

    await act(async () => {
      upload.reject("tempo esgotado");
      await upload.promise.catch(() => {});
    });

    expect(await screen.findByText("Falhou: tempo esgotado")).toBeInTheDocument();
    expect(screen.queryByText("Gerando relatório de vendas")).not.toBeInTheDocument();
    expect(screen.queryByText("Relatório pronto")).not.toBeInTheDocument();
  });

  it("toast.promise mostra a ação só no sucesso", async () => {
    render(<Toaster />);
    const exportJob = deferred<void>();

    act(() => {
      void toast.promise(
        exportJob.promise,
        { loading: "Exportando clientes", success: "Clientes exportados", error: "Falhou" },
        { action: { label: "Baixar arquivo", onClick: () => {} } },
      );
    });

    expect(await screen.findByText("Exportando clientes")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Baixar arquivo" })).not.toBeInTheDocument();

    await act(async () => {
      exportJob.resolve();
      await exportJob.promise;
    });

    expect(await screen.findByRole("button", { name: "Baixar arquivo" })).toBeInTheDocument();
  });

  it("toast.promise rejeitada não mostra a ação do sucesso", async () => {
    render(<Toaster />);
    const exportJob = deferred<void>();

    act(() => {
      toast
        .promise(
          exportJob.promise,
          {
            loading: "Exportando produtos",
            success: "Produtos exportados",
            error: "Exportação falhou",
          },
          { action: { label: "Baixar arquivo", onClick: () => {} } },
        )
        .catch(() => {});
    });

    await act(async () => {
      exportJob.reject(new Error("sem rede"));
      await exportJob.promise.catch(() => {});
    });

    expect(await screen.findByText("Exportação falhou")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Baixar arquivo" })).not.toBeInTheDocument();
  });

  it("toast.promise com a mensagem de sucesso que lança cai no erro, sem ficar carregando", async () => {
    render(<Toaster />);
    const job = deferred<{ total: number }>();

    act(() => {
      void toast.promise(job.promise, {
        loading: "Importando tarefas",
        success: () => {
          throw new Error("formato inesperado");
        },
        error: (reason) => `Importação falhou: ${(reason as Error).message}`,
      });
    });

    await act(async () => {
      job.resolve({ total: 3 });
      await job.promise;
    });

    expect(await screen.findByText("Importação falhou: formato inesperado")).toBeInTheDocument();
    expect(screen.queryByText("Importando tarefas")).not.toBeInTheDocument();
  });

  it("toast.promise com a mensagem de erro que lança mostra o erro genérico do kit", async () => {
    render(<Toaster />);
    const job = deferred<void>();

    act(() => {
      toast
        .promise(job.promise, {
          loading: "Fechando o caixa",
          success: "Caixa fechado",
          error: () => {
            throw new Error("mensagem quebrada");
          },
        })
        .catch(() => {});
    });

    await act(async () => {
      job.reject(new Error("sem rede"));
      await job.promise.catch(() => {});
    });

    expect(await screen.findByText("Algo deu errado")).toBeInTheDocument();
    expect(screen.queryByText("Fechando o caixa")).not.toBeInTheDocument();
  });

  it("a ação roda o callback e dispensa o toast", async () => {
    render(<Toaster />);
    const onUndo = vi.fn();

    act(() => {
      toast.info("Pedido arquivado", {
        description: "Ele sai da lista de pedidos abertos.",
        action: { label: "Desfazer", onClick: onUndo },
      });
    });

    fireEvent.click(await screen.findByRole("button", { name: "Desfazer" }));

    expect(onUndo).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText("Pedido arquivado")).not.toBeInTheDocument());
  });
});

describe("Toaster montado pelo KitProvider", () => {
  afterEach(() => vi.restoreAllMocks());

  it("só o KitProvider: o toast aparece", async () => {
    render(<KitProvider>{null}</KitProvider>);

    act(() => {
      toast.success("Pedido salvo");
    });

    expect(await screen.findByText("Pedido salvo")).toBeInTheDocument();
  });

  it("um Toaster do app dentro do provider não duplica e avisa no console", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitProvider>
        <Toaster />
      </KitProvider>,
    );

    act(() => {
      toast.success("Pedido salvo");
    });

    expect(await screen.findAllByText("Pedido salvo")).toHaveLength(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toMatch(/KitProvider já monta o Toaster/);
  });

  it("toast disparado no efeito de montagem de um filho aparece", async () => {
    function Welcome() {
      useEffect(() => {
        toast.success("Bem-vindo");
      }, []);
      return null;
    }
    render(
      <KitProvider>
        <Welcome />
      </KitProvider>,
    );

    expect(await screen.findByText("Bem-vindo")).toBeInTheDocument();
  });

  it("toaster={false} não monta o do provider", async () => {
    render(<KitProvider toaster={false}>{null}</KitProvider>);

    act(() => {
      toast.success("Pedido salvo");
    });

    await act(async () => {});
    expect(screen.queryByText("Pedido salvo")).not.toBeInTheDocument();
  });

  it("provider aninhado não monta um segundo Toaster", async () => {
    render(
      <KitProvider>
        <KitProvider locale="en-US">{null}</KitProvider>
      </KitProvider>,
    );

    act(() => {
      toast.success("Pedido salvo");
    });

    expect(await screen.findAllByText("Pedido salvo")).toHaveLength(1);
  });
});

describe("Toast classNames", () => {
  it("classNames da chamada chegam no título do toast", async () => {
    render(<Toaster />);

    act(() => {
      toast.success("Cliente salvo", { classNames: { title: "custom-title" } });
    });

    expect(await screen.findByText("Cliente salvo")).toHaveClass("custom-title");
  });

  it("os padrões da chave Toast somam ao className da chamada e chegam no fechar", async () => {
    render(
      <KitDefaults
        value={{
          Toast: { className: "custom-card-defaults", classNames: { close: "custom-close" } },
        }}
      >
        <Toaster />
      </KitDefaults>,
    );

    act(() => {
      toast.info("Pedido arquivado", { className: "custom-card" });
    });

    const title = await screen.findByText("Pedido arquivado");
    expect(title.parentElement?.parentElement).toHaveClass("custom-card", "custom-card-defaults");
    expect(screen.getByRole("button", { name: "Fechar notificação" })).toHaveClass("custom-close");
  });
});

describe("ToastCard", () => {
  it("a ação roda o callback e depois dispensa o cartão", async () => {
    const calls: string[] = [];
    const onClick = vi.fn(() => calls.push("action"));
    const onDismiss = vi.fn(() => calls.push("dismiss"));
    render(
      <KitProvider>
        <ToastCard
          tone="info"
          title="Pedido arquivado"
          action={{ label: "Desfazer", onClick }}
          onDismiss={onDismiss}
        />
      </KitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Desfazer" }));

    expect(calls).toEqual(["action", "dismiss"]);
  });

  it("o botão de fechar dispensa o cartão", () => {
    const onDismiss = vi.fn();
    render(
      <KitProvider>
        <ToastCard tone="success" title="Cliente salvo" onDismiss={onDismiss} />
      </KitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Fechar notificação" }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
