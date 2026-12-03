import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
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
