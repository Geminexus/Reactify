import { describe, expect, it } from "vitest";

import { excerptParts, groupHits } from "./search-results";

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
