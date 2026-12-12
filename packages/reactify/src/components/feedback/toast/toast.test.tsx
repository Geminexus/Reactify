import { useEffect } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { preloadToaster } from "../../../lib/toaster-host";
import { toast, ToastCard, Toaster } from "./toast";

// O jsdom não tem `matchMedia`; o sonner lê o tema do sistema por ele.
// O sonner chega por `import()` no primeiro toast; baixado antes, o toast
// aparece logo depois do `act`, como num app que já mostrou um.
beforeAll(async () => {
  await preloadToaster();
});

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

  it("actionPlacement end alinha a ação ao fim e expõe o data-*", async () => {
    render(<Toaster />);

    act(() => {
      toast("Pedido arquivado", {
        action: { label: "Desfazer", onSelect: () => {} },
        actionPlacement: "end",
      });
    });

    const button = await screen.findByRole("button", { name: "Desfazer" });
    expect(button.closest("[data-slot='toast']")).toHaveAttribute("data-action-placement", "end");
    expect(button.closest("[data-slot='toast-action']")).toHaveClass("justify-end");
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
        { action: { label: "Baixar arquivo", onSelect: () => {} } },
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
          { action: { label: "Baixar arquivo", onSelect: () => {} } },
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
        action: { label: "Desfazer", onSelect: onUndo },
      });
    });

    fireEvent.click(await screen.findByRole("button", { name: "Desfazer" }));

    expect(onUndo).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText("Pedido arquivado")).not.toBeInTheDocument());
  });
});

// Deixa o sonner montar ou trocar o toast (ele o faz num tick, não no `act`).
function tick() {
  act(() => {
    vi.advanceTimersByTime(50);
  });
}

describe("Toast: tom neutro, tempo e onClose", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("toast chamável mostra o aviso neutro", () => {
    render(<Toaster />);

    act(() => {
      toast("Pedido arquivado", { description: "Ele sai da lista de abertos." });
    });
    tick();

    expect(screen.getByText("Pedido arquivado")).toBeInTheDocument();
    expect(screen.getByText("Ele sai da lista de abertos.")).toBeInTheDocument();
  });

  it("com action, fica 8 s e o clique dá onClose action", () => {
    render(<Toaster />);
    const onSelect = vi.fn();
    const onClose = vi.fn();

    act(() => {
      toast("Pedido arquivado", { action: { label: "Desfazer", onSelect }, onClose });
    });
    act(() => {
      vi.advanceTimersByTime(4500);
    });

    expect(screen.getByText("Pedido arquivado")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Desfazer" }));
    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith("action");
  });

  it("com action e sem clique, sai aos 8 s com onClose timeout", () => {
    render(<Toaster />);
    const onClose = vi.fn();

    act(() => {
      toast("Pedido arquivado", { action: { label: "Desfazer", onSelect: () => {} }, onClose });
    });
    act(() => {
      vi.advanceTimersByTime(8100);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith("timeout");
  });

  it("com action, o duration do Toaster maior que 8 s vale, e o da chamada sempre vence", () => {
    render(<Toaster duration={12_000} />);
    const onClose = vi.fn();
    const onShortClose = vi.fn();
    const action = { label: "Desfazer", onSelect: () => {} };

    act(() => {
      toast("Pedido arquivado", { action, onClose });
      toast("Fatura emitida", { action, duration: 2000, onClose: onShortClose });
    });
    act(() => {
      vi.advanceTimersByTime(9000);
    });

    expect(onClose).not.toHaveBeenCalled();
    expect(onShortClose).toHaveBeenCalledWith("timeout");
  });

  it("actionDuration do Toaster vira o tempo do toast com ação, e o da chamada vence", () => {
    render(<Toaster actionDuration={10_000} />);
    const onClose = vi.fn();
    const onShortClose = vi.fn();
    const action = { label: "Desfazer", onSelect: () => {} };

    act(() => {
      toast("Pedido arquivado", { action, onClose });
      toast("Fatura emitida", { action, duration: 2000, onClose: onShortClose });
    });
    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(onShortClose).toHaveBeenCalledWith("timeout");

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(onClose).toHaveBeenCalledWith("timeout");
  });

  it("actionDuration menor que o duration do Toaster perde para o duration", () => {
    render(<Toaster duration={12_000} actionDuration={3000} />);
    const onClose = vi.fn();

    act(() => {
      toast("Pedido arquivado", { action: { label: "Desfazer", onSelect: () => {} }, onClose });
    });
    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(onClose).toHaveBeenCalledWith("timeout");
  });

  it("ação com show false não é desenhada", () => {
    render(<Toaster />);

    act(() => {
      toast("Pedido arquivado", { action: { label: "Desfazer", onSelect: () => {}, show: false } });
    });
    tick();

    expect(screen.getByText("Pedido arquivado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Desfazer" })).not.toBeInTheDocument();
  });

  it("sem clique, onClose timeout uma vez", () => {
    render(<Toaster />);
    const onClose = vi.fn();

    act(() => {
      toast.success("Pedido salvo", { onClose });
    });
    act(() => {
      vi.advanceTimersByTime(4100);
    });
    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith("timeout");
  });

  it("dismissible false tira o fechar", () => {
    render(<Toaster />);

    act(() => {
      toast.info("Sincronizando estoque", { dismissible: false });
    });
    tick();

    expect(screen.getByText("Sincronizando estoque")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Fechar notificação" })).not.toBeInTheDocument();
  });

  it("toast.loading fica até ser trocado pelo mesmo id", () => {
    render(<Toaster />);

    act(() => {
      toast.loading("Exportando clientes", { id: "export" });
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByText("Exportando clientes")).toBeInTheDocument();

    act(() => {
      toast.success("Clientes exportados", { id: "export" });
    });
    tick();

    expect(screen.queryByText("Exportando clientes")).not.toBeInTheDocument();
    expect(screen.getByText("Clientes exportados")).toBeInTheDocument();
  });

  it("toast.promise chama onClose uma vez, só no toast final", async () => {
    render(<Toaster />);
    const onClose = vi.fn();
    const job = deferred<void>();

    act(() => {
      void toast.promise(
        job.promise,
        { loading: "Enviando faturas", success: "Faturas enviadas", error: "Falhou" },
        { onClose },
      );
    });

    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      job.resolve();
      await job.promise;
    });
    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith("timeout");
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
    // Sem host, o `toast` avisa no console; o aviso em si tem teste próprio.
    vi.spyOn(console, "error").mockImplementation(() => {});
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
    const onSelect = vi.fn(() => calls.push("action"));
    const onDismiss = vi.fn(() => calls.push("dismiss"));
    render(
      <KitProvider>
        <ToastCard
          tone="info"
          title="Pedido arquivado"
          action={{ label: "Desfazer", onSelect }}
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

  it("headingLevel da prop vence o da chave Toast; sem prop vale o da chave", () => {
    render(
      <KitProvider>
        <KitDefaults value={{ Toast: { headingLevel: 3 } }}>
          <ToastCard tone="info" title="Do padrão" onDismiss={() => {}} />
          <ToastCard tone="info" title="Da prop" headingLevel={5} onDismiss={() => {}} />
        </KitDefaults>
      </KitProvider>,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Do padrão" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 5, name: "Da prop" })).toBeInTheDocument();
  });
});

describe("toast.custom", () => {
  it("desenha o conteúdo do app sem o cartão do kit", async () => {
    render(<Toaster />);

    act(() => {
      toast.custom(() => <div>Recibo do pedido PED-1042</div>);
    });

    const content = await screen.findByText("Recibo do pedido PED-1042");
    expect(content.closest("[data-slot=toast]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Fechar notificação" })).not.toBeInTheDocument();
  });

  it("close() fecha o toast e chama o onClose com dismiss", async () => {
    const onClose = vi.fn();
    render(<Toaster />);

    act(() => {
      toast.custom(({ close }) => <button onClick={close}>Abrir recibo</button>, { onClose });
    });

    fireEvent.click(await screen.findByRole("button", { name: "Abrir recibo" }));

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Abrir recibo" })).not.toBeInTheDocument(),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith("dismiss");
  });

  it("o render recebe o id, e o mesmo id substitui o toast na tela", async () => {
    render(<Toaster />);
    let received: unknown;

    act(() => {
      toast.custom(
        ({ id }) => {
          received = id;
          return <div>Enviando a fatura</div>;
        },
        { id: "fatura" },
      );
    });
    expect(await screen.findByText("Enviando a fatura")).toBeInTheDocument();
    expect(received).toBe("fatura");

    act(() => {
      toast.custom(() => <div>Fatura enviada</div>, { id: "fatura" });
    });

    expect(await screen.findByText("Fatura enviada")).toBeInTheDocument();
    expect(screen.queryByText("Enviando a fatura")).not.toBeInTheDocument();
  });

  it("dismissible false tira o gesto de arrastar", async () => {
    render(<Toaster />);

    act(() => {
      toast.custom(() => <div>Fatura em processamento</div>, { dismissible: false });
    });

    const content = await screen.findByText("Fatura em processamento");
    expect(content.closest("[data-sonner-toast]")).toHaveAttribute("data-dismissible", "false");
  });

  it("com title, o anúncio é o título e o conteúdo sai do anúncio", async () => {
    render(<Toaster />);

    act(() => {
      toast.custom(() => <div>PED-1042 · R$ 120,00</div>, { title: "Pedido pago" });
    });

    const content = await screen.findByText("PED-1042 · R$ 120,00");
    expect(content.closest("[aria-live=off]")).not.toBeNull();
    expect(screen.getByText("Pedido pago")).toHaveClass("sr-only");
  });
});

describe("Toast: ação com rótulo em nó", () => {
  it("o nome do botão é o textValue", async () => {
    render(<Toaster />);

    act(() => {
      toast("Pedido arquivado", {
        action: {
          label: <strong>Desfazer</strong>,
          textValue: "Desfazer arquivamento",
          onSelect: () => {},
        },
      });
    });

    expect(
      await screen.findByRole("button", { name: "Desfazer arquivamento" }),
    ).toBeInTheDocument();
  });
});
