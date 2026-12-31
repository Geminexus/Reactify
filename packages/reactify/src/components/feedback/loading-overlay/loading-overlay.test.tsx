import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoadingOverlay } from "./loading-overlay";

const root = (container: HTMLElement) =>
  container.querySelector('[data-slot="loading-overlay"]') as HTMLElement;
const content = (container: HTMLElement) =>
  container.querySelector('[data-slot="loading-overlay-content"]') as HTMLElement;

describe("LoadingOverlay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("parada, o conteúdo segue livre e o véu não aparece", () => {
    const { container } = render(
      <LoadingOverlay>
        <button type="button">Salvar</button>
      </LoadingOverlay>,
    );
    expect(root(container)).not.toHaveAttribute("data-loading");
    expect(root(container)).not.toHaveAttribute("aria-busy");
    expect(content(container)).not.toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
  });

  it("o conteúdo fica inerte na hora, e o véu só aparece depois do `delay`", () => {
    const { container } = render(
      <LoadingOverlay loading delay={300} label="Salvando o pedido">
        <button type="button">Salvar</button>
      </LoadingOverlay>,
    );
    // No intervalo do `delay`, um segundo clique não passa.
    expect(content(container)).toHaveAttribute("inert");
    expect(root(container)).toHaveAttribute("aria-busy", "true");
    expect(root(container)).not.toHaveAttribute("data-loading");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(root(container)).toHaveAttribute("data-loading");
  });

  it("a operação que termina antes do `delay` não mostra o véu", () => {
    const { container, rerender } = render(<LoadingOverlay loading delay={300} />);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender(<LoadingOverlay loading={false} delay={300} />);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(root(container)).not.toHaveAttribute("data-loading");
    expect(content(container)).not.toHaveAttribute("inert");
  });

  it("ao terminar, o véu some na hora e o conteúdo volta a responder", () => {
    const { container, rerender } = render(<LoadingOverlay loading delay={0} />);
    expect(root(container)).toHaveAttribute("data-loading");
    rerender(<LoadingOverlay loading={false} delay={0} />);
    expect(root(container)).not.toHaveAttribute("data-loading");
    expect(content(container)).not.toHaveAttribute("inert");
  });

  it("o `indicator` dado entra no lugar do Spinner", () => {
    const { container } = render(
      <LoadingOverlay loading delay={0} indicator={<span data-testid="own">42%</span>} />,
    );
    expect(screen.getByTestId("own")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument();
  });
});
