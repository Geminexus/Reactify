import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SplitLayout, type SplitLayoutProps } from "./split-layout";

const OFFSET_VAR = "--split-sticky-offset";

// Contrato do `stickyOffset`: o valor que chega ao lado preso (a lateral, com
// `sticky="end"`). Que lado prende é layout e se confere por captura.
function asideOffset(props: Partial<SplitLayoutProps>) {
  render(
    <SplitLayout aside={<p>Resumo do pedido</p>} asideLabel="Resumo" sticky="end" {...props}>
      <p>Itens do pedido</p>
    </SplitLayout>,
  );
  return screen.getByRole("complementary", { name: "Resumo" }).style.getPropertyValue(OFFSET_VAR);
}

describe("SplitLayout — distância do lado fixo", () => {
  it.each([
    ["6", "calc(var(--spacing) * 6)"],
    ["1.5", "calc(var(--spacing) * 1.5)"],
  ])("número puro %s vira token de espaçamento", (value, expected) => {
    expect(asideOffset({ stickyOffset: value })).toBe(expected);
  });

  it.each([
    "4rem",
    "12px",
    ".5rem",
    "1.25rem",
    "-8px",
    "var(--header-h)",
    "calc(var(--header-h) + 8px)",
    "env(safe-area-inset-top)",
    "max(env(safe-area-inset-top), 16px)",
    "clamp(8px, 2vh, 24px)",
  ])("aceita o valor CSS %s como veio", (value) => {
    expect(asideOffset({ stickyOffset: value })).toBe(value);
  });

  it.each([
    "",
    "abc",
    "4 rem",
    "4.rem",
    "red",
    "4rem; color: red",
    "calc(1px) calc(2px)",
    "var(--a))",
    "calc((1px + 2px)",
    "var(--a)) + (var(--b)",
  ])("falha explícito com a distância inválida %j", (value) => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => asideOffset({ stickyOffset: value })).toThrow(/stickyOffset/);

    spy.mockRestore();
  });

  it("o valor inválido só importa quando há lado fixo", () => {
    expect(() =>
      render(
        <SplitLayout aside={<p>Resumo</p>} stickyOffset="abc">
          <p>Itens</p>
        </SplitLayout>,
      ),
    ).not.toThrow();
  });
});

describe("SplitLayout — configuração", () => {
  it("falha explícito com a largura da lateral inválida", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() =>
      render(
        <SplitLayout aside={<p>Resumo</p>} asideWidth="banana">
          <p>Itens</p>
        </SplitLayout>,
      ),
    ).toThrow(/SplitLayout: asideWidth/);

    spy.mockRestore();
  });

  it("com a lateral no início, o conteúdo continua antes dela no DOM", () => {
    render(
      <SplitLayout aside={<p>Resumo do pedido</p>} asideLabel="Resumo" asideSide="start">
        <p>Itens do pedido</p>
      </SplitLayout>,
    );

    const main = screen.getByText("Itens do pedido");
    const aside = screen.getByRole("complementary", { name: "Resumo" });
    expect(main.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("repassa as classes das partes e as props nativas da raiz", () => {
    render(
      <SplitLayout
        aside={<p>Resumo</p>}
        asideLabel="Resumo"
        data-testid="divisao"
        className="custom-root"
        classNames={{ main: "custom-main", aside: "custom-aside" }}
      >
        <p>Itens</p>
      </SplitLayout>,
    );

    expect(screen.getByTestId("divisao")).toHaveClass("custom-root");
    expect(screen.getByText("Itens").parentElement).toHaveClass("custom-main");
    expect(screen.getByRole("complementary", { name: "Resumo" })).toHaveClass("custom-aside");
  });
});

describe("SplitLayout — teclado no lado fixo", () => {
  // O lado preso rola por dentro quando é mais alto que a tela; sem campo nem
  // link dentro, só o foco no próprio lado deixa rolar pelas setas.
  afterEach(() => vi.restoreAllMocks());

  // Simula a altura medida: o conteúdo de cada lado tem `contentHeight` e a
  // vista, 600px (no jsdom tudo mede 0).
  function stubHeights(contentHeight: number) {
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(contentHeight);
  }

  it("o lado preso que rola por dentro recebe o Tab; sem lado preso, nenhum dos dois", async () => {
    const user = userEvent.setup();
    stubHeights(1400);
    const { unmount } = render(
      <SplitLayout aside={<p>Resumo do pedido</p>} asideLabel="Resumo" sticky="end">
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    await user.tab();
    expect(screen.getByRole("complementary", { name: "Resumo" })).toHaveFocus();
    unmount();

    render(
      <SplitLayout aside={<p>Resumo do pedido</p>} asideLabel="Resumo">
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("o lado preso que cabe na tela (ou empilhado, sem rolar) não para o Tab", async () => {
    const user = userEvent.setup();
    stubHeights(600);
    render(
      <SplitLayout aside={<p>Resumo do pedido</p>} asideLabel="Resumo" sticky="end">
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("o conteúdo preso que rola vira uma região com nome ao receber o Tab", async () => {
    const user = userEvent.setup();
    stubHeights(1400);
    const { unmount } = render(
      <SplitLayout aside={<p>Resumo do pedido</p>} sticky="start">
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    await user.tab();
    expect(screen.getByRole("region", { name: "Conteúdo principal" })).toHaveFocus();
    unmount();

    render(
      <SplitLayout aside={<p>Resumo do pedido</p>} sticky="start" mainLabel="Itens">
        <p>Itens do pedido</p>
      </SplitLayout>,
    );
    await user.tab();
    expect(screen.getByRole("region", { name: "Itens" })).toHaveFocus();
  });
});
