import { describe, expect, it } from "vitest";

import { buildNav, neighbors, type ContentEntry } from "./nav";

function entry(fields: Partial<ContentEntry> & Pick<ContentEntry, "slug" | "section">) {
  return {
    locale: "pt-BR",
    title: fields.slug,
    description: "",
    order: 0,
    ...fields,
  } satisfies ContentEntry;
}

// Fora de ordem de propósito: seção, categoria, `order` e título embaralhados.
const entries: ContentEntry[] = [
  entry({ slug: "primitivos/entradas", section: "primitivos", title: "Entradas" }),
  entry({ slug: "componentes/toast", section: "componentes", group: "feedback", title: "Toast" }),
  entry({ slug: "componentes/app-bar", section: "componentes", group: "casca", title: "AppBar" }),
  entry({ slug: "componentes/alert", section: "componentes", group: "feedback", title: "Alert" }),
  entry({ slug: "estilos/cor", section: "estilos", title: "Cor", order: 1 }),
  entry({ slug: "comecar/temas", section: "comecar", title: "Temas", order: 2 }),
  entry({ slug: "comecar/instalacao", section: "comecar", title: "Instalação", order: 1 }),
  entry({ slug: "componentes/tabs", section: "componentes", group: "navegacao", title: "Tabs" }),
  entry({ slug: "conceitos/customizacao", section: "conceitos", title: "Customização" }),
  entry({ slug: "estilos/tipografia", section: "estilos", title: "Tipografia", order: 1 }),
  entry({ slug: "components/button", section: "componentes", group: "casca", locale: "en" }),
];

function titles(nav: ReturnType<typeof buildNav>) {
  return nav.map((section) => ({
    id: section.id,
    groups: section.groups.map((group) => ({
      id: group.id,
      links: group.links.map((link) => link.title),
    })),
  }));
}

describe("buildNav", () => {
  it("segue a ordem fixa das seções e das categorias, depois `order` e título", () => {
    expect(titles(buildNav(entries, "pt-BR"))).toEqual([
      { id: "comecar", groups: [{ id: "comecar", links: ["Instalação", "Temas"] }] },
      { id: "conceitos", groups: [{ id: "conceitos", links: ["Customização"] }] },
      { id: "estilos", groups: [{ id: "estilos", links: ["Cor", "Tipografia"] }] },
      {
        id: "componentes",
        groups: [
          { id: "casca", links: ["AppBar"] },
          { id: "navegacao", links: ["Tabs"] },
          { id: "feedback", links: ["Alert", "Toast"] },
        ],
      },
      { id: "primitivos", groups: [{ id: "primitivos", links: ["Entradas"] }] },
    ]);
  });

  it("põe a página de entrada de Componentes (sem categoria) antes das categorias", () => {
    const all = entry({ slug: "componentes", section: "componentes", title: "Todos" });
    const nav = buildNav([...entries, all], "pt-BR");
    const groups = nav.find((section) => section.id === "componentes")?.groups ?? [];
    expect(groups[0]).toEqual({
      id: "componentes",
      links: [{ slug: "componentes", title: "Todos", href: "/componentes" }],
    });
    expect(groups.map((group) => group.id)).toEqual([
      "componentes",
      "casca",
      "navegacao",
      "feedback",
    ]);
  });

  it("separa Começar em dois grupos: as páginas sem grupo e depois as Receitas", () => {
    const recipes = [
      entry({ slug: "comecar/filtro", section: "comecar", group: "receitas", title: "Filtro" }),
      entry({ slug: "comecar/lista", section: "comecar", group: "receitas", order: -1 }),
    ];
    const [comecar] = titles(buildNav([...recipes, ...entries], "pt-BR"));
    expect(comecar).toEqual({
      id: "comecar",
      groups: [
        { id: "comecar", links: ["Instalação", "Temas"] },
        { id: "receitas", links: ["comecar/lista", "Filtro"] },
      ],
    });
  });

  it("dá a cada link o endereço do idioma", () => {
    const [comecar] = buildNav(entries, "pt-BR");
    expect(comecar.groups[0].links[0].href).toBe("/comecar/instalacao");
  });

  it("completa outro idioma com as páginas do pt-BR sem tradução, no prefixo dele", () => {
    const nav = buildNav(entries, "en");
    const casca = nav.find((section) => section.id === "componentes")?.groups[0];
    expect(casca?.links.map((link) => link.href)).toEqual([
      "/en/componentes/app-bar",
      "/en/components/button",
    ]);
  });
});

describe("neighbors", () => {
  const nav = buildNav(entries, "pt-BR");

  it("dá a anterior e a próxima dentro da seção", () => {
    const { prev, next } = neighbors(nav, "comecar/temas");
    expect(prev?.title).toBe("Instalação");
    expect(next?.title).toBe("Customização");
  });

  it("atravessa a fronteira de seção e de categoria", () => {
    expect(neighbors(nav, "estilos/tipografia").next?.title).toBe("AppBar");
    expect(neighbors(nav, "componentes/tabs").next?.title).toBe("Alert");
    expect(neighbors(nav, "primitivos/entradas").prev?.title).toBe("Toast");
  });

  it("não tem anterior na primeira nem próxima na última", () => {
    expect(neighbors(nav, "comecar/instalacao").prev).toBeUndefined();
    expect(neighbors(nav, "primitivos/entradas").next).toBeUndefined();
  });

  it("vai da última página sem grupo à primeira Receita, e dela a Conceitos", () => {
    const withRecipes = buildNav(
      [
        ...entries,
        entry({ slug: "comecar/lista", section: "comecar", group: "receitas", title: "Lista" }),
        entry({ slug: "comecar/filtro", section: "comecar", group: "receitas", title: "Filtro" }),
      ],
      "pt-BR",
    );
    expect(neighbors(withRecipes, "comecar/temas").next?.title).toBe("Filtro");
    expect(neighbors(withRecipes, "comecar/lista").next?.title).toBe("Customização");
    expect(neighbors(withRecipes, "conceitos/customizacao").prev?.title).toBe("Lista");
  });

  it("não acha vizinhos de um slug fora da navegação", () => {
    expect(neighbors(nav, "nao-existe")).toEqual({});
  });
});
