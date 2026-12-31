import { describe, expect, it } from "vitest";

import { excerptParts, groupHits, relevantResults, topResults } from "./search-results";

describe("excerptParts", () => {
  it("separa os trechos marcados e decodifica as entidades", () => {
    expect(excerptParts("Use o <mark>Button</mark> &amp; o &lt;Chip&gt; &#8212; já")).toEqual([
      { text: "Use o ", mark: false },
      { text: "Button", mark: true },
      { text: " & o <Chip> — já", mark: false },
    ]);
  });

  it("tira outra marcação que venha no trecho", () => {
    expect(excerptParts("<em>a</em> <mark>b</mark>")).toEqual([
      { text: "a ", mark: false },
      { text: "b", mark: true },
    ]);
  });
});

describe("groupHits", () => {
  const result = (url: string, title: string, section?: string) => ({
    url,
    excerpt: title,
    meta: section ? { title, section } : { title },
  });

  it("agrupa por seção na ordem do menu, mantendo a ordem da busca dentro do grupo", () => {
    const groups = groupHits(
      [
        result("/api/Button/", "Button", "api"),
        result("/componentes/chip/", "Chip", "componentes"),
        result("/comecar/instalacao/", "Instalação", "comecar"),
        result("/componentes/button/", "Button", "componentes"),
      ],
      ["comecar", "componentes", "api"],
    );
    expect(groups.map((group) => group.section)).toEqual(["comecar", "componentes", "api"]);
    expect(groups[1].hits.map((hit) => hit.path)).toEqual([
      "/componentes/chip",
      "/componentes/button",
    ]);
  });

  it("tira do trecho o título da página repetido no começo (o h1 entra no texto)", () => {
    const [group] = groupHits(
      [
        {
          url: "/componentes/chip/",
          // O Pagefind marca o termo com o ponto que fecha o título.
          excerpt: "<mark>Chip.</mark> Marca o <mark>Chip</mark>",
          meta: { title: "Chip" },
        },
        { url: "/b/", excerpt: "<mark>Chipset</mark> novo", meta: { title: "Chip" } },
      ],
      [],
    );
    expect(group.hits[0].excerpt).toEqual([
      { text: "Marca o ", mark: false },
      { text: "Chip", mark: true },
    ]);
    // Outra palavra que só começa como o título fica.
    expect(group.hits[1].excerpt[0]).toEqual({ text: "Chipset", mark: true });
  });

  it("tira a barra e o index.html do endereço e põe a seção desconhecida no fim", () => {
    const groups = groupHits(
      [result("/x/index.html", "X", "nova"), result("/", "Início")],
      ["comecar"],
    );
    expect(groups.map((group) => group.section)).toEqual(["nova", ""]);
    expect(groups[0].hits[0].path).toBe("/x");
    expect(groups[1].hits[0].path).toBe("/");
  });
});

describe("topResults", () => {
  const page = (url: string, title?: string) => ({ url, meta: title ? { title } : {} });

  it("põe à frente a página de título igual ao termo e corta depois", () => {
    const results = [
      page("/api/tipos/ButtonProps/", "ButtonProps"),
      page("/api/tipos/ScrollRowButtonProps/", "ScrollRowButtonProps"),
      page("/sem-titulo/"),
      page("/api/Button/", "Button"),
      page("/componentes/button/", " button "),
    ];
    expect(topResults(results, "Button", 3).map((result) => result.url)).toEqual([
      "/api/Button/",
      "/componentes/button/",
      "/api/tipos/ButtonProps/",
    ]);
  });

  it("sem título igual, fica a ordem do Pagefind", () => {
    const results = [page("/a/", "Chip"), page("/b/", "ChipGroup"), page("/c/", "Card")];
    expect(topResults(results, "Chi", 2).map((result) => result.url)).toEqual(["/a/", "/b/"]);
  });
});

describe("relevantResults", () => {
  const letter = { url: "/qr/", excerpt: 'level é "L", "M", <mark>"Q"</mark>, "H"' };
  const axis = { url: "/grid/", excerpt: "gap em <mark>x.</mark> e em y" };
  const word = { url: "/button/", excerpt: "O <mark>Button</mark> dispara uma ação" };
  const titleOnly = { url: "/chip/", excerpt: "Rótulo compacto, clicável ou não" };

  it("tira o resultado achado só por uma letra solta (o recuo do Pagefind)", () => {
    expect(relevantResults([letter, axis], "qwjkzzv")).toEqual([]);
  });

  it("mantém o resultado com palavra marcada e o sem marca nenhuma", () => {
    expect(relevantResults([letter, word, titleOnly], "Button")).toEqual([word, titleOnly]);
  });

  it("termo de uma ou duas letras não é filtrado", () => {
    expect(relevantResults([letter, axis], "q")).toEqual([letter, axis]);
  });
});
