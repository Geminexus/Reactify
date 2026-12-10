import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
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
    render(<TruncatedText text="Caneca" />);

    const text = screen.getByText("Caneca");
    act(() => text.focus());

    expect(text).not.toHaveFocus();
  });

  it("className da instância e dos padrões somam no texto", () => {
    stubWidths(120, 120);
    render(
      <KitDefaults value={{ TruncatedText: { className: "custom-defaults" } }}>
        <TruncatedText text="Caneca" className="custom-instance" />
      </KitDefaults>,
    );

    expect(screen.getByText("Caneca")).toHaveClass("custom-defaults", "custom-instance");
  });

  // O corte em `lines` linhas só existe com layout: a prova é o `play` da
  // story "Duas linhas", no navegador.

  it("children desenha o nó e o tooltip mostra o text", async () => {
    stubWidths(400, 120);
    render(
      <TruncatedText text="Caneca esmaltada azul, 350 ml">
        <mark>Caneca</mark> esmaltada azul, 350 ml
      </TruncatedText>,
    );

    const term = screen.getByText("Caneca", { selector: "mark" });
    await userEvent.hover(term);

    expect(
      await screen.findByText("Caneca esmaltada azul, 350 ml", { selector: "div" }),
    ).toBeInTheDocument();
  });

  it("classNames.tooltip chega no balão do tooltip, e o padrão soma nele", async () => {
    stubWidths(400, 120);
    render(
      <KitDefaults value={{ TruncatedText: { classNames: { tooltip: "custom-tip-defaults" } } }}>
        <TruncatedText text="Caneca esmaltada" classNames={{ tooltip: "custom-tip-instance" }} />
      </KitDefaults>,
    );

    await userEvent.hover(screen.getByText("Caneca esmaltada"));

    // Dois nós têm o texto (o gatilho e o balão): o balão é o único `div`.
    const tooltip = await screen.findByText("Caneca esmaltada", { selector: "div" });
    expect(tooltip).toHaveClass("custom-tip-defaults", "custom-tip-instance");
  });

  it("slotProps.tooltip soma a classe ao balão", async () => {
    stubWidths(400, 120);
    render(
      <TruncatedText
        text="Caneca esmaltada"
        classNames={{ tooltip: "custom-tip" }}
        slotProps={{ tooltip: { className: "slot-tip" } }}
      />,
    );

    await userEvent.hover(screen.getByText("Caneca esmaltada"));

    const tooltip = await screen.findByText("Caneca esmaltada", { selector: "div" });
    expect(tooltip).toHaveClass("custom-tip", "slot-tip");
  });

  it("o atraso do tooltip segue o Tooltip.delay dos padrões", async () => {
    stubWidths(400, 120);
    render(
      <KitDefaults value={{ Tooltip: { delay: 900 } }}>
        <TruncatedText text="Caneca esmaltada" />
      </KitDefaults>,
    );

    await userEvent.hover(screen.getByText("Caneca esmaltada"));
    await act(() => new Promise((resolve) => setTimeout(resolve, 500)));
    // Antes do atraso o balão (o único `div`) ainda não abriu.
    expect(screen.queryByText("Caneca esmaltada", { selector: "div" })).not.toBeInTheDocument();

    expect(
      await screen.findByText("Caneca esmaltada", { selector: "div" }, { timeout: 2000 }),
    ).toBeInTheDocument();
  });

  it("honra o data-slot de quem usa a peça e mantém o padrão sem ele", () => {
    const { rerender } = render(<TruncatedText text="Mercado Central" />);
    expect(screen.getByText("Mercado Central")).toHaveAttribute("data-slot", "truncated-text");

    rerender(<TruncatedText text="Mercado Central" {...{ "data-slot": "minha-peca-texto" }} />);
    expect(screen.getByText("Mercado Central")).toHaveAttribute("data-slot", "minha-peca-texto");
  });
});
