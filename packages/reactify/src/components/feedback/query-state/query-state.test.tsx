import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { QueryState } from "./query-state";
import { Skeleton } from "../skeleton/skeleton";
import type { DataState } from "../../../lib/data-state";

const empty = { title: "Nenhum contato ainda", description: "Cadastre o primeiro contato." };

function renderState(query: Partial<DataState<string[]>>, isEmpty?: (d: string[]) => boolean) {
  const full: DataState<string[]> = {
    status: "success",
    data: undefined,
    error: null,
    isFetching: false,
    refetch: vi.fn(),
    ...query,
  };
  render(
    <QueryState
      query={full}
      isEmpty={isEmpty}
      empty={empty}
      skeleton={<div role="status" aria-label="Carregando contatos" />}
    >
      {(data) => (
        <ul aria-label="Contatos">
          {data.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      )}
    </QueryState>,
  );
  return full;
}

describe("QueryState", () => {
  it("mostra o skeleton enquanto pendente sem dado", () => {
    renderState({ status: "pending" });
    expect(screen.getByRole("status", { name: "Carregando contatos" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("erro 403 mostra 'sem acesso' e nenhum botão de tentar de novo", () => {
    renderState({
      status: "error",
      error: Object.assign(new Error("Forbidden"), { problem: { status: 403 } }),
    });
    expect(screen.getByText(/sem acesso/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });

  it("erro 403 com status no topo do erro também é sem acesso", () => {
    renderState({ status: "error", error: Object.assign(new Error("Forbidden"), { status: 403 }) });
    expect(screen.getByText(/sem acesso/i)).toBeInTheDocument();
  });

  it("outro erro mostra texto genérico e 'Tentar de novo' chama refetch", async () => {
    const query = renderState({ status: "error", error: new Error("Failed to fetch") });
    expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
    expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(query.refetch).toHaveBeenCalledTimes(1);
  });

  it("mostra o detalhe do servidor como texto secundário quando o erro o expõe", () => {
    renderState({
      status: "error",
      error: Object.assign(new Error("Bad Gateway"), {
        problem: { status: 502, detail: "O serviço de frete não respondeu." },
      }),
    });
    expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
    expect(screen.getByText("O serviço de frete não respondeu.")).toBeInTheDocument();
    expect(screen.queryByText("Bad Gateway")).not.toBeInTheDocument();
  });

  it("errorMessage substitui o texto genérico", () => {
    render(
      <QueryState
        query={{
          status: "error",
          data: undefined,
          error: new Error("x"),
          isFetching: false,
          refetch: vi.fn(),
        }}
        empty={empty}
        errorMessage="Não foi possível carregar os contatos."
      >
        {() => null}
      </QueryState>,
    );
    expect(screen.getByText("Não foi possível carregar os contatos.")).toBeInTheDocument();
  });

  it("erro com dado em tela mantém o conteúdo e avisa com 'Tentar de novo'", async () => {
    const query = renderState({
      status: "error",
      data: ["Ana Ribeiro"],
      error: new Error("Failed to fetch"),
    });
    expect(screen.getByRole("list", { name: "Contatos" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar");
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(query.refetch).toHaveBeenCalledTimes(1);
  });

  it("dado vazio por isEmpty mostra o estado vazio", () => {
    renderState({ data: [] }, (d) => d.length === 0);
    expect(screen.getByText("Nenhum contato ainda")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("dado presente mostra o conteúdo sem marca de atualizando", () => {
    renderState({ data: ["Ana Ribeiro"] }, (d) => d.length === 0);
    expect(screen.getByRole("list", { name: "Contatos" })).toBeInTheDocument();
    expect(screen.queryByText("Atualizando")).not.toBeInTheDocument();
  });

  it("isFetching com dado mostra o conteúdo mais a marca de atualizando", () => {
    renderState({ data: ["Ana Ribeiro"], isFetching: true });
    expect(screen.getByRole("list", { name: "Contatos" })).toBeInTheDocument();
    expect(screen.getByText("Atualizando")).toBeInTheDocument();
  });

  describe("anúncio de Atualizando", () => {
    const announced = () =>
      document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";
    const view = (isFetching: boolean) => (
      <QueryState
        query={{
          status: "success",
          data: ["Ana Ribeiro"],
          error: null,
          isFetching,
          refetch: vi.fn(),
        }}
      >
        {(data) => <p>{data[0]}</p>}
      </QueryState>
    );
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => {
      vi.useRealTimers();
      document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
    });

    it("recarga de 300 ms não anuncia", () => {
      const { rerender } = render(view(false));
      rerender(view(true));
      act(() => void vi.advanceTimersByTime(300));
      rerender(view(false));
      act(() => void vi.advanceTimersByTime(1000));
      expect(announced()).toBe("");
    });

    it("recarga de 500 ms anuncia uma vez", () => {
      const { rerender } = render(view(false));
      rerender(view(true));
      act(() => void vi.advanceTimersByTime(500));
      expect(announced()).toBe("Atualizando");
      expect(document.querySelectorAll('[data-kit-announcer="polite"] > div')).toHaveLength(1);
    });
  });
});

describe("QueryState classNames", () => {
  function renderCustom(query: Partial<DataState<string[]>>, isEmpty?: () => boolean) {
    const full: DataState<string[]> = {
      status: "success",
      data: undefined,
      error: null,
      isFetching: false,
      refetch: vi.fn(),
      ...query,
    };
    render(
      <KitDefaults
        value={{
          QueryState: {
            className: "custom-root-defaults",
            classNames: { title: "custom-title-defaults" },
          },
        }}
      >
        <QueryState
          query={full}
          isEmpty={isEmpty}
          empty={empty}
          className="custom-root"
          classNames={{
            title: "custom-title",
            description: "custom-description",
            action: "custom-action",
          }}
        >
          {() => <p>conteúdo</p>}
        </QueryState>
      </KitDefaults>,
    );
  }

  it("no erro, a raiz e as partes recebem a classe da instância e a dos padrões", () => {
    renderCustom({
      status: "error",
      error: Object.assign(new Error("x"), { detail: "Sem conexão com o servidor." }),
    });

    expect(screen.getByRole("alert")).toHaveClass("custom-root", "custom-root-defaults");
    expect(screen.getByText("Não foi possível carregar")).toHaveClass(
      "custom-title",
      "custom-title-defaults",
    );
    expect(screen.getByText("Sem conexão com o servidor.")).toHaveClass("custom-description");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toHaveClass("custom-action");
  });

  it("no vazio, a raiz e as partes recebem a classe", () => {
    renderCustom({ status: "success", data: [] }, () => true);

    expect(screen.getByText("Nenhum contato ainda").closest("[data-slot=query-state]")).toHaveClass(
      "custom-root",
    );
    expect(screen.getByText("Nenhum contato ainda")).toHaveClass("custom-title");
    expect(screen.getByText("Cadastre o primeiro contato.")).toHaveClass("custom-description");
  });

  it("no conteúdo, a raiz recebe a classe", () => {
    renderCustom({ status: "success", data: ["a"] });

    expect(screen.getByText("conteúdo").parentElement).toHaveClass("custom-root");
  });
});

describe("QueryState ação do vazio", () => {
  function renderEmpty(action: NonNullable<Parameters<typeof QueryState>[0]["empty"]>["action"]) {
    render(
      <QueryState
        query={{
          status: "success",
          data: [] as string[],
          error: null,
          isFetching: false,
          refetch: vi.fn(),
        }}
        isEmpty={(items) => items.length === 0}
        empty={{ title: "Nenhum pedido", action }}
      >
        {() => null}
      </QueryState>,
    );
  }

  it("ação do vazio com href vira link pelo linkRenderer", () => {
    renderEmpty({ label: "Ver pedidos", href: "/pedidos" });
    expect(screen.getByRole("link", { name: "Ver pedidos" })).toHaveAttribute("href", "/pedidos");
  });

  it("ação do vazio desabilitada com motivo descreve o motivo", () => {
    renderEmpty({ label: "Importar", onSelect: vi.fn(), disabled: "Sem permissão para importar" });
    expect(screen.getByRole("button", { name: "Importar" })).toHaveAccessibleDescription(
      "Sem permissão para importar",
    );
  });
});

describe("QueryState contrato da query", () => {
  const list = (data: string[]) => (
    <ul aria-label="Pedidos">
      {data.map((id) => (
        <li key={id}>{id}</li>
      ))}
    </ul>
  );

  it("sem isEmpty e sem empty, lista vazia mostra o vazio padrão do locale", () => {
    render(
      <KitProvider locale="en-US">
        <QueryState query={{ status: "success", data: [] as string[] }}>{list}</QueryState>
      </KitProvider>,
    );
    expect(screen.getByText("No items")).toBeInTheDocument();
  });

  it("erro sem refetch não oferece Tentar de novo", () => {
    render(
      <QueryState query={{ status: "error", error: new Error("x") }}>{() => null}</QueryState>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });

  it("o resultado do TanStack Query serve como query sem adaptador", () => {
    // Forma do `useQuery` (campos a mais incluídos), sem adaptador: se o tipo
    // de `query` recusar, o `make code:typecheck` reprova.
    const result = {
      status: "success" as const,
      data: ["PED-1201"],
      error: null,
      isFetching: false,
      isPending: false,
      isError: false,
      refetch: () => Promise.resolve({}),
    };
    render(<QueryState query={result}>{list}</QueryState>);
    expect(screen.getByRole("list", { name: "Pedidos" })).toHaveTextContent("PED-1201");
  });

  it("esqueleto próprio fica numa região de carregando", () => {
    render(
      <QueryState query={{ status: "pending" }} skeleton={<p>Montando a lista</p>}>
        {list}
      </QueryState>,
    );
    expect(screen.getByRole("status", { name: "Carregando" })).toContainElement(
      screen.getByText("Montando a lista"),
    );
  });

  it("esqueleto em objeto desenha o preset, que já anuncia", () => {
    render(
      <QueryState query={{ status: "pending" }} skeleton={{ preset: "list", rows: 2 }}>
        {list}
      </QueryState>,
    );
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("esqueleto em nó com o Skeleton de preset anuncia uma vez só", () => {
    render(
      <QueryState query={{ status: "pending" }} skeleton={<Skeleton preset="list" rows={2} />}>
        {list}
      </QueryState>,
    );
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("slots.error recebe o erro e o refetch", async () => {
    const refetch = vi.fn();
    const error = new Error("falhou");
    render(
      <QueryState
        query={{ status: "error", error, refetch }}
        slots={{
          error: ({ error: received, refetch: retry }) => (
            <button type="button" onClick={() => void retry?.()}>
              {`Falha: ${(received as Error).message}`}
            </button>
          ),
        }}
      >
        {() => null}
      </QueryState>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Falha: falhou" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("slots.loading em nó com skeleton avisa em dev e o slot vence", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <QueryState
        query={{ status: "pending" }}
        skeleton={{ preset: "text" }}
        slots={{ loading: <p>Carregando pedidos…</p> }}
      >
        {list}
      </QueryState>,
    );
    expect(screen.getByText("Carregando pedidos…")).toBeInTheDocument();
    // O slot em nó fica na região de carregando, uma só (o preset ignorado não desenha a dele).
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status", { name: "Carregando" })).toContainElement(
      screen.getByText("Carregando pedidos…"),
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("renderDefault"));
    warn.mockRestore();
  });

  it("o `hide` chega ao estado desenhado por slot e à raiz do estado padrão", () => {
    const { rerender } = render(
      <QueryState
        query={{ status: "error", error: new Error("falhou") }}
        hide="mobile"
        slots={{ error: () => <button type="button">Recarregar faturas</button> }}
      >
        {() => null}
      </QueryState>,
    );
    // O slot não recebe `className`: o invólucro leva a classe do `hide` e,
    // fora da faixa, `contents` (não muda o layout).
    const wrapper = () => screen.getByRole("button", { name: "Recarregar faturas" }).parentElement;
    expect(wrapper()).toHaveClass("contents", "max-md:hidden");
    rerender(
      <QueryState
        query={{ status: "error", error: new Error("falhou") }}
        hide
        slots={{ error: () => <button type="button">Recarregar faturas</button> }}
      >
        {() => null}
      </QueryState>,
    );
    // Sempre escondido: o `hidden` vence o `contents` no merge.
    expect(screen.getByText("Recarregar faturas").parentElement).toHaveClass("hidden");
    expect(screen.getByText("Recarregar faturas").parentElement).not.toHaveClass("contents");
    rerender(
      <QueryState query={{ status: "error", error: new Error("falhou") }} hide="mobile">
        {() => null}
      </QueryState>,
    );
    expect(screen.getByRole("alert")).toHaveClass("max-md:hidden");
  });

  it("o estado desenhado por slot sai em data-status, sem props nativas nem hide", () => {
    render(
      <QueryState
        query={{ status: "success", data: [] }}
        slots={{ empty: () => <p>Nenhum pedido no período</p> }}
      >
        {() => null}
      </QueryState>,
    );
    const root = screen.getByText("Nenhum pedido no período").closest("[data-slot=query-state]");
    expect(root).toHaveAttribute("data-status", "empty");
    expect(root).toHaveClass("contents");
  });

  it("skeleton null não desenha esqueleto nem região", () => {
    render(
      <QueryState query={{ status: "pending" }} skeleton={null}>
        {list}
      </QueryState>,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("o className do QueryState e o do preset chegam à região do esqueleto", () => {
    render(
      <QueryState
        query={{ status: "pending" }}
        className="da-lista"
        skeleton={{ preset: "list", className: "do-preset" }}
      >
        {list}
      </QueryState>,
    );
    expect(screen.getByRole("status")).toHaveClass("da-lista", "do-preset");
  });
});
