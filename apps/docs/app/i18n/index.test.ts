import { describe, expect, it } from "vitest";

import { kitLocaleOf, pageTitle, siteMessages, uiLocaleOf } from "./index";

describe("uiLocaleOf", () => {
  it("fica no pt-BR na raiz e numa página sem prefixo", () => {
    expect(uiLocaleOf("/")).toBe("pt-BR");
    expect(uiLocaleOf("/comecar/instalacao")).toBe("pt-BR");
  });

  it("lê como pt-BR um prefixo que não é idioma ativo", () => {
    expect(uiLocaleOf("/en/components/button")).toBe("pt-BR");
  });

  it("aceita o pt-BR escrito como prefixo", () => {
    expect(uiLocaleOf("/pt-BR/comecar/instalacao")).toBe("pt-BR");
  });
});

describe("kitLocaleOf", () => {
  it("dá ao kit o locale do idioma do site", () => {
    expect(kitLocaleOf("pt-BR")).toBe("pt-BR");
  });
});

describe("pageTitle", () => {
  it("junta o título da página ao nome do site", () => {
    expect(pageTitle(siteMessages("pt-BR"), "Instalação")).toBe("Instalação · Reactify");
  });

  it("usa só o nome do site sem título", () => {
    expect(pageTitle(siteMessages("pt-BR"))).toBe("Reactify");
  });
});
