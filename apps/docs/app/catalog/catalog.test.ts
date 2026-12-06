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

  it("leva a peça coberta por uma página à âncora dela na página", () => {
    const withFamily = buildCatalog({
      apis,
      categories,
      pages: [{ component: "Button", href: "/componentes/campos-de-texto", covers: ["Tabs"] }],
      locale: "pt-BR",
    });
    const tabs = withFamily.flatMap((group) => group.items).find((item) => item.name === "Tabs");
    expect(tabs).toMatchObject({ href: "/componentes/campos-de-texto#tabs", hasPage: true });
  });

  it("diz em que página a peça coberta mora (o título da página), e a própria não", () => {
    const withFamily = buildCatalog({
      apis,
      categories,
      pages: [
        {
          component: "Button",
          title: "Botões",
          href: "/componentes/botoes",
          covers: ["Tabs"],
        },
      ],
      locale: "pt-BR",
    });
    const items = withFamily.flatMap((group) => group.items);
    expect(items.find((item) => item.name === "Tabs")?.memberOf).toBe("Botões");
    expect(items.find((item) => item.name === "Button")?.memberOf).toBeUndefined();
  });

  it("dá a âncora do membro em kebab-case (TextareaField → textarea-field)", () => {
    const fields = buildCatalog({
      apis: [{ name: "TextareaField", description: "Texto longo." }],
      categories: { TextareaField: "formulario" },
      pages: [
        { component: "TextField", href: "/componentes/campos-de-texto", covers: ["TextareaField"] },
      ],
      locale: "pt-BR",
    });
    expect(fields[0].items[0]).toMatchObject({
      href: "/componentes/campos-de-texto#textarea-field",
      hasPage: true,
    });
  });

  it("lança quando duas páginas cobrem a mesma peça, dizendo as duas", () => {
    expect(() =>
      buildCatalog({
        apis,
        categories,
        pages: [
          { component: "Button", href: "/componentes/campos-de-texto", covers: ["Tabs"] },
          { component: "AppShell", href: "/componentes/casca", covers: ["Tabs"] },
        ],
        locale: "pt-BR",
      }),
    ).toThrow(/Tabs.*campos-de-texto.*casca/s);
  });

  it("lança quando uma peça tem página própria e é coberta por outra", () => {
    expect(() =>
      buildCatalog({
        apis,
        categories,
        pages: [
          { component: "Button", href: "/componentes/button" },
          { component: "Tabs", href: "/componentes/tabs", covers: ["Button"] },
        ],
        locale: "pt-BR",
      }),
    ).toThrow(/Button.*componentes\/button.*componentes\/tabs/s);
  });

  it("lança quando a página põe o próprio `name` nos membros", () => {
    expect(() =>
      buildCatalog({
        apis,
        categories,
        pages: [{ component: "Button", href: "/componentes/button", covers: ["Button"] }],
        locale: "pt-BR",
      }),
    ).toThrow(/"Button" já é o name da página \/componentes\/button/);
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
