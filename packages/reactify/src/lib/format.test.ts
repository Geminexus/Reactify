import { describe, expect, it, vi } from "vitest";

import {
  compareText,
  formatBytes,
  formatCount,
  formatDate,
  formatNumber,
  formatPlural,
  formatRelative,
  shortMonthNames,
  splitAtSpaces,
  toLocalDate,
} from "./format";
import { defaultMessages } from "./messages";

// O `Intl` separa o símbolo da moeda e o "mil" do número com espaço rígido.
const nbsp = "\u00a0";

describe("formatDate", () => {
  it("data sem hora não muda de dia pelo fuso", () => {
    expect(formatDate("2026-03-09", "date", "pt-BR")).toBe("09/03/2026");
  });

  it("hora e data com hora", () => {
    const value = new Date(2026, 2, 9, 14, 5);
    expect(formatDate(value, "time", "pt-BR")).toBe("14:05");
    expect(formatDate(value, "datetime", "pt-BR")).toBe("09/03/2026, 14:05");
  });

  it("segue o locale pedido", () => {
    const value = new Date(2026, 2, 9, 14, 5);
    expect(formatDate(value, "date", "en-US")).toBe("3/9/26");
    expect(formatDate(value, "time", "en-US")).toBe("02:05 PM");
  });

  it("`month` é o mês por extenso com o ano", () => {
    expect(formatDate("2026-12-01", "month", "pt-BR")).toBe("dezembro de 2026");
    expect(formatDate("2026-12-01", "month", "en-US")).toBe("December 2026");
  });

  it("os nomes curtos de mês saem sem o ponto da abreviação", () => {
    expect(shortMonthNames("pt-BR").slice(0, 3)).toEqual(["jan", "fev", "mar"]);
    expect(shortMonthNames("en-US")[11]).toBe("Dec");
  });

  it("texto que não é data vira undefined", () => {
    expect(formatDate("ontem", "date", "pt-BR")).toBeUndefined();
  });
});

describe("toLocalDate", () => {
  it("lê Date, timestamp e ISO, e recusa o resto", () => {
    expect(toLocalDate("2026-03-09")).toEqual(new Date(2026, 2, 9));
    expect(toLocalDate("2026-03-09T14:05")).toEqual(new Date(2026, 2, 9, 14, 5));
    expect(toLocalDate(new Date(2026, 2, 9).getTime())).toEqual(new Date(2026, 2, 9));
    expect(toLocalDate("2026-02-31")).toBeUndefined();
    expect(toLocalDate("2026-02-31T10:00")).toBeUndefined();
    expect(toLocalDate("2026-02-31T10:00:00Z")).toBeUndefined();
    expect(toLocalDate("09/03/2026")).toBeUndefined();
    expect(toLocalDate("March 9, 2026")).toBeUndefined();
    expect(toLocalDate(Number.NaN)).toBeUndefined();
  });
});

describe("formatNumber", () => {
  it("moeda na moeda e no locale pedidos, com as casas da moeda", () => {
    expect(formatNumber("currency", 1234.5, { locale: "pt-BR", currency: "BRL" })).toBe(
      `R$${nbsp}1.234,50`,
    );
    expect(formatNumber("currency", 1234.5, { locale: "en-US", currency: "USD" })).toBe(
      "$1,234.50",
    );
    expect(formatNumber("currency", 1234.5, { locale: "en-US", currency: "JPY" })).toBe("¥1,235");
  });

  it("moeda sem a moeda falha", () => {
    expect(() => formatNumber("currency", 1, { locale: "pt-BR" })).toThrow(/moeda/);
  });

  it("inteiro, compacto e duração seguem o locale", () => {
    expect(formatNumber("integer", 48210, { locale: "pt-BR" })).toBe("48.210");
    expect(formatNumber("integer", 48210, { locale: "en-US" })).toBe("48,210");
    expect(formatNumber("compact", 9_999, { locale: "en-US" })).toBe("9,999");
    expect(formatNumber("compact", 48_210, { locale: "pt-BR" })).toBe(`48,2${nbsp}mil`);
    expect(formatNumber("compact", 48_210, { locale: "en-US" })).toBe("48.2K");
    expect(formatNumber("duration", 4200, { locale: "pt-BR" })).toBe("4,2 s");
    expect(formatNumber("duration", 4200, { locale: "en-US" })).toBe("4.2 s");
  });

  it("decimal: até 2 casas, ou as casas pedidas (mínimo e máximo)", () => {
    expect(formatNumber("decimal", 1234.567, { locale: "pt-BR" })).toBe("1.234,57");
    expect(formatNumber("decimal", 1234.5, { locale: "pt-BR" })).toBe("1.234,5");
    expect(formatNumber("decimal", 1234.5, { locale: "pt-BR", fractionDigits: 2 })).toBe(
      "1.234,50",
    );
  });

  it("fractionDigits fora de 0 a 20 avisa e limita", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const twenty = `1.5${"0".repeat(19)}`;

    expect(formatNumber("decimal", 1.5, { locale: "en-US", fractionDigits: 25 })).toBe(twenty);
    expect(formatNumber("decimal", 1.5, { locale: "en-US", fractionDigits: 25 })).toBe(twenty);

    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });

  it("fractionDigits fora de decimal e percent é ignorado e avisa onde vale", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(
      formatNumber("currency", 48200, { locale: "pt-BR", currency: "BRL", fractionDigits: 0 }),
    ).toBe(formatNumber("currency", 48200, { locale: "pt-BR", currency: "BRL" }));

    expect(error).toHaveBeenCalledWith(expect.stringMatching(/`fractionDigits`.*`currency`/));
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`decimal` e `percent`"));
    error.mockRestore();
  });

  it("percent recebe a fração, com até 1 casa", () => {
    expect(formatNumber("percent", 0.125, { locale: "pt-BR" })).toBe("12,5%");
    expect(formatNumber("percent", 0.5, { locale: "en-US" })).toBe("50%");
    expect(formatNumber("percent", 0.1234, { locale: "en-US", fractionDigits: 2 })).toBe("12.34%");
  });

  it("valor que não é número finito vira undefined", () => {
    expect(formatNumber("integer", "12", { locale: "pt-BR" })).toBeUndefined();
    expect(formatNumber("integer", Number.NaN, { locale: "pt-BR" })).toBeUndefined();
  });
});

describe("splitAtSpaces", () => {
  it("corta só depois dos espaços: o número fica inteiro, longe da moeda", () => {
    expect(splitAtSpaces(`R$${nbsp}182.430,00`)).toEqual([`R$${nbsp}`, "182.430,00"]);
    expect(splitAtSpaces(`1.284.310,75${nbsp}€`)).toEqual([`1.284.310,75${nbsp}`, "€"]);
    expect(splitAtSpaces("12 dias")).toEqual(["12 ", "dias"]);
  });

  it("não corta o valor sem espaço, nem nos separadores de milhar e decimal", () => {
    expect(splitAtSpaces("$1,284.75")).toEqual(["$1,284.75"]);
    expect(splitAtSpaces("128")).toEqual(["128"]);
  });
});

describe("compareText", () => {
  it("ignora caixa e acento e põe números na ordem natural", () => {
    const names = ["zé", "Ágata", "item 10", "item 2", "Bruno"];
    expect(names.sort((a, b) => compareText(a, b, "pt-BR"))).toEqual([
      "Ágata",
      "Bruno",
      "item 2",
      "item 10",
      "zé",
    ]);
  });

  it("segue a ordem alfabética do locale", () => {
    // Em sueco, "Å" vem depois do "Z"; em inglês, junto do "A".
    expect(["Zoe", "Åsa"].sort((a, b) => compareText(a, b, "en-US"))).toEqual(["Åsa", "Zoe"]);
    expect(["Zoe", "Åsa"].sort((a, b) => compareText(a, b, "sv-SE"))).toEqual(["Zoe", "Åsa"]);
  });
});

describe("formatBytes", () => {
  it.each([
    [512, "512 B"],
    [839_680, "820 KB"],
    [1_258_291, "1,2 MB"],
  ])("%d bytes → %s", (bytes, text) => {
    expect(formatBytes(bytes, "pt-BR")).toBe(text);
  });

  it("segue o locale pedido", () => {
    expect(formatBytes(1_258_291, "en-US")).toBe("1.2 MB");
    expect(formatBytes(2_048_000, "en-US")).toBe("2 MB");
  });
});

describe("formatCount", () => {
  it("separa milhar no locale", () => {
    expect(formatCount(48210, "pt-BR")).toBe("48.210");
    expect(formatCount(48210, "en-US")).toBe("48,210");
  });
});

describe("formatPlural", () => {
  const forms = { one: "# order", other: "# orders" };

  it("en-US: 1 usa one e 2 usa other", () => {
    expect(formatPlural(1, forms, "en-US")).toBe("1 order");
    expect(formatPlural(2, forms, "en-US")).toBe("2 orders");
  });

  it("pt-BR: 0 sem chave 0 cai em one", () => {
    expect(formatPlural(0, { one: "# pedido", other: "# pedidos" }, "pt-BR")).toBe("0 pedido");
  });

  it("pt-BR: chave numérica 0 vence a categoria", () => {
    expect(
      formatPlural(0, { 0: "Nenhum pedido", one: "# pedido", other: "# pedidos" }, "pt-BR"),
    ).toBe("Nenhum pedido");
  });

  it("formata # no locale, em todas as ocorrências", () => {
    expect(formatPlural(1234, { one: "# pedido", other: "# pedidos" }, "pt-BR")).toBe(
      "1.234 pedidos",
    );
    expect(formatPlural(1234, { other: "# de #" }, "pt-BR")).toBe("1.234 de 1.234");
  });

  it("other sozinha serve para qualquer contagem", () => {
    expect(formatPlural(1, { other: "# items" }, "en-US")).toBe("1 items");
  });
});

describe("mensagens pt-BR com contagem", () => {
  const m = defaultMessages;

  it("fileTooMany", () => {
    expect(m.fileTooMany(0)).toBe("Envie no máximo 0 arquivos.");
    expect(m.fileTooMany(1)).toBe("Envie só um arquivo.");
    expect(m.fileTooMany(2)).toBe("Envie no máximo 2 arquivos.");
    expect(m.fileTooMany(1000)).toBe("Envie no máximo 1.000 arquivos.");
  });

  it("moreErrors", () => {
    expect(m.moreErrors(0)).toBe("Mais 0 erros");
    expect(m.moreErrors(1)).toBe("Mais 1 erro");
    expect(m.moreErrors(2)).toBe("Mais 2 erros");
    expect(m.moreErrors(1000)).toBe("Mais 1.000 erros");
  });

  it("filtersActive", () => {
    expect(m.filtersActive(0)).toBe("ativos");
    expect(m.filtersActive(1)).toBe("ativo");
    expect(m.filtersActive(2)).toBe("ativos");
    expect(m.filtersActive(1000)).toBe("ativos");
  });

  it("selectedCount", () => {
    expect(m.selectedCount(0)).toBe("0 selecionadas");
    expect(m.selectedCount(1)).toBe("1 selecionada");
    expect(m.selectedCount(2)).toBe("2 selecionadas");
    expect(m.selectedCount(1000)).toBe("1.000 selecionadas");
  });

  it("tableSummary", () => {
    expect(m.tableSummary(0, 0)).toBe("0 itens");
    expect(m.tableSummary(1, 1)).toBe("1 item · 1 filtro");
    expect(m.tableSummary(2, 2)).toBe("2 itens · 2 filtros");
    expect(m.tableSummary(1000, 0)).toBe("1.000 itens");
    expect(m.tableSummary(1000, 1000)).toBe("1.000 itens · 1.000 filtros");
  });

  it("breadcrumbsHidden formata a contagem no idioma", () => {
    expect(m.breadcrumbsHidden(0)).toBe("Mostrar 0 níveis ocultos");
    expect(m.breadcrumbsHidden(1)).toBe("Mostrar 1 nível oculto");
    expect(m.breadcrumbsHidden(2)).toBe("Mostrar 2 níveis ocultos");
    expect(m.breadcrumbsHidden(1000)).toBe("Mostrar 1.000 níveis ocultos");
  });

  it("navItemWithCount", () => {
    expect(m.navItemWithCount("Pedidos", 0)).toBe("Pedidos, 0 pendentes");
    expect(m.navItemWithCount("Pedidos", 1)).toBe("Pedidos, 1 pendente");
    expect(m.navItemWithCount("Pedidos", 2)).toBe("Pedidos, 2 pendentes");
    expect(m.navItemWithCount("Pedidos", 1000)).toBe("Pedidos, 1.000 pendentes");
  });
});

describe("formatRelative", () => {
  const now = new Date(2026, 2, 9, 12, 0, 0);
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  it("sobe a unidade sozinho, do agora ao ano", () => {
    const text = (ms: number) => formatRelative(ago(ms), "pt-BR", { now });
    expect(text(20_000)).toBe("agora");
    expect(text(5 * minute)).toBe("há 5 minutos");
    expect(text(90 * minute)).toBe("há 1 hora");
    expect(text(26 * hour)).toBe("ontem");
    expect(text(3 * day)).toBe("há 3 dias");
    expect(text(10 * day)).toBe("semana passada");
    expect(text(70 * day)).toBe("há 2 meses");
    expect(text(800 * day)).toBe("há 2 anos");
  });

  it("data no futuro, estilo curto e outro locale", () => {
    const soon = new Date(now.getTime() + 3 * day);
    expect(formatRelative(soon, "pt-BR", { now })).toBe("em 3 dias");
    expect(formatRelative(ago(5 * minute), "pt-BR", { now, style: "short" })).toBe("há 5 min.");
    expect(formatRelative(ago(5 * minute), "en-US", { now })).toBe("5 minutes ago");
  });

  it("valor que não é data vira undefined", () => {
    expect(formatRelative("ontem", "pt-BR", { now })).toBeUndefined();
  });
});
