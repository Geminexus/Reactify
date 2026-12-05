import { describe, expect, it } from "vitest";

import { isExternalHref, matchActivePath } from "./active-path";
import { findActiveNavId, type NavConfig } from "../components/shell/nav/nav";

describe("matchActivePath", () => {
  it("vence o href mais longo que é prefixo do caminho, sem a query", () => {
    const candidates = [
      { id: "home", href: "/" },
      { id: "orders", href: "/pedidos" },
      { id: "order", href: "/pedidos/42" },
    ];
    expect(matchActivePath(candidates, "/pedidos/42?aba=itens")).toBe("order");
  });

  it("só casa por segmento inteiro: /pedidos-antigos não casa /pedidos", () => {
    expect(matchActivePath([{ id: "orders", href: "/pedidos" }], "/pedidos-antigos")).toBe(
      undefined,
    );
  });

  it("o href / só casa o caminho exato", () => {
    const candidates = [{ id: "home", href: "/" }];
    expect(matchActivePath(candidates, "/")).toBe("home");
    expect(matchActivePath(candidates, "/pedidos")).toBe(undefined);
  });

  it("com exact, o filho do caminho não casa", () => {
    const candidates = [{ id: "orders", href: "/pedidos", exact: true }];
    expect(matchActivePath(candidates, "/pedidos")).toBe("orders");
    expect(matchActivePath(candidates, "/pedidos/42")).toBe(undefined);
  });

  it("ignora a barra final e o hash", () => {
    const candidates = [{ id: "orders", href: "/pedidos/" }];
    expect(matchActivePath(candidates, "/pedidos")).toBe("orders");
    expect(matchActivePath(candidates, "/pedidos/#topo")).toBe("orders");
  });

  it("ignora candidato desabilitado e href externo", () => {
    const candidates = [
      { id: "off", href: "/pedidos", disabled: true },
      { id: "reason", href: "/pedidos", disabled: "Sem permissão" },
      { id: "site", href: "https://example.com/pedidos" },
      { id: "proto", href: "//example.com/pedidos" },
      { id: "mail", href: "mailto:a@example.com" },
    ];
    expect(matchActivePath(candidates, "/pedidos")).toBe(undefined);
  });

  it.each(["", "#", "#secao", "?q=1"])("ignora o href sem caminho (%j)", (href) => {
    expect(matchActivePath([{ id: "x", href }], "/pedidos")).toBe(undefined);
  });

  it("no empate, vence o primeiro da config", () => {
    const candidates = [
      { id: "first", href: "/pedidos" },
      { id: "second", href: "/pedidos/" },
    ];
    expect(matchActivePath(candidates, "/pedidos/42")).toBe("first");
  });
});

describe("findActiveNavId", () => {
  const nav: NavConfig = [
    {
      id: "main",
      items: [
        { id: "home", label: "Início", href: "/" },
        { id: "orders", label: "Pedidos", href: "/pedidos" },
        { type: "action", id: "logout", label: "Sair", onSelect: () => {} },
        {
          id: "catalog",
          label: "Cadastros",
          children: [
            { id: "products", label: "Produtos", href: "/produtos" },
            { id: "stock", label: "Estoque", href: "/estoque", exact: true },
          ],
        },
      ],
    },
  ];

  it("acha o link de primeiro nível", () => {
    expect(findActiveNavId(nav, "/pedidos/42")).toBe("orders");
  });

  it("acha o filho de um grupo e devolve o id dele", () => {
    expect(findActiveNavId(nav, "/produtos/7")).toBe("products");
    expect(findActiveNavId(nav, "/estoque")).toBe("stock");
    expect(findActiveNavId(nav, "/estoque/9")).toBe(undefined);
  });

  it("sem casamento, devolve undefined", () => {
    expect(findActiveNavId(nav, "/outra")).toBe(undefined);
  });

  it("/\\host é outro site para o navegador: nunca é a página aberta", () => {
    const outside: NavConfig = [
      { id: "main", items: [{ id: "evil", label: "Promoções", href: "/\\evil.site" }] },
    ];
    expect(findActiveNavId(outside, "/\\evil.site")).toBe(undefined);
  });
});

describe("isExternalHref", () => {
  it.each([
    "https://example.com/pedidos",
    "mailto:a@example.com",
    "//example.com/pedidos",
    "/\\example.com/pedidos",
    "\\\\example.com/pedidos",
    "/\t/example.com/pedidos",
    "java\nscript:alert(1)",
  ])("leva para fora do app (%j)", (href) => {
    expect(isExternalHref(href)).toBe(true);
  });

  it.each(["/pedidos/42", "pedidos/42", "#topo", "?q=1", ""])("fica no app (%j)", (href) => {
    expect(isExternalHref(href)).toBe(false);
  });
});
