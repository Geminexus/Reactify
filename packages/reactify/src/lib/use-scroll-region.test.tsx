import { useEffect, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { useScrollRegion, type ScrollRegion, type ScrollRegionOptions } from "./use-scroll-region";

/** Largura visível da região e a largura do conteúdo, nos testes de medida. */
const VIEW = 400;
let scrollWidth = 1000;
let scrollLeft = 0;

/**
 * O jsdom não faz layout: medidas e posições entram por dublê. A região vai
 * de 0 a 400px; o item `data-index=i` vai de `120i` a `120i + 100` (LTR).
 */
function stubLayout() {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(VIEW);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => scrollWidth);
  vi.spyOn(Element.prototype, "scrollLeft", "get").mockImplementation(() => scrollLeft);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(VIEW);
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(() => scrollWidth);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    // Linha do eixo `block`: a linha i vai de `120i` a `120i + 100` na vertical.
    const row = this.getAttribute("data-row");
    if (row !== null) return new DOMRect(0, Number(row) * 120, VIEW, 100);
    const index = this.getAttribute("data-index");
    if (index === null) return new DOMRect(0, 0, VIEW, 40);
    return new DOMRect(Number(index) * 120, 0, 100, 40);
  });
  // A lib `tabbable` só conta o focável com caixa na tela (`getClientRects`).
  vi.spyOn(Element.prototype, "getClientRects").mockImplementation(
    () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList,
  );
}

const scrollBy = vi.fn();
const originalScrollBy = HTMLElement.prototype.scrollBy;

beforeEach(() => {
  scrollWidth = 1000;
  scrollLeft = 0;
  scrollBy.mockClear();
  HTMLElement.prototype.scrollBy = scrollBy;
  stubLayout();
});

afterEach(() => {
  HTMLElement.prototype.scrollBy = originalScrollBy;
  vi.restoreAllMocks();
});

function Region({
  options,
  children,
  onRegion,
  dir,
}: {
  options?: ScrollRegionOptions;
  children?: ReactNode;
  onRegion?: (region: ScrollRegion) => void;
  dir?: "rtl";
}) {
  const region = useScrollRegion(options);
  useEffect(() => {
    onRegion?.(region);
  });
  return (
    <div
      {...region.regionProps}
      data-testid="region"
      style={dir ? { direction: "rtl" } : undefined}
    >
      {children ?? <span>Pedidos</span>}
    </div>
  );
}

const items = [0, 1, 2, 3, 4].map((index) => (
  <span key={index} data-index={index} data-item="">
    Pedido {index}
  </span>
));

describe("useScrollRegion", () => {
  it("marca as pontas ao rolar, pelo ouvinte de scroll próprio", () => {
    render(<Region />);
    const region = screen.getByTestId("region");
    expect(region).toHaveAttribute("data-scroll-end");
    expect(region).not.toHaveAttribute("data-scroll-start");

    scrollLeft = 600;
    fireEvent.scroll(region);
    expect(region).toHaveAttribute("data-scroll-start");
    expect(region).not.toHaveAttribute("data-scroll-end");
  });

  it("em RTL lê o scrollLeft negativo como distância do início", () => {
    render(<Region dir="rtl" />);
    const region = screen.getByTestId("region");
    scrollLeft = -300;
    fireEvent.scroll(region);
    expect(region).toHaveAttribute("data-scroll-start");
    expect(region).toHaveAttribute("data-scroll-end");
  });

  it("devolve o esmaecimento e a rolagem suave na classe, por eixo", () => {
    const { unmount } = render(<Region />);
    expect(screen.getByTestId("region")).toHaveClass(
      "scroll-fade-x",
      "scroll-fade-edges",
      "motion-safe:scroll-smooth",
    );
    unmount();
    render(<Region options={{ axis: "block", fade: false }} />);
    expect(screen.getByTestId("region")).toHaveClass("motion-safe:scroll-smooth");
    expect(screen.getByTestId("region")).not.toHaveClass("scroll-fade-y");
  });

  describe("focusable", () => {
    it("auto: vira parada de Tab com nome só quando rola e não há focável dentro", () => {
      const { unmount } = render(<Region />);
      expect(screen.getByRole("region", { name: "Área com rolagem" })).toHaveAttribute(
        "tabindex",
        "0",
      );
      unmount();

      render(
        <Region>
          <button type="button">Abrir pedido</button>
        </Region>,
      );
      expect(screen.queryByRole("region")).not.toBeInTheDocument();
      expect(screen.getByTestId("region")).not.toHaveAttribute("tabindex");
    });

    it("auto: sem estouro, não é parada de Tab", () => {
      scrollWidth = VIEW;
      render(<Region />);
      expect(screen.queryByRole("region")).not.toBeInTheDocument();
    });

    it("true: parada de Tab sempre que rola, mesmo com focável dentro; o nome vem da opção", () => {
      render(
        <Region options={{ focusable: true, label: "Tabela de pedidos" }}>
          <button type="button">Abrir pedido</button>
        </Region>,
      );
      expect(screen.getByRole("region", { name: "Tabela de pedidos" })).toHaveAttribute(
        "tabindex",
        "0",
      );
    });

    it("false: nunca é parada de Tab", () => {
      render(<Region options={{ focusable: false }} />);
      expect(screen.queryByRole("region")).not.toBeInTheDocument();
    });

    it("labelledBy dá o nome por referência, sem o nome padrão", () => {
      render(
        <>
          <h2 id="titulo">Itens da fatura</h2>
          <Region options={{ labelledBy: "titulo" }} />
        </>,
      );
      const region = screen.getByRole("region", { name: "Itens da fatura" });
      expect(region).not.toHaveAttribute("aria-label");
    });

    it("labelledBy ou label vazios não deixam a região sem nome: vale o padrão", () => {
      const { rerender } = render(<Region options={{ labelledBy: "" }} />);
      expect(screen.getByRole("region", { name: "Área com rolagem" })).not.toHaveAttribute(
        "aria-labelledby",
      );
      rerender(<Region options={{ label: "" }} />);
      expect(screen.getByRole("region", { name: "Área com rolagem" })).toBeInTheDocument();
    });
  });

  describe("scrollStep", () => {
    it("page para a frente leva o primeiro item cortado ao início (LTR)", () => {
      let api: ScrollRegion | undefined;
      render(
        <Region options={{ itemSelector: "[data-item]" }} onRegion={(region) => (api = region)}>
          {items}
        </Region>,
      );
      api?.scrollStep("next");
      // O item 3 (360–460) é o primeiro cortado; sem folga, ele vai a 0.
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 360 });
    });

    it("item para trás em RTL rola com o sinal invertido", () => {
      let api: ScrollRegion | undefined;
      // Em RTL, o item i fica a `120i` da borda direita: o retângulo físico
      // é espelhado na região de 0 a 400.
      vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (
        this: Element,
      ) {
        const index = this.getAttribute("data-index");
        if (index === null) return new DOMRect(0, 0, VIEW, 40);
        const start = Number(index) * 120 - 300;
        return new DOMRect(VIEW - start - 100, 0, 100, 40);
      });
      render(
        <Region
          dir="rtl"
          options={{ itemSelector: "[data-item]" }}
          onRegion={(region) => (api = region)}
        >
          {items}
        </Region>,
      );
      api?.scrollStep("previous", "item");
      // O último cortado no início é o item 2 (-60 a 40): entra inteiro, 60px
      // para o início, o que em RTL é `left` positivo.
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 60 });
    });

    it("sem itemSelector o passo é 80% da largura", () => {
      let api: ScrollRegion | undefined;
      render(<Region onRegion={(region) => (api = region)} />);
      api?.scrollStep("next");
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 320 });
    });
  });

  describe("reveal", () => {
    it("traz o item escondido à vista rolando só a região, sem behavior", () => {
      let api: ScrollRegion | undefined;
      render(<Region onRegion={(region) => (api = region)}>{items}</Region>);
      const target = screen.getByText("Pedido 4");
      api?.reveal(target);
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 180 });
      api?.reveal(target, { align: "center" });
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 330 });
    });

    it("em RTL o sinal se inverte", () => {
      let api: ScrollRegion | undefined;
      render(
        <Region dir="rtl" onRegion={(region) => (api = region)}>
          {items}
        </Region>,
      );
      // No retângulo físico, o item 0 (0–100) está a 300px do início (a direita):
      // ir ao meio é rolar 150px para o fim, o que em RTL é `left` negativo.
      api?.reveal(screen.getByText("Pedido 0"), { align: "center" });
      expect(scrollBy).toHaveBeenLastCalledWith({ left: -150 });
    });

    it("instant passa behavior instant", () => {
      let api: ScrollRegion | undefined;
      render(<Region onRegion={(region) => (api = region)}>{items}</Region>);
      api?.reveal(screen.getByText("Pedido 4"), { instant: true });
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 180, behavior: "instant" });
    });

    it("não rola o item já à vista nem a região sem estouro", () => {
      let api: ScrollRegion | undefined;
      const { unmount } = render(<Region onRegion={(region) => (api = region)}>{items}</Region>);
      api?.reveal(screen.getByText("Pedido 1"));
      unmount();
      scrollWidth = VIEW;
      render(<Region onRegion={(region) => (api = region)}>{items}</Region>);
      api?.reveal(screen.getByText("Pedido 4"));
      expect(scrollBy).not.toHaveBeenCalled();
    });
  });

  describe("eixo block", () => {
    const rows = [0, 1, 2, 3, 4].map((row) => (
      <p key={row} data-row={row}>
        Entrega {row}
      </p>
    ));

    it("scrollStep e reveal rolam pelo top", () => {
      let api: ScrollRegion | undefined;
      render(
        <Region options={{ axis: "block", itemSelector: "[data-row]" }} onRegion={(r) => (api = r)}>
          {rows}
        </Region>,
      );
      // A linha 3 (360–460) é a primeira cortada embaixo; sem folga, vai a 0.
      api?.scrollStep("next");
      expect(scrollBy).toHaveBeenLastCalledWith({ top: 360 });
      // A linha 4 (480–580) entra à vista: o fim dela vai ao fim da vista (400).
      api?.reveal(screen.getByText("Entrega 4"));
      expect(scrollBy).toHaveBeenLastCalledWith({ top: 180 });
    });
  });

  describe("regionProps", () => {
    it("leva só as chaves definidas: o spread não apaga as props de quem usa", () => {
      scrollWidth = VIEW;
      let api: ScrollRegion | undefined;
      render(<Region onRegion={(region) => (api = region)} />);
      expect(Object.keys(api?.regionProps ?? {}).sort()).toEqual(["className", "ref"]);
    });

    it("com label e labelledBy juntos avisa em dev e fica só com o labelledBy", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      render(
        <>
          <h2 id="titulo-clientes">Clientes</h2>
          <Region options={{ focusable: true, label: "Lista", labelledBy: "titulo-clientes" }} />
        </>,
      );
      const region = screen.getByRole("region", { name: "Clientes" });
      expect(region).not.toHaveAttribute("aria-label");
      expect(error).toHaveBeenCalledWith(expect.stringContaining("useScrollRegion"));
    });
  });
});
