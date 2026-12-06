import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { matchesWidth, stubMatchMedia } from "../../../test/match-media";
import { Pagination, pageWindow } from "./pagination";

describe("pageWindow", () => {
  it("mostra tudo até 7 páginas", () => {
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("abre reticências só onde há salto", () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
    expect(pageWindow(10, 20)).toEqual([1, "gap-start", 9, 10, 11, "gap-end", 20]);
    expect(pageWindow(20, 20)).toEqual([1, "gap-start", 16, 17, 18, 19, 20]);
  });

  it("troca a reticência que esconderia uma página só pela própria página", () => {
    expect(pageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
  });

  it("aceita vizinhas e bordas configuráveis", () => {
    expect(pageWindow(10, 20, { siblings: 2, boundaries: 2 })).toEqual([
      1,
      2,
      "gap-start",
      8,
      9,
      10,
      11,
      12,
      "gap-end",
      19,
      20,
    ]);
  });
});

describe("Pagination", () => {
  it("navega e desabilita os extremos", async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={12} onPageChange={onPageChange} />);

    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Página 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("sem page, avança pelo estado interno", async () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={12} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Página 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(screen.getByRole("button", { name: "Página 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("page sem onPageChange avisa em desenvolvimento que a página fica parada; com disabled, não", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Pagination page={2} pageCount={12} disabled />);
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining("Pagination.page"));

    render(<Pagination page={2} pageCount={12} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Pagination.page"));
    error.mockRestore();
  });

  it("defaultPage abre na página pedida", () => {
    render(<Pagination pageCount={12} defaultPage={5} />);
    expect(screen.getByRole("button", { name: "Página 5" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("sem page, pageCount que diminui desenha a última página e não chama onPageChange", () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <Pagination pageCount={12} defaultPage={7} onPageChange={onPageChange} layout="edges" />,
    );

    rerender(
      <Pagination pageCount={3} defaultPage={7} onPageChange={onPageChange} layout="edges" />,
    );

    expect(screen.getByRole("navigation")).toHaveTextContent("3 de 3");
    expect(screen.getByRole("button", { name: "Próxima página" })).toBeDisabled();
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("disabled desabilita todos os botões", () => {
    render(<Pagination page={5} pageCount={12} onPageChange={vi.fn()} showEdges disabled />);

    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
    // A página atual segue anunciada.
    expect(screen.getByRole("button", { name: "Página 5" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("com uma página só não desenha nada", () => {
    render(<Pagination page={1} pageCount={1} onPageChange={vi.fn()} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});

describe("Pagination layouts", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("edges: primeira e última chamam onPageChange e mostram 'X de Y'", async () => {
    const onPageChange = vi.fn();
    render(<Pagination layout="edges" page={5} pageCount={12} onPageChange={onPageChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Primeira página" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(screen.getByRole("button", { name: "Última página" }));
    expect(onPageChange).toHaveBeenLastCalledWith(12);
    expect(screen.getByText("5 de 12")).toBeInTheDocument();
  });

  it("edges na primeira página desabilita primeira e anterior", () => {
    render(<Pagination layout="edges" page={1} pageCount={12} onPageChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Primeira página" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
  });

  it("arrows não desenha botões de número", () => {
    render(<Pagination layout="arrows" page={1} pageCount={12} onPageChange={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Página 2" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Próxima página" })).toBeEnabled();
  });

  it("layout por breakpoint: setas no celular e números a partir de md", () => {
    const setScreen = stubMatchMedia((query) => matchesWidth(query, 390));
    render(
      <Pagination
        layout={{ mobile: "arrows" }}
        page={5}
        pageCount={12}
        onPageChange={vi.fn()}
        showEdges
      />,
    );
    expect(screen.queryByRole("button", { name: "Página 5" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Primeira página" })).not.toBeInTheDocument();

    act(() => setScreen((query) => matchesWidth(query, 1024)));
    expect(screen.getByRole("button", { name: "Página 5" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Primeira página" })).toBeInTheDocument();
  });

  it("showEdges em numbers desenha primeira e última; sem ele, não", () => {
    const { rerender } = render(
      <Pagination page={5} pageCount={12} onPageChange={vi.fn()} showEdges />,
    );
    expect(screen.getByRole("button", { name: "Primeira página" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Última página" })).toBeInTheDocument();

    rerender(<Pagination page={5} pageCount={12} onPageChange={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Primeira página" })).not.toBeInTheDocument();
  });

  it("slots.summary em função recebe página e total e troca o texto", () => {
    const summary = vi.fn(() => "Lote 5/12");
    render(
      <Pagination
        layout="compact"
        page={5}
        pageCount={12}
        onPageChange={vi.fn()}
        slots={{ summary }}
      />,
    );
    expect(summary).toHaveBeenCalledWith({ page: 5, pageCount: 12 }, expect.any(Function));
    expect(screen.getByText("Lote 5/12")).toBeInTheDocument();
  });

  it("repassa data-testid ao nav", () => {
    render(<Pagination page={1} pageCount={3} onPageChange={vi.fn()} data-testid="paginacao" />);
    expect(screen.getByTestId("paginacao")).toBe(screen.getByRole("navigation"));
  });
});

describe("Pagination classNames", () => {
  // Os espiões de medida saem mesmo se uma asserção falhar.
  afterEach(() => vi.restoreAllMocks());

  it("classNames.current chega só na página atual e className no nav", () => {
    render(
      <KitDefaults value={{ Pagination: { classNames: { prev: "custom-prev-defaults" } } }}>
        <Pagination
          page={2}
          pageCount={5}
          onPageChange={vi.fn()}
          className="custom-root"
          classNames={{ current: "custom-current", page: "custom-page" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("button", { name: "Página 2" })).toHaveClass("custom-current");
    expect(screen.getByRole("button", { name: "Página 3" })).not.toHaveClass("custom-current");
    expect(screen.getByRole("button", { name: "Página 3" })).toHaveClass("custom-page");
    expect(screen.getByRole("button", { name: "Página 2" })).not.toHaveClass("custom-page");
    expect(screen.getByRole("button", { name: "Página anterior" })).toHaveClass(
      "custom-prev-defaults",
    );
    expect(screen.getByRole("navigation")).toHaveClass("custom-root");
  });

  it("sem caber, a raiz leva data-overflow=collapsed", () => {
    // O jsdom não faz layout: a raiz mede 100px e cada botão, 40px.
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([new DOMRect()] as never);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.tagName === "NAV" ? 100 : 40;
    });
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(40);
    const { rerender } = render(<Pagination page={1} pageCount={20} />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-overflow", "collapsed");

    rerender(<Pagination page={1} pageCount={20} layout="compact" />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-overflow", "none");
  });

  it("com os números à vista, a raiz leva data-overflow=none", () => {
    render(<Pagination page={1} pageCount={20} />);
    expect(screen.getByRole("navigation")).toHaveAttribute("data-overflow", "none");
  });
});
