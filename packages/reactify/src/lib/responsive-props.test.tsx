import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { colSpanClass } from "../components/form/form-field-cell";
import { List } from "../components/data/list/list";
import { TableFilters } from "../components/data/table-filters";
import { Col, Row } from "../components/shell/row/row";
import { Stack } from "../components/shell/stack/stack";
import { KitDefaults } from "./kit-defaults";
import { KitProvider } from "./kit-provider";
import { ResponsiveScopeProvider, type ResponsiveScope } from "./responsive-scope";

// As props que já eram responsivas antes do atalho `mobile` e do escopo de
// contêiner: a tradução de prop para classe na tela (texto idêntico ao de
// antes), no contêiner (`@kit-*`) e com `mobile` (compõe com o padrão da peça).

const products = [
  { id: "p1", name: "Caneta azul" },
  { id: "p2", name: "Caderno pautado" },
];

function inScope(ui: ReactElement, scope: ResponsiveScope = "screen") {
  return render(<ResponsiveScopeProvider scope={scope}>{ui}</ResponsiveScopeProvider>);
}

function productGrid(columns?: Parameters<typeof List>[0]["columns"]) {
  return (
    <List
      label="Produtos"
      layout="grid"
      columns={columns}
      items={products}
      render={(product) => ({ id: product.id, title: product.name })}
    />
  );
}

function filters(fieldColumns?: Parameters<typeof TableFilters>[0]["fieldColumns"]) {
  return (
    <TableFilters
      fields={[{ type: "text", name: "q", label: "Buscar pedido" }]}
      fieldColumns={fieldColumns}
      onChange={() => {}}
    />
  );
}

// A grade dos campos: o filho do contêiner `role="search"`.
function filtersGrid() {
  return screen.getByRole("search").firstElementChild as HTMLElement;
}

describe("props responsivas existentes", () => {
  afterEach(() => vi.restoreAllMocks());

  describe("na tela, o texto das classes é o de antes", () => {
    it.each<[string, ReactElement, string]>([
      [
        "Row",
        <Row
          data-testid="peça"
          gap={{ base: "sm", md: "lg" }}
          align={{ base: "start", md: "center" }}
          justify="between"
        />,
        "flex min-w-0 flex-wrap gap-x-(--row-gap-x) gap-y-(--row-gap-y) [--row-gap-x:var(--rgx-base)] [--row-gap-y:var(--rgy-base)] md:[--row-gap-x:var(--rgx-md)] md:[--row-gap-y:var(--rgy-md)] items-start md:items-center justify-between",
      ],
      [
        "Col",
        <Col
          data-testid="peça"
          cols={12}
          md={6}
          offset={{ md: 1 }}
          order={{ lg: "last" }}
          alignSelf={{ base: "start" }}
        />,
        "min-w-0 basis-(--col-base) max-w-(--col-base) grow-0 shrink-0 md:basis-(--col-md) md:max-w-(--col-md) md:grow-0 md:shrink-0 md:ms-(--col-offset-md) lg:order-(--col-order-lg) self-start",
      ],
      [
        "Col auto e cheia",
        <Col data-testid="peça" cols={{ base: "auto", lg: true }} />,
        "min-w-0 basis-auto max-w-full grow-0 shrink-0 w-auto lg:basis-0 lg:max-w-full lg:grow lg:shrink",
      ],
      [
        "Stack",
        <Stack data-testid="peça" direction={{ base: "vertical", md: "horizontal" }} />,
        "flex min-w-0 flex-col flex-nowrap md:flex-row md:flex-wrap gap-x-(--sgx-base) gap-y-(--sgy-base) items-stretch justify-start",
      ],
      [
        "Stack sem base, sem quebra",
        <Stack
          data-testid="peça"
          direction={{ lg: "horizontal" }}
          wrap={false}
          gap={{ base: "sm", lg: "xl" }}
          align={{ md: "center" }}
          justify={{ base: "start", xl: "between" }}
        />,
        "flex min-w-0 flex-col flex-nowrap lg:flex-row lg:flex-nowrap gap-x-(--sgx-base) gap-y-(--sgy-base) lg:gap-x-(--sgx-lg) lg:gap-y-(--sgy-lg) items-stretch md:items-center justify-start xl:justify-between",
      ],
    ])("%s", (_, ui, classes) => {
      inScope(ui);
      expect(screen.getByTestId("peça").className).toBe(classes);
    });

    it.each<[string, Parameters<typeof colSpanClass>[0], string]>([
      ["sem colSpan", undefined, "col-span-12"],
      ["número", 6, "col-span-12 md:col-span-6"],
      ["objeto sem base", { sm: 6, lg: 4 }, "col-span-12 sm:col-span-6 lg:col-span-4"],
      ["objeto com base", { base: 6, xl: 3 }, "col-span-6 xl:col-span-3"],
    ])("colSpan %s", (_, colSpan, classes) => {
      expect(colSpanClass(colSpan)).toBe(classes);
    });

    it("List e TableFilters seguem a própria largura (`@kit-*`), como antes", () => {
      render(
        <>
          {productGrid()}
          {filters()}
        </>,
      );
      expect(screen.getByRole("list", { name: "Produtos" })).toHaveClass(
        "grid-cols-1",
        "@kit-sm:grid-cols-2",
        "@kit-md:grid-cols-3",
      );
      expect(filtersGrid()).toHaveClass(
        "grid-cols-1",
        "@kit-sm:grid-cols-2",
        "@kit-md:grid-cols-4",
      );
    });
  });

  describe("no escopo de contêiner, as variantes `@kit-*`", () => {
    it.each<[string, ReactElement, string[]]>([
      [
        "Row",
        <Row
          data-testid="peça"
          gap={{ base: "sm", md: "lg" }}
          align={{ base: "start", md: "center" }}
          justify={{ lg: "between" }}
        />,
        [
          "[--row-gap-x:var(--rgx-base)]",
          "@kit-md:[--row-gap-x:var(--rgx-md)]",
          "@kit-md:[--row-gap-y:var(--rgy-md)]",
          "items-start",
          "@kit-md:items-center",
          "@kit-lg:justify-between",
        ],
      ],
      [
        "Col",
        <Col
          data-testid="peça"
          cols={12}
          md={6}
          xl="auto"
          offset={{ sm: 1 }}
          order={{ lg: "first" }}
          alignSelf={{ md: "end" }}
        />,
        [
          "basis-(--col-base)",
          "@kit-md:basis-(--col-md)",
          "@kit-md:max-w-(--col-md)",
          "@kit-xl:w-auto",
          "@kit-sm:ms-(--col-offset-sm)",
          "@kit-lg:order-(--col-order-lg)",
          "@kit-md:self-end",
        ],
      ],
      [
        "Stack",
        <Stack
          data-testid="peça"
          direction={{ base: "vertical", md: "horizontal" }}
          gap={{ base: "sm", lg: "xl" }}
          align={{ sm: "center" }}
        />,
        [
          "flex-col",
          "@kit-md:flex-row",
          "@kit-md:flex-wrap",
          "@kit-lg:gap-x-(--sgx-lg)",
          "@kit-sm:items-center",
        ],
      ],
    ])("%s", (_, ui, classes) => {
      inScope(ui, "container");
      const element = screen.getByTestId("peça");
      expect(element).toHaveClass(...classes);
      expect(element.className).not.toMatch(/(^| )(sm|md|lg|xl):/);
    });

    it("colSpan", () => {
      expect(colSpanClass(6, { scope: "container" })).toBe("col-span-12 @kit-md:col-span-6");
      expect(colSpanClass({ sm: 6, lg: 4 }, { scope: "container" })).toBe(
        "col-span-12 @kit-sm:col-span-6 @kit-lg:col-span-4",
      );
    });
  });

  describe("`mobile` compõe com o padrão da peça, sem aviso", () => {
    it.each<[string, ReactElement, string[]]>([
      [
        "Row.align",
        <Row data-testid="peça" align={{ mobile: "center" }} />,
        ["items-center", "md:items-stretch"],
      ],
      [
        "Row.justify",
        <Row data-testid="peça" justify={{ mobile: "between" }} />,
        ["justify-between", "md:justify-start"],
      ],
      [
        "Col.cols",
        <Col data-testid="peça" cols={{ mobile: 12 }} />,
        ["basis-(--col-base)", "md:basis-0", "md:grow"],
      ],
      [
        "Col.alignSelf",
        <Col data-testid="peça" alignSelf={{ mobile: "end" }} />,
        ["self-end", "md:self-auto"],
      ],
      [
        "Stack.direction",
        <Stack data-testid="peça" direction={{ mobile: "horizontal" }} />,
        ["flex-row", "flex-wrap", "md:flex-col", "md:flex-nowrap"],
      ],
      [
        "Stack.gap",
        <Stack data-testid="peça" gap={{ mobile: "xs" }} />,
        ["gap-x-(--sgx-base)", "md:gap-x-(--sgx-md)"],
      ],
    ])("%s", (_, ui, classes) => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      inScope(ui);
      expect(screen.getByTestId("peça")).toHaveClass(...classes);
      expect(error).not.toHaveBeenCalled();
    });

    it("o gap acima do celular volta ao padrão da peça", () => {
      render(<Row data-testid="peça" gap={{ mobile: "xs" }} />);
      const style = screen.getByTestId("peça").style;
      expect(style.getPropertyValue("--rgx-base")).toBe("calc(var(--spacing) * 1)");
      expect(style.getPropertyValue("--rgx-md")).toBe("calc(var(--spacing) * 4)");
    });

    it("o gap acima do celular volta ao padrão do KitDefaults", () => {
      render(
        <KitDefaults value={{ Stack: { gap: { base: "sm", lg: "xl" } } }}>
          <Stack data-testid="peça" gap={{ mobile: "none" }} />
        </KitDefaults>,
      );
      const style = screen.getByTestId("peça").style;
      expect(style.getPropertyValue("--sgx-base")).toBe("calc(var(--spacing) * 0)");
      expect(style.getPropertyValue("--sgx-md")).toBe("calc(var(--spacing) * 2)");
      expect(style.getPropertyValue("--sgx-lg")).toBe("calc(var(--spacing) * 10)");
    });

    it("segue o breakpoint de celular do provider", () => {
      render(
        <KitProvider display={{ mobileBreakpoint: "lg" }}>
          <Row data-testid="peça" align={{ mobile: "center" }} />
        </KitProvider>,
      );
      expect(screen.getByTestId("peça")).toHaveClass("items-center", "lg:items-stretch");
    });

    it("colSpan", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      expect(colSpanClass({ mobile: 6 })).toBe("col-span-6 md:col-span-12");
      // No contêiner, `mobile` segue a tela (o aparelho).
      expect(colSpanClass({ mobile: 6 }, { scope: "container", mobileBreakpoint: "lg" })).toBe(
        "col-span-6 lg:col-span-12",
      );
      expect(error).not.toHaveBeenCalled();
    });

    // `mobile` é o aparelho, também nas grades que medem a si mesmas: o valor
    // dele só vale com a TELA abaixo do celular (`max-md:`); numa grade larga
    // numa tela de 1440, nada dele se aplica, e o padrão segue a grade.
    it("List.columns e TableFilters.fieldColumns: `mobile` pela tela, o padrão pela grade", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      render(
        <>
          {productGrid({ mobile: 2 })}
          {filters({ mobile: 3 })}
        </>,
      );
      const grid = screen.getByRole("list", { name: "Produtos" });
      // Os degraus da grade presos à tela a partir do celular (`md:@kit-sm:`):
      // nunca casam junto do `max-md:` do `mobile`.
      expect(grid).toHaveClass("max-md:grid-cols-2", "grid-cols-1", "md:@kit-sm:grid-cols-2");
      expect(grid).toHaveClass("md:@kit-md:grid-cols-3");
      expect(grid).not.toHaveClass("grid-cols-2");
      expect(filtersGrid()).toHaveClass(
        "max-md:grid-cols-3",
        "grid-cols-1",
        "md:@kit-md:grid-cols-4",
      );
      expect(filtersGrid()).not.toHaveClass("grid-cols-3");
      expect(error).not.toHaveBeenCalled();
    });

    it("List.columns: onde o KitDefaults não tem valor, vale o degrau do padrão da peça", () => {
      render(
        <KitProvider display={{ mobileBreakpoint: "sm" }}>
          <KitDefaults value={{ List: { columns: { lg: 4 } } }}>
            {productGrid({ mobile: 1 })}
          </KitDefaults>
        </KitProvider>,
      );
      // Fora do celular, o padrão em vigor em cada degrau: a base e o `sm` da
      // peça (o KitDefaults não os diz) e o `lg` do KitDefaults.
      const grid = screen.getByRole("list", { name: "Produtos" });
      expect(grid).toHaveClass(
        "max-sm:grid-cols-1",
        "grid-cols-1",
        "sm:@kit-sm:grid-cols-2",
        "sm:@kit-md:grid-cols-3",
        "sm:@kit-lg:grid-cols-4",
      );
      expect(grid).not.toHaveClass("grid-cols-2");
    });

    it("List.columns acima do celular segue o padrão do KitDefaults", () => {
      render(
        <KitDefaults value={{ List: { columns: { base: 2, lg: 4 } } }}>
          {productGrid({ mobile: 1 })}
        </KitDefaults>,
      );
      expect(screen.getByRole("list", { name: "Produtos" })).toHaveClass(
        "max-md:grid-cols-1",
        "grid-cols-2",
        "md:@kit-lg:grid-cols-4",
      );
    });
  });
});
