import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import {
  Tooltip as PrimitiveTooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../primitives/tooltip";
import { Tooltip } from "./tooltip";

const CONTENT = "Baixar a nota fiscal";

// Timers falsos: o atraso de abertura é um setTimeout do Base UI, e o
// `user-event` trava com eles no vitest, então o mouse é simulado por eventos.
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function hover(name: string) {
  const button = screen.getByRole("button", { name });
  fireEvent.pointerEnter(button, { pointerType: "mouse" });
  fireEvent.mouseEnter(button);
  fireEvent.mouseMove(button);
}

function unhover(name: string) {
  const button = screen.getByRole("button", { name });
  fireEvent.pointerLeave(button, { pointerType: "mouse" });
  fireEvent.mouseLeave(button);
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function renderAndHover(ui: ReactElement) {
  render(ui);
  hover("Baixar");
}

describe("Tooltip com atraso configurável", () => {
  it("abre depois do atraso da instância", async () => {
    renderAndHover(
      <Tooltip content={CONTENT} delay={800}>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    await advance(500);
    expect(screen.queryByText(CONTENT)).not.toBeInTheDocument();
    await advance(350);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it("o padrão do kit é 300ms", async () => {
    renderAndHover(
      <Tooltip content={CONTENT}>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    await advance(250);
    expect(screen.queryByText(CONTENT)).not.toBeInTheDocument();
    await advance(100);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it("desligado (disabled), não abre", async () => {
    renderAndHover(
      <Tooltip content={CONTENT} disabled>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    await advance(1000);
    expect(screen.queryByText(CONTENT)).not.toBeInTheDocument();
  });

  it("defaults.Tooltip.delay vale e a instância vence", async () => {
    render(
      <KitDefaults value={{ Tooltip: { delay: 900 } }}>
        <Tooltip content="Do padrão">
          <button type="button">Padrão</button>
        </Tooltip>
        <Tooltip content="Da instância" delay={100}>
          <button type="button">Instância</button>
        </Tooltip>
      </KitDefaults>,
    );
    hover("Padrão");
    await advance(500);
    expect(screen.queryByText("Do padrão")).not.toBeInTheDocument();
    await advance(500);
    expect(screen.getByText("Do padrão")).toBeInTheDocument();
    unhover("Padrão");
    await advance(500);
    hover("Instância");
    await advance(150);
    expect(screen.getByText("Da instância")).toBeInTheDocument();
  });
});

describe("Tooltip com className e classNames", () => {
  it("className chega no balão e classNames.arrow na seta", async () => {
    renderAndHover(
      <KitDefaults value={{ Tooltip: { className: "custom-balloon-defaults" } }}>
        <Tooltip
          content={CONTENT}
          delay={0}
          className="custom-balloon"
          classNames={{ arrow: "custom-arrow" }}
        >
          <button type="button">Baixar</button>
        </Tooltip>
      </KitDefaults>,
    );
    await advance(50);
    const balloon = screen.getByText(CONTENT).closest("[data-slot=tooltip-content]");
    expect(balloon).toHaveClass("custom-balloon", "custom-balloon-defaults");
    expect(balloon?.querySelector("[data-slot=tooltip-arrow]")).toHaveClass("custom-arrow");
  });
});

describe("Tooltip em grupo e com estado", () => {
  it("dentro do KitProvider não cria provider próprio", async () => {
    render(
      <KitProvider toaster={false}>
        <Tooltip content="Baixar a nota fiscal">
          <button type="button">Baixar</button>
        </Tooltip>
        <Tooltip content="Imprimir a etiqueta">
          <button type="button">Imprimir</button>
        </Tooltip>
      </KitProvider>,
    );
    hover("Baixar");
    await advance(350);
    expect(screen.getByText("Baixar a nota fiscal")).toBeInTheDocument();

    // O grupo está ativo: a dica vizinha abre sem esperar o atraso.
    unhover("Baixar");
    hover("Imprimir");
    await advance(50);
    expect(screen.getByText("Imprimir a etiqueta")).toBeInTheDocument();
  });

  it("openOnClick abre no clique", async () => {
    render(
      <Tooltip content={CONTENT} openOnClick>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Baixar" }));
    await advance(10);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it("openOnClick no toque: o hover que o navegador emula depois do toque não fecha", async () => {
    render(
      <Tooltip content={CONTENT} openOnClick>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Baixar" });
    // O toque: o navegador emula o mouse (entra, move, clica) e, ao sair do
    // gesto, o hover do Base UI pede para fechar.
    fireEvent.pointerEnter(button, { pointerType: "touch" });
    fireEvent.pointerDown(button, { pointerType: "touch" });
    fireEvent.mouseEnter(button);
    fireEvent.mouseMove(button);
    fireEvent.pointerUp(button, { pointerType: "touch" });
    fireEvent.click(button);
    fireEvent.pointerLeave(button, { pointerType: "touch" });
    fireEvent.mouseLeave(button);
    await advance(500);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it("sem openOnClick, o toque não muda nada: a dica controlada fecha como antes", async () => {
    const onOpenChange = vi.fn();
    render(
      <Tooltip content={CONTENT} open onOpenChange={onOpenChange}>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Baixar" });
    fireEvent.pointerEnter(button, { pointerType: "touch" });
    fireEvent.pointerDown(button, { pointerType: "touch" });
    fireEvent.mouseEnter(button);
    fireEvent.mouseMove(button);
    await advance(400);
    fireEvent.pointerLeave(button, { pointerType: "touch" });
    fireEvent.mouseLeave(button);
    await advance(500);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("controlado segue o open", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Tooltip content={CONTENT} open onOpenChange={onOpenChange}>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    await advance(10);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();

    // Esc pede para fechar, mas quem decide é o app.
    fireEvent.keyDown(document.body, { key: "Escape" });
    await advance(10);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();

    rerender(
      <Tooltip content={CONTENT} open={false} onOpenChange={onOpenChange}>
        <button type="button">Baixar</button>
      </Tooltip>,
    );
    await advance(500);
    expect(screen.queryByText(CONTENT)).not.toBeInTheDocument();
  });
});

describe("Grupo de dicas aninhado", () => {
  it("KitProvider aninhado com outro delay troca o atraso das dicas de dentro", async () => {
    render(
      <KitProvider toaster={false}>
        <KitProvider defaults={{ Tooltip: { delay: 900 } }}>
          <PrimitiveTooltip>
            <TooltipTrigger render={<button type="button">Baixar</button>} />
            <TooltipContent>{CONTENT}</TooltipContent>
          </PrimitiveTooltip>
        </KitProvider>
      </KitProvider>,
    );
    hover("Baixar");
    await advance(500);
    expect(screen.queryByText(CONTENT)).not.toBeInTheDocument();
    await advance(450);
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });
});

describe("Grupo de dicas sem remontar", () => {
  it("trocar o delay do KitProvider aninhado não remonta a subárvore", () => {
    function App({ delay }: { delay: number }) {
      return (
        <KitProvider toaster={false}>
          <KitProvider defaults={{ Tooltip: { delay } }}>
            <input aria-label="Cliente" />
          </KitProvider>
        </KitProvider>
      );
    }
    const { rerender } = render(<App delay={900} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Cliente" }), {
      target: { value: "Mercado Central" },
    });

    // O mesmo atraso do grupo de fora (o padrão, 300).
    rerender(<App delay={300} />);

    expect(screen.getByRole("textbox", { name: "Cliente" })).toHaveValue("Mercado Central");
  });
});
