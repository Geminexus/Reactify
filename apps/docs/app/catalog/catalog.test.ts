import { describe, expect, it } from "vitest";

import { buildCatalog, type CatalogApi } from "./catalog";

const apis: CatalogApi[] = [
  { name: "Tabs", description: "Abas." },
  { name: "Button", description: "Botão de ação." },
  { name: "TextFieldRenderer", description: "Interno.", internal: true },
  { name: "AppShell", description: "A casca." },
  { name: "ActionMenu", description: "Menu de ações." },
];

const categories = {
  Tabs: "navegacao",
  Button: "contencao",
  AppShell: "casca",
  ActionMenu: "contencao",
} as const;

const pages = [{ component: "Button", href: "/componentes/button" }];

describe("buildCatalog", () => {
  const catalog = buildCatalog({ apis, categories, pages, locale: "pt-BR" });

  it("agrupa as peças públicas por categoria, na ordem do menu e em ordem alfabética", () => {
    expect(
      catalog.map((group) => ({ id: group.id, names: group.items.map((item) => item.name) })),
    ).toEqual([
      { id: "casca", names: ["AppShell"] },
      { id: "contencao", names: ["ActionMenu", "Button"] },
      { id: "navegacao", names: ["Tabs"] },
    ]);
  });

  it("leva à página do componente quando existe e à página de API quando não", () => {
    const contencao = catalog.find((group) => group.id === "contencao")?.items ?? [];
    expect(contencao.map((item) => [item.name, item.href, item.hasPage])).toEqual([
      ["ActionMenu", "/api/ActionMenu", false],
      ["Button", "/componentes/button", true],
    ]);
  });

  it("dá o endereço da API no idioma pedido", () => {
    const en = buildCatalog({ apis, categories, pages: [], locale: "en" });
    expect(en[0].items[0].href).toBe("/en/api/AppShell");
  });

  it("deixa a peça interna de fora, mesmo sem categoria", () => {
    const names = catalog.flatMap((group) => group.items.map((item) => item.name));
    expect(names).not.toContain("TextFieldRenderer");
  });

  it("usa a frase da página do componente, quando ela existe", () => {
    const withSummary = buildCatalog({
      apis,
      categories,
      pages: [{ ...pages[0], group: "contencao", description: "Dispara uma ação." }],
      locale: "pt-BR",
    });
    const button = withSummary
      .flatMap((group) => group.items)
      .find((item) => item.name === "Button");
    expect(button?.description).toBe("Dispara uma ação.");
  });

  it("lança quando a página do componente diz outra categoria que o mapa", () => {
    expect(() =>
      buildCatalog({
        apis,
        categories,
        pages: [{ ...pages[0], group: "formulario" }],
        locale: "pt-BR",
      }),
    ).toThrow(/Button.*contencao.*formulario/s);
  });

  it("lança quando uma peça pública não tem categoria, dizendo onde pôr", () => {
    expect(() =>
      buildCatalog({
        apis: [...apis, { name: "Metric", description: "Número." }],
        categories,
        pages,
        locale: "pt-BR",
      }),
    ).toThrow(/Metric.*componentCategories/s);
  });
});
