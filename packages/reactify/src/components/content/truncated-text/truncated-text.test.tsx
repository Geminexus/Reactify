import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";

import { TruncatedText } from "./truncated-text";

// O jsdom não faz layout: simula a largura do texto e a da caixa.
function stubWidths(scrollWidth: number, clientWidth: number) {
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
}

afterEach(() => vi.restoreAllMocks());

describe("TruncatedText", () => {
  it("cortado, recebe foco pelo teclado mesmo sem provider acima", () => {
    stubWidths(400, 120);
    render(<TruncatedText text="Revisor de contratos de manutenção predial" />);

    // `focus()` só pega em elemento focável: prova que o teclado chega ao texto.
    const text = screen.getByText("Revisor de contratos de manutenção predial");
    act(() => text.focus());

    expect(text).toHaveFocus();
  });

  it("inteiro, não vira parada de Tab", () => {
    stubWidths(120, 120);
    render(<TruncatedText text="Curador" />);

    const text = screen.getByText("Curador");
    act(() => text.focus());

    expect(text).not.toHaveFocus();
  });
});
