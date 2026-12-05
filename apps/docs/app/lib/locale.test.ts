import { describe, expect, it } from "vitest";

import { pathFor, resolvePath } from "./locale";

describe("pathFor", () => {
  it("põe a página do pt-BR na raiz, sem prefixo", () => {
    expect(pathFor("componentes/button", "pt-BR")).toBe("/componentes/button");
  });

  it("prefixa o idioma que não é o padrão", () => {
    expect(pathFor("components/button", "en")).toBe("/en/components/button");
  });

  it("leva a página inicial à raiz do idioma", () => {
    expect(pathFor("", "pt-BR")).toBe("/");
    expect(pathFor("", "en")).toBe("/en");
  });
});

describe("resolvePath", () => {
  const ptOnly = new Set(["pt-BR:componentes/button"]);

  it("cai no pt-BR quando a página não existe no idioma pedido", () => {
    expect(resolvePath("/en/componentes/button", ptOnly, ["pt-BR", "en"])).toEqual({
      locale: "pt-BR",
      slug: "componentes/button",
      fallback: true,
    });
  });

  it("fica no idioma pedido quando a tradução existe", () => {
    const both = new Set(["pt-BR:componentes/button", "en:components/button"]);
    expect(resolvePath("/en/components/button/", both, ["pt-BR", "en"])).toEqual({
      locale: "en",
      slug: "components/button",
      fallback: false,
    });
  });

  it("lê um prefixo que não é idioma ativo como parte do slug do pt-BR", () => {
    const available = new Set(["pt-BR:en/componentes/button"]);
    expect(resolvePath("/en/componentes/button", available, ["pt-BR"])).toEqual({
      locale: "pt-BR",
      slug: "en/componentes/button",
      fallback: false,
    });
  });

  it("ignora a query e o hash", () => {
    expect(resolvePath("/componentes/button?aba=api#props", ptOnly)).toEqual({
      locale: "pt-BR",
      slug: "componentes/button",
      fallback: false,
    });
  });
});
