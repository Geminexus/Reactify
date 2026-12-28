import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { Card } from "../../content/card/card";
import { QueryState } from "./query-state";
import { preloadAlert } from "../alert/lazy-alert";
import { Skeleton } from "../skeleton/skeleton";
import type { DataState } from "../../../lib/data-state";

// O aviso do erro com dado antigo chega sob demanda; com o módulo baixado, o
// `getBy` logo depois do `render` o acha.
beforeAll(async () => {
  await preloadAlert();
});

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

  it("isPlaceholderData marca o conteúdo como o dado de antes", () => {
    renderState({ data: ["Ana Ribeiro"], isFetching: true, isPlaceholderData: true });
    const root = screen.getByRole("list", { name: "Contatos" }).closest("[data-slot=query-state]");
    expect(root).toHaveAttribute("data-placeholder");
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

describe("QueryState erro por tipo", () => {
  function renderError(
    error: unknown,
    props: Partial<Parameters<typeof QueryState<string[]>>[0]> = {},
  ) {
    const refetch = vi.fn();
    render(
      <QueryState {...props} query={{ status: "error", error, refetch }}>
        {() => null}
      </QueryState>,
    );
    return refetch;
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("5xx mostra a dica de servidor e Tentar de novo", () => {
    renderError({ status: 503 });
    expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
    expect(screen.getByText("Tente de novo em instantes.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveAttribute("data-error-kind", "server");
  });

  it("falha do fetch sem conexão mostra Sem conexão", () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    renderError(new TypeError("Failed to fetch"));
    expect(screen.getByText("Sem conexão")).toBeInTheDocument();
    expect(screen.getByText("Confira a internet e tente de novo.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveAttribute("data-error-kind", "offline");
  });

  it("404 e 401 não oferecem Tentar de novo", () => {
    renderError({ status: 404 });
    expect(screen.getByText("Não encontrado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
    cleanup();
    renderError({ problem: { status: 401 } });
    expect(screen.getByText("Sessão expirada")).toBeInTheDocument();
    expect(screen.getByText("Entre de novo para continuar.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });

  it("403 segue sem acesso, com data-status forbidden e o tipo", () => {
    renderError({ status: 403 });
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-status", "forbidden");
    expect(alert).toHaveAttribute("data-error-kind", "forbidden");
    expect(screen.getByText("Sem acesso")).toBeInTheDocument();
  });

  it("error em função troca a ação de um tipo e deixa os outros no padrão", () => {
    const error = ({ kind }: { kind: string }) =>
      kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined;
    renderError({ status: 401 }, { error });
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/entrar");
    cleanup();
    renderError({ status: 500 }, { error });
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
  });

  it("error em objeto troca título, dica e tira a ação com null", () => {
    renderError(
      { status: 500 },
      { error: { title: "Pedidos fora do ar", hint: "Já avisamos o time.", action: null } },
    );
    expect(screen.getByText("Pedidos fora do ar")).toBeInTheDocument();
    expect(screen.getByText("Já avisamos o time.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("a descrição prefere a dica do app, depois o detalhe do servidor, depois a do tipo", () => {
    renderError({ status: 502, detail: "O serviço de frete não respondeu." });
    expect(screen.getByText("O serviço de frete não respondeu.")).toBeInTheDocument();
    expect(screen.queryByText("Tente de novo em instantes.")).not.toBeInTheDocument();
    cleanup();
    renderError(
      { status: 502, detail: "O serviço de frete não respondeu." },
      { error: { hint: "Os fretes voltam em minutos." } },
    );
    expect(screen.getByText("Os fretes voltam em minutos.")).toBeInTheDocument();
    expect(screen.queryByText("O serviço de frete não respondeu.")).not.toBeInTheDocument();
  });

  it("slots.error recebe o tipo da falha", () => {
    render(
      <QueryState
        query={{ status: "error", error: { status: 404 } }}
        slots={{ error: ({ kind }) => <p>{`Tipo: ${kind}`}</p> }}
      >
        {() => null}
      </QueryState>,
    );
    expect(screen.getByText("Tipo: notFound")).toBeInTheDocument();
  });

  it("erro com dado em tela usa o título e a dica do tipo", () => {
    render(
      <QueryState query={{ status: "error", error: { status: 503 }, data: ["PED-1"] }}>
        {(ids) => <p>{ids[0]}</p>}
      </QueryState>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar");
    expect(screen.getByRole("alert")).toHaveTextContent("Tente de novo em instantes.");
    expect(screen.getByText("PED-1")).toBeInTheDocument();
  });
});

describe("QueryState título e moldura", () => {
  it("headingLevel dá ao título do vazio e do erro o nível pedido", () => {
    render(
      <>
        <QueryState query={{ status: "success", data: [] as string[] }} headingLevel={2}>
          {() => null}
        </QueryState>
        <QueryState query={{ status: "error", error: { status: 500 } }} headingLevel={3}>
          {() => null}
        </QueryState>
      </>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Nenhum item" })).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 3, name: "Não foi possível carregar" }),
    ).toBeVisible();
  });

  it("dentro de um Card o vazio fica sem moldura; a prop frame vence", () => {
    render(
      <Card title="Pedidos">
        <QueryState data-testid="contexto" query={{ status: "success", data: [] as string[] }}>
          {() => null}
        </QueryState>
        <QueryState
          data-testid="prop"
          frame="dashed"
          query={{ status: "success", data: [] as string[] }}
        >
          {() => null}
        </QueryState>
      </Card>,
    );
    expect(screen.getByTestId("contexto")).toHaveAttribute("data-frame", "none");
    expect(screen.getByTestId("prop")).toHaveAttribute("data-frame", "dashed");
  });

  it("classNames.state vai ao quadro e classNames.content ao conteúdo", () => {
    const query = { status: "success", data: [] as string[] } as const;
    render(
      <>
        <QueryState query={query} classNames={{ state: "quadro", content: "conteudo" }}>
          {() => null}
        </QueryState>
        <QueryState
          query={{ status: "success", data: ["PED-1"] }}
          classNames={{ state: "quadro", content: "conteudo" }}
        >
          {(ids) => <p>{ids[0]}</p>}
        </QueryState>
      </>,
    );
    const frame = screen.getByText("Nenhum item").closest("[data-slot=query-state]");
    expect(frame).toHaveClass("quadro");
    expect(frame).not.toHaveClass("conteudo");
    const content = screen.getByText("PED-1").parentElement;
    expect(content).toHaveClass("conteudo");
    expect(content).not.toHaveClass("quadro");
  });

  it("o tamanho em classNames.description vence o herdado no erro com dado", () => {
    render(
      <QueryState
        query={{ status: "error", error: { status: 503 }, data: ["PED-1"] }}
        classNames={{ description: "text-meta" }}
      >
        {(ids) => <p>{ids[0]}</p>}
      </QueryState>,
    );
    const hint = screen.getByText("Tente de novo em instantes.");
    expect(hint).toHaveClass("text-meta");
    expect(hint.className).not.toMatch(/inherit/);
  });
});

describe("QueryState fix 1", () => {
  it("o erro com dado em tela leva o data-error-kind", () => {
    render(
      <QueryState
        data-testid="raiz"
        query={{ status: "error", error: { status: 503 }, data: ["PED-1"] }}
      >
        {(ids) => <p>{ids[0]}</p>}
      </QueryState>,
    );
    expect(screen.getByTestId("raiz")).toHaveAttribute("data-error-kind", "server");
  });

  it("o erro e o sem acesso desenhados por slot levam o data-error-kind", () => {
    render(
      <>
        <QueryState
          data-testid="erro"
          query={{ status: "error", error: { status: 404 } }}
          slots={{ error: <p>Falhou</p> }}
        >
          {() => null}
        </QueryState>
        <QueryState
          data-testid="sem-acesso"
          query={{ status: "error", error: { status: 403 } }}
          slots={{ forbidden: <p>Peça acesso</p> }}
        >
          {() => null}
        </QueryState>
      </>,
    );
    expect(screen.getByTestId("erro")).toHaveAttribute("data-error-kind", "notFound");
    expect(screen.getByTestId("sem-acesso")).toHaveAttribute("data-error-kind", "forbidden");
  });

  it("null em title, hint e icon do error tira a parte", () => {
    render(
      <QueryState
        data-testid="raiz"
        query={{ status: "error", error: { status: 503 } }}
        error={{ title: null, hint: null, icon: null }}
      >
        {() => null}
      </QueryState>,
    );
    const root = screen.getByTestId("raiz");
    expect(root.querySelector("[data-slot=empty-state-title]")).toBeNull();
    expect(root.querySelector("[data-slot=empty-state-description]")).toBeNull();
    expect(root.querySelector("[data-slot=empty-state-icon]")).toBeNull();
  });

  it("ação do app com show: false devolve o Tentar de novo", () => {
    render(
      <QueryState
        query={{ status: "error", error: { status: 503 }, refetch: vi.fn() }}
        error={{ action: { label: "Abrir chamado", href: "/chamados", show: false } }}
      >
        {() => null}
      </QueryState>,
    );
    expect(screen.queryByRole("link", { name: "Abrir chamado" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("a chave EmptyState do KitDefaults vale no vazio e no erro do QueryState", () => {
    render(
      <KitDefaults value={{ EmptyState: { frame: "dashed", headingLevel: 2 } }}>
        <QueryState data-testid="vazio" query={{ status: "success", data: [] as string[] }}>
          {() => null}
        </QueryState>
        <QueryState data-testid="erro" query={{ status: "error", error: { status: 500 } }}>
          {() => null}
        </QueryState>
      </KitDefaults>,
    );
    expect(screen.getByTestId("vazio")).toHaveAttribute("data-frame", "dashed");
    expect(screen.getByTestId("erro")).toHaveAttribute("data-frame", "dashed");
    expect(screen.getByRole("heading", { level: 2, name: "Nenhum item" })).toBeVisible();
  });

  it("a ação do app e o Tentar de novo têm o mesmo peso no erro", () => {
    render(
      <>
        <QueryState query={{ status: "error", error: { status: 500 }, refetch: vi.fn() }}>
          {() => null}
        </QueryState>
        <QueryState
          query={{ status: "error", error: { status: 401 } }}
          error={{ action: { label: "Entrar", onSelect: vi.fn() } }}
        >
          {() => null}
        </QueryState>
      </>,
    );
    const retry = screen.getByRole("button", { name: "Tentar de novo" });
    const login = screen.getByRole("button", { name: "Entrar" });
    expect(login.getAttribute("data-variant")).toBe(retry.getAttribute("data-variant"));
    expect(login.getAttribute("data-color")).toBe(retry.getAttribute("data-color"));
  });
});

describe("QueryState fix 2", () => {
  it("a ação destrutiva do app no erro fica na cor destrutiva", () => {
    render(
      <QueryState
        query={{ status: "error", error: { status: 500 } }}
        error={{ action: { label: "Descartar rascunho", destructive: true, onSelect: vi.fn() } }}
      >
        {() => null}
      </QueryState>,
    );
    expect(screen.getByRole("button", { name: "Descartar rascunho" })).toHaveAttribute(
      "data-color",
      "destructive",
    );
  });

  it("o slotProps.action do EmptyState chega ao botão do aviso com dado em tela", () => {
    render(
      <KitDefaults value={{ EmptyState: { slotProps: { action: { color: "primary" } } } }}>
        <QueryState
          query={{ status: "error", error: { status: 503 }, data: ["PED-1"], refetch: vi.fn() }}
        >
          {(ids) => <p>{ids[0]}</p>}
        </QueryState>
      </KitDefaults>,
    );
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toHaveAttribute(
      "data-color",
      "primary",
    );
  });

  it("slot que devolve o padrão não repete as props nativas", () => {
    const { container } = render(
      <>
        <QueryState
          id="erro-pedidos"
          query={{ status: "error", error: { status: 500 } }}
          slots={{ error: (_vars, renderDefault) => renderDefault() }}
        >
          {() => null}
        </QueryState>
        <QueryState
          id="vazio-pedidos"
          query={{ status: "success", data: [] as string[] }}
          slots={{ empty: (_vars, renderDefault) => renderDefault() }}
        >
          {() => null}
        </QueryState>
      </>,
    );
    expect(container.querySelectorAll("#erro-pedidos")).toHaveLength(1);
    expect(container.querySelectorAll("#vazio-pedidos")).toHaveLength(1);
  });
});

describe("QueryState vazio inline", () => {
  it("empty com layout inline desenha a linha apagada", () => {
    render(
      <QueryState
        query={{ status: "success", data: [] as string[] }}
        empty={{ title: "Nenhum pedido.", layout: "inline" }}
      >
        {() => null}
      </QueryState>,
    );
    expect(screen.getByText("Nenhum pedido.").closest("[data-slot=query-state]")).toHaveAttribute(
      "data-layout",
      "inline",
    );
  });
});

describe("QueryState vazio filtrado e recarga esmaecida", () => {
  const list = (data: string[]) => <ul aria-label="Contatos">{data.map((name) => name)}</ul>;

  it("com filtered, o vazio é o da busca e Limpar filtros chama o onClearFilters", async () => {
    const onClearFilters = vi.fn();
    render(
      <QueryState
        query={{ status: "success", data: [] as string[] }}
        empty={empty}
        filtered
        onClearFilters={onClearFilters}
      >
        {list}
      </QueryState>,
    );
    expect(screen.getByText("Nada encontrado com esses filtros")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum contato ainda")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });

  it("sem filtered, o emptyFiltered não entra e o vazio é o da coleção", () => {
    render(
      <QueryState
        query={{ status: "success", data: [] as string[] }}
        empty={empty}
        emptyFiltered={{ title: "Nenhum contato com esse nome" }}
        onClearFilters={() => {}}
      >
        {list}
      </QueryState>,
    );
    expect(screen.getByText("Nenhum contato ainda")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Limpar filtros" })).not.toBeInTheDocument();
  });

  it("refreshing fade mantém o conteúdo, sem a marca, e marca a região como ocupada", () => {
    render(
      <QueryState
        query={{ status: "success", data: ["Ana Ribeiro"], isFetching: true }}
        refreshing="fade"
      >
        {list}
      </QueryState>,
    );
    const root = screen.getByRole("list", { name: "Contatos" }).closest("[data-slot=query-state]");
    expect(root).toHaveAttribute("data-refreshing", "fade");
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Atualizando")).not.toBeInTheDocument();
  });
});
