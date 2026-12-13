import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ExpandableText } from "./expandable-text";

// O jsdom não tem layout: o corte se simula pelas medidas do elemento.
function clipAll(clipped: boolean) {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(clipped ? 200 : 40);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(40);
}

describe("ExpandableText", () => {
  it("sem corte, não há botão", () => {
    clipAll(false);
    render(<ExpandableText>Entrega rápida.</ExpandableText>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("cortado, Ler mais abre e Ler menos recolhe, com aria-expanded", async () => {
    clipAll(true);
    const onExpandedChange = vi.fn();
    render(
      <ExpandableText lines={4} onExpandedChange={onExpandedChange}>
        Uma descrição longa do produto.
      </ExpandableText>,
    );
    const more = screen.getByRole("button", { name: "Ler mais" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(more).toHaveAttribute("aria-controls", screen.getByText(/descrição longa/).id);

    await userEvent.click(more);
    const less = screen.getByRole("button", { name: "Ler menos" });
    expect(less).toHaveAttribute("aria-expanded", "true");
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(less);
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    vi.restoreAllMocks();
  });

  it("controlado, só muda quando o app muda expanded", async () => {
    clipAll(true);
    render(<ExpandableText expanded={false}>Texto longo.</ExpandableText>);
    await userEvent.click(screen.getByRole("button", { name: "Ler mais" }));
    expect(screen.getByRole("button", { name: "Ler mais" })).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("lines inválido avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ExpandableText lines={0}>Texto.</ExpandableText>);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`lines`"));
    error.mockRestore();
  });
});
