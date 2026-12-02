import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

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
