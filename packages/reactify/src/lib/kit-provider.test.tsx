import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { KitProvider, type LinkRenderProps } from "./kit-provider";
import { useFormat } from "./use-format";
import type { DataState } from "./data-state";
import { QueryState } from "../components/feedback/query-state/query-state";
import { ActionBar } from "../components/actions/action-bar/action-bar";

const empty = { title: "Nenhum pedido ainda" };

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
    render(<ActionBar actions={[{ id: "history", label: "Ver pedidos", href: "/orders" }]} />);
    expect(screen.getByRole("link", { name: "Ver pedidos" })).toHaveAttribute("href", "/orders");
  });
});

describe("QueryState com DataState", () => {
  it("erro 403 em objeto simples mostra sem acesso e não oferece tentar de novo", () => {
    render(renderFailed({ status: 403 }));
    expect(screen.getByText(/sem acesso/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });
});

function routerLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a href={href} data-router="" {...props}>
      {children}
    </a>
  );
}

function FormattedTotal() {
  const { formatNumber } = useFormat();
  return <p>total: {formatNumber("integer", 1234)}</p>;
}

describe("KitProvider aninhado", () => {
  it("herda do provider de fora o link, as mensagens e o locale que não passa", () => {
    render(
      <KitProvider linkRenderer={routerLink} messages={{ retry: "Recarregar" }} locale="en-US">
        <KitProvider currency="USD">
          {renderFailed(new Error("Failed to fetch"))}
          <ActionBar actions={[{ id: "orders", label: "Ver pedidos", href: "/orders" }]} />
          <FormattedTotal />
        </KitProvider>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Recarregar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver pedidos" })).toHaveAttribute("data-router");
    expect(screen.getByText("total: 1,234")).toBeInTheDocument();
  });

  it("o que o provider de dentro passa vale só dentro dele", () => {
    render(
      <KitProvider messages={{ retry: "Recarregar" }}>
        <FormattedTotal />
        <section aria-label="dentro">
          <KitProvider locale="en-US" messages={{ dismissAlert: "Close" }}>
            <FormattedTotal />
            {renderFailed(new Error("Failed to fetch"))}
          </KitProvider>
        </section>
      </KitProvider>,
    );
    expect(screen.getByText("total: 1.234")).toBeInTheDocument();
    expect(screen.getByText("total: 1,234")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Recarregar" })).toBeInTheDocument();
  });
});
