import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { stubIntersectionObserver } from "../../../test/intersection-observer";
import { CountUp } from "./count-up";

// Movimento reduzido: a contagem pula para o valor assim que começa.
function reduceMotion() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CountUp", () => {
  it("fica no `from` até entrar na tela; o leitor de tela já lê o valor final", () => {
    reduceMotion();
    const { intersect } = stubIntersectionObserver();
    render(<CountUp value={12480} data-testid="total" />);
    const root = screen.getByTestId("total");
    const overlay = () => root.querySelector("[aria-hidden]");
    expect(root).toHaveAttribute("data-counting");
    expect(overlay()).toHaveTextContent("0");
    // O valor final guarda a largura e é o texto acessível desde o início.
    expect(root).toHaveTextContent("12.480");
    intersect(root, true);
    expect(root).not.toHaveAttribute("data-counting");
    expect(overlay()).toBeNull();
    expect(root).toHaveTextContent(/^12\.480$/);
  });

  it("`animate={false}` mostra o valor pronto, com prefixo e sufixo", () => {
    render(<CountUp value={0.98} format="percent" animate={false} prefix="~" suffix=" no prazo" />);
    expect(screen.getByText("~")).toHaveAttribute("data-slot", "count-up-prefix");
    expect(document.querySelector('[data-slot="count-up"]')).not.toHaveAttribute("data-counting");
    expect(document.querySelector('[data-slot="count-up-value"]')?.textContent).toMatch(/98/);
  });
});
