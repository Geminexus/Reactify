import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Calendar } from "./calendar";

// Dezembro de 2026, com "hoje" fixo: o teste não depende do relógio.
const today = new Date(2026, 11, 15);
const december = new Date(2026, 11, 1);
const day = (date: number) => new Date(2026, 11, date);
const dayButton = (date: number) =>
  screen.getByRole("button", { name: new RegExp(`\\b${date} de dezembro`) });

describe("Calendar", () => {
  it("no single, clicar escolhe o dia e clicar de novo desmarca", async () => {
    const onValueChange = vi.fn();
    render(<Calendar today={today} defaultMonth={december} onValueChange={onValueChange} />);
    await userEvent.click(dayButton(10));
    expect(onValueChange).toHaveBeenLastCalledWith(day(10));
    await userEvent.click(dayButton(10));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("com required, o dia escolhido não desmarca", async () => {
    const onValueChange = vi.fn();
    render(<Calendar today={today} value={day(10)} required onValueChange={onValueChange} />);
    await userEvent.click(dayButton(10));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("no range, o segundo clique entrega o intervalo em ordem", async () => {
    const onRangeChange = vi.fn();
    render(
      <Calendar
        selection="range"
        today={today}
        defaultMonth={december}
        onRangeChange={onRangeChange}
      />,
    );
    await userEvent.click(dayButton(10));
    expect(onRangeChange).not.toHaveBeenCalled();
    await userEvent.click(dayButton(5));
    expect(onRangeChange).toHaveBeenCalledExactlyOnceWith({ from: day(5), to: day(10) });
  });

  it("o intervalo não atravessa dia indisponível: o segundo clique recomeça dali", async () => {
    const onRangeChange = vi.fn();
    render(
      <Calendar
        selection="range"
        today={today}
        defaultMonth={december}
        isDateDisabled={(date) => date.getDate() === 8}
        onRangeChange={onRangeChange}
      />,
    );
    await userEvent.click(dayButton(5));
    await userEvent.click(dayButton(10));
    expect(onRangeChange).not.toHaveBeenCalled();
    await userEvent.click(dayButton(12));
    expect(onRangeChange).toHaveBeenCalledExactlyOnceWith({ from: day(10), to: day(12) });
  });

  it("no multiple, cada clique liga e desliga um dia", async () => {
    const onValuesChange = vi.fn();
    render(
      <Calendar
        selection="multiple"
        today={today}
        defaultValues={[day(3)]}
        onValuesChange={onValuesChange}
      />,
    );
    await userEvent.click(dayButton(4));
    expect(onValuesChange).toHaveBeenLastCalledWith([day(3), day(4)]);
    await userEvent.click(dayButton(3));
    expect(onValuesChange).toHaveBeenLastCalledWith([day(4)]);
  });

  it("a marca e o motivo do indisponível entram no nome do dia", () => {
    render(
      <Calendar
        today={today}
        defaultMonth={december}
        getDayMarker={(date) =>
          date.getDate() === 18 ? { label: "3 entregas", count: 3 } : undefined
        }
        isDateDisabled={(date) => (date.getDate() === 20 ? "Sem entrega aos domingos" : false)}
      />,
    );
    expect(screen.getByRole("button", { name: /18 de dezembro.*3 entregas/ })).toBeEnabled();
    expect(
      screen.getByRole("button", { name: /20 de dezembro.*Sem entrega aos domingos/ }),
    ).toBeDisabled();
  });

  it("min e max deixam de fora os dias além deles", () => {
    render(<Calendar today={today} defaultMonth={december} min={day(10)} max={day(20)} />);
    expect(dayButton(9)).toBeDisabled();
    expect(dayButton(10)).toBeEnabled();
    expect(dayButton(21)).toBeDisabled();
  });

  it("readonly mostra a seleção e não muda", async () => {
    const onValueChange = vi.fn();
    render(<Calendar today={today} value={day(10)} readonly onValueChange={onValueChange} />);
    await userEvent.click(dayButton(12));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("onMonthChange avisa a troca do mês pelas setas", async () => {
    const onMonthChange = vi.fn();
    render(<Calendar today={today} defaultMonth={december} onMonthChange={onMonthChange} />);
    await userEvent.click(screen.getByRole("button", { name: /próximo mês/i }));
    expect(onMonthChange).toHaveBeenCalledExactlyOnceWith(new Date(2027, 0, 1));
  });

  it("avisa em dev o valor do modo errado", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Calendar today={today} selection="range" value={day(10)} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`value` é do modo"));
    error.mockRestore();
  });

  it("em RTL, a seta para a esquerda leva ao dia seguinte e a da direita, ao anterior", async () => {
    render(
      <div dir="rtl">
        <Calendar today={today} defaultMonth={december} />
      </div>,
    );
    dayButton(10).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(dayButton(11)).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(dayButton(9)).toHaveFocus();
  });

  it("em LTR, as setas seguem a leitura e a raiz não ganha `dir`", async () => {
    const { container } = render(<Calendar today={today} defaultMonth={december} />);
    dayButton(10).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(dayButton(9)).toHaveFocus();
    expect(container.querySelector("[dir]")).toBeNull();
  });
});
