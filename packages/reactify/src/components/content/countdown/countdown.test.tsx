import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Countdown } from "./countdown";

const NOW = new Date("2026-03-09T12:00:00Z").getTime();
const DAY = 86_400_000;
const HOUR = 3_600_000;

describe("Countdown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("é um timer que o leitor de tela lê em texto calmo, com os números fora da leitura", () => {
    render(<Countdown to={NOW + 2 * DAY + 3 * HOUR + 15 * 60_000 + 9000} />);
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent("Faltam 2 dias e 3 horas");
    const values = [...timer.querySelectorAll('[data-slot="countdown-value"]')].map(
      (node) => node.textContent,
    );
    expect(values).toEqual(["02", "03", "15", "09"]);
    for (const unit of timer.querySelectorAll('[data-slot="countdown-unit"]')) {
      expect(unit).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("sem `days`, as horas absorvem os dias; o nome segue o plural", () => {
    render(<Countdown to={NOW + DAY + HOUR} units={["hours", "minutes"]} />);
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent("Faltam 25 horas");
    expect(timer.querySelector('[data-unit="hours"]')).toHaveTextContent("25horas");
    expect(timer.querySelector('[data-unit="days"]')).toBeNull();
  });

  it("no zero troca pela mensagem do `completed` e chama o onComplete", () => {
    const onComplete = vi.fn();
    render(<Countdown to={NOW + 1000} completed="Promoção encerrada" onComplete={onComplete} />);
    expect(screen.getByRole("timer")).toHaveTextContent("Falta 1 segundo");
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByRole("timer")).toHaveTextContent("Promoção encerrada");
    expect(screen.getByRole("timer")).toHaveAttribute("data-done");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("em linha usa os nomes mínimos, sem o zero à esquerda na primeira unidade", () => {
    render(<Countdown to={NOW + 2 * HOUR} layout="inline" units={["hours", "minutes"]} />);
    expect(screen.getByRole("timer").querySelector('[data-unit="hours"]')).toHaveTextContent("2h");
  });
});
