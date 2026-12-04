import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { QueryState } from "./query-state";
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

    expect(screen.getByText("Nenhum contato ainda").closest("[data-slot=empty]")).toHaveClass(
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
