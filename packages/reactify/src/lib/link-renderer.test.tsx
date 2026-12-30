import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

import { createLinkRenderer, splitHref } from "./link-renderer";

// Faz o papel do `Link` do router: mostra as props que recebeu.
function RouterLink({ to, ...props }: ComponentProps<"a"> & { to?: string }) {
  return <a data-router="" data-to={to} {...props} />;
}

function TanstackLink({
  to,
  search,
  hash,
  ...props
}: ComponentProps<"a"> & { to?: string; search?: unknown; hash?: string }) {
  return (
    <a
      data-to={to ?? "(rota aberta)"}
      data-search={JSON.stringify(search)}
      data-hash={hash}
      {...props}
    />
  );
}

describe("splitHref", () => {
  it("parte o caminho, a busca e a âncora", () => {
    expect(splitHref("/pedidos?pagina=2#itens")).toEqual({
      path: "/pedidos",
      search: "?pagina=2",
      hash: "itens",
    });
  });

  it("o `?` depois do `#` é parte da âncora", () => {
    expect(splitHref("/pedidos#itens?x=1")).toEqual({
      path: "/pedidos",
      search: "",
      hash: "itens?x=1",
    });
  });
});

describe("createLinkRenderer", () => {
  it("destino interno vai pelo Link, com as props do kit", () => {
    const linkRenderer = createLinkRenderer(RouterLink);
    render(linkRenderer("/pedidos/42", "Pedido 42", { className: "kit", "aria-current": "page" }));
    const link = screen.getByText("Pedido 42");
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("data-to", "/pedidos/42");
    expect(link).toHaveClass("kit");
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("destino externo fica num <a> comum, fora do router", () => {
    const linkRenderer = createLinkRenderer(RouterLink);
    render(linkRenderer("https://transportadora.com/rastreio", "Rastrear", { className: "kit" }));
    const link = screen.getByText("Rastrear");
    expect(link).not.toHaveAttribute("data-router");
    expect(link).toHaveAttribute("href", "https://transportadora.com/rastreio");
    expect(link).toHaveClass("kit");
  });

  it("no `next`, o destino vai em `href`", () => {
    const linkRenderer = createLinkRenderer("a", { router: "next" });
    render(linkRenderer("/clientes", "Clientes", {}));
    expect(screen.getByText("Clientes")).toHaveAttribute("href", "/clientes");
  });

  it("no `tanstack`, parte o destino em `to`, `search` (objeto) e `hash`", () => {
    const linkRenderer = createLinkRenderer(TanstackLink, { router: "tanstack" });
    render(linkRenderer("/pedidos?pagina=2&status=pago&tag=a&tag=b#itens", "Pedidos", {}));
    const link = screen.getByText("Pedidos");
    expect(link).toHaveAttribute("data-to", "/pedidos");
    expect(link).toHaveAttribute(
      "data-search",
      JSON.stringify({ pagina: 2, status: "pago", tag: ["a", "b"] }),
    );
    expect(link).toHaveAttribute("data-hash", "itens");
  });

  it("no `tanstack`, destino sem caminho não passa `to`, e o `parseSearch` do app vale", () => {
    const linkRenderer = createLinkRenderer(TanstackLink, {
      router: "tanstack",
      parseSearch: (search) => ({ bruto: search }),
    });
    render(linkRenderer("?pagina=2", "Página 2", {}));
    const link = screen.getByText("Página 2");
    expect(link).toHaveAttribute("data-to", "(rota aberta)");
    expect(link).toHaveAttribute("data-search", JSON.stringify({ bruto: "?pagina=2" }));
  });

  it("`linkProps` monta as props do destino e vence o `router`", () => {
    const linkRenderer = createLinkRenderer(RouterLink, {
      router: "next",
      linkProps: (href) => ({ to: `/app${href}` }),
    });
    render(linkRenderer("/estoque", "Estoque", {}));
    expect(screen.getByText("Estoque")).toHaveAttribute("data-to", "/app/estoque");
  });

  it("sem o Link, avisa em dev e cai no <a>", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    // @ts-expect-error uso inválido de propósito: o Link é obrigatório.
    const linkRenderer = createLinkRenderer(undefined);
    render(linkRenderer("/faturas", "Faturas", {}));
    expect(screen.getByText("Faturas")).toHaveAttribute("href", "/faturas");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("createLinkRenderer(Link)"));
    error.mockRestore();
  });
});
