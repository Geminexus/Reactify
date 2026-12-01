import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { KitProvider } from "./kit-provider";
import type { DataState } from "./data-state";
import { QueryState } from "../components/feedback/query-state/query-state";
import { ActionBar } from "../components/actions/action-bar/action-bar";

const empty = { title: "Nenhum agente ainda" };

function failed(error: unknown): DataState<string[]> {
  return { status: "error", data: undefined, error, isFetching: false, refetch: vi.fn() };
}

function renderFailed(error: unknown) {
  return (
    <QueryState query={failed(error)} empty={empty}>
      {() => null}
    </QueryState>
  );
}

describe("KitProvider", () => {
  it("sem provider, o botão de tentar de novo usa o texto padrão", () => {
    render(renderFailed(new Error("Failed to fetch")));
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("a mensagem passada ao provider substitui a padrão", () => {
    render(
      <KitProvider messages={{ retry: "Recarregar" }}>
        {renderFailed(new Error("Failed to fetch"))}
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Recarregar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });

  it("mensagem passada como undefined mantém a padrão", () => {
    render(
      <KitProvider messages={{ retry: undefined }}>
        {renderFailed(new Error("Failed to fetch"))}
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("sem provider, a ação com href do ActionBar vira um <a href> comum", () => {
    render(<ActionBar actions={[{ id: "history", label: "Ver execuções", href: "/runs" }]} />);
    expect(screen.getByRole("link", { name: "Ver execuções" })).toHaveAttribute("href", "/runs");
  });
});

describe("QueryState com DataState", () => {
  it("erro 403 em objeto simples mostra sem acesso e não oferece tentar de novo", () => {
    render(renderFailed({ status: 403 }));
    expect(screen.getByText(/sem acesso/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });
});
