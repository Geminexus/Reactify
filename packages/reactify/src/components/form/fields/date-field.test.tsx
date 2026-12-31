import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { DateField } from "./date-field";
import { FormBody } from "../form-body";
import { FormBuilder } from "../form-builder";
import { FormDialog } from "../form-dialog";
import { useFormController } from "../use-form-controller";
import { KitProvider } from "../../../lib/kit-provider";

// "Hoje" fixo: o calendário abre no mês de hoje e marca o dia. Só o `Date` é
// falso; os timers seguem reais para o userEvent.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 2, 10) });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("campo de data: digitação", () => {
  it('digitar "15/03/2026" grava a data', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "15032026", { delay: null });
    expect(input).toHaveValue("15/03/2026");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ review: new Date(2026, 2, 15) });
  });

  it("a barra digitada conta: o cursor passa dela e a data sai certa", async () => {
    const onChange = vi.fn();
    render(<DateField label="Revisar em" onChange={onChange} />);

    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Revisar em" });
    await userEvent.type(input, "15/", { delay: null });
    expect(input).toHaveValue("15/");
    expect(input.selectionStart).toBe(3);

    await userEvent.keyboard("03/2026");
    expect(input).toHaveValue("15/03/2026");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 2, 15));
  });

  it("segue o formato do locale do provider (mm/dd/yyyy em en-US)", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <KitProvider locale="en-US">
        <FormBuilder
          schema={z.object({ review: z.date() })}
          sections={[{ fields: [{ type: "date", name: "review", label: "Review on" }] }]}
          onSubmit={onSubmit}
          submitLabel="Save"
        />
      </KitProvider>,
    );

    const input = screen.getByRole("textbox", { name: "Review on" });
    await userEvent.type(input, "03152026", { delay: null });
    expect(input).toHaveValue("03/15/2026");

    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledWith({ review: new Date(2026, 2, 15) });
  });

  it("data que não existe mostra erro ao sair e bloqueia o envio, mesmo com schema opcional", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "31022026", { delay: null });
    await userEvent.tab();
    expect(input).toHaveAccessibleDescription("Digite uma data válida, no formato dd/mm/aaaa.");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("31/02/2026");
  });

  it("texto incompleto não mostra erro ao ir para o calendário, só quando ele fecha sem escolha", async () => {
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        onSubmit={vi.fn(async () => {})}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "1503", { delay: null });
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(input).not.toHaveAttribute("aria-invalid");

    await userEvent.keyboard("{Escape}");
    expect(input).toHaveAccessibleDescription("Digite uma data válida, no formato dd/mm/aaaa.");
  });

  it("na edição, texto incompleto sobre a data salva bloqueia o envio em vez de apagá-la", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        defaultValues={{ review: new Date(2027, 0, 15) }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "{Backspace}{Backspace}", { delay: null });
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveAccessibleDescription("Digite uma data válida, no formato dd/mm/aaaa.");
  });

  it("sair da moldura pelo botão do calendário (Shift+Tab duas vezes) também mostra o erro", async () => {
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        onSubmit={vi.fn(async () => {})}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "1503", { delay: null });
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Abrir calendário" })).toHaveFocus();
    expect(input).not.toHaveAttribute("aria-invalid");

    await userEvent.tab({ shift: true });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Digite uma data válida, no formato dd/mm/aaaa.");
  });

  it("data digitada fora de [min, max] mostra erro e bloqueia o envio, mesmo com schema opcional", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[
          {
            fields: [
              {
                type: "date",
                name: "review",
                label: "Revisar em",
                min: new Date(2026, 0, 1),
                max: new Date(2026, 11, 31),
              },
            ],
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "15032027", { delay: null });
    await userEvent.tab();
    expect(input).toHaveAccessibleDescription("Use uma data até 31/12/2026.");
    expect(input).toHaveAttribute("aria-invalid", "true");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("campo de data: calendário", () => {
  it('clicar no rótulo do mês abre os 12 meses, e escolher "abril" volta aos dias de abril', async () => {
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        onSubmit={vi.fn(async () => {})}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: "março 2026" }));

    const months = screen.getByRole("group", { name: "Meses de 2026" });
    expect(within(months).getAllByRole("button")).toHaveLength(12);

    await userEvent.click(within(months).getByRole("button", { name: "abril" }));
    expect(screen.getByRole("grid", { name: "abril 2026" })).toBeInTheDocument();
  });

  it("clicar de novo no rótulo abre os anos, e escolher um ano mostra os meses dele", async () => {
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
        onSubmit={vi.fn(async () => {})}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: "março 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "2026" }));

    const years = screen.getByRole("group", { name: /^Anos de/ });
    await userEvent.click(within(years).getByRole("button", { name: "2024" }));
    expect(screen.getByRole("group", { name: "Meses de 2024" })).toBeInTheDocument();
  });

  it("no range, o segundo clique fecha o intervalo", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ period: z.object({ from: z.date(), to: z.date() }) })}
        sections={[{ fields: [{ type: "date", name: "period", label: "Período", range: true }] }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: /20 de março de 2026/ }));
    // Depois do primeiro clique o calendário segue aberto, esperando o fim.
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /16 de março de 2026/ }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Período" })).toHaveValue("16/03/2026 – 20/03/2026");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({
      period: { from: new Date(2026, 2, 16), to: new Date(2026, 2, 20) },
    });
  });

  it("no range, o intervalo não atravessa dia bloqueado: o segundo clique recomeça dali", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ period: z.object({ from: z.date(), to: z.date() }) })}
        sections={[
          {
            fields: [
              {
                type: "date",
                name: "period",
                label: "Período",
                range: true,
                isDateDisabled: (date) => date.getDay() === 0 || date.getDay() === 6,
              },
            ],
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    // 13/03/2026 é sexta; 16/03 é segunda, depois do fim de semana bloqueado.
    await userEvent.click(await screen.findByRole("button", { name: /13 de março de 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: /16 de março de 2026/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /17 de março de 2026/ }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({
      period: { from: new Date(2026, 2, 16), to: new Date(2026, 2, 17) },
    });
  });

  it("o feriado tem o nome no nome acessível do dia e continua escolhível", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date() })}
        sections={[
          {
            fields: [
              {
                type: "date",
                name: "review",
                label: "Revisar em",
                holidays: [{ date: new Date(2026, 3, 3), name: "Sexta-feira Santa" }],
              },
            ],
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: "Ir para o próximo mês" }));
    const holiday = screen.getByRole("button", { name: /3 de abril de 2026.*Sexta-feira Santa/ });
    await userEvent.click(holiday);

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ review: new Date(2026, 3, 3) });
  });

  it("dia fora de [min, max] e dia bloqueado por isDateDisabled não se escolhem", async () => {
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[
          {
            fields: [
              {
                type: "date",
                name: "review",
                label: "Revisar em",
                min: new Date(2026, 2, 5),
                isDateDisabled: (date) => date.getDay() === 0,
              },
            ],
          },
        ]}
        onSubmit={vi.fn(async () => {})}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    expect(await screen.findByRole("button", { name: /, 4 de março de 2026/ })).toBeDisabled();
    // 15/03/2026 é domingo.
    expect(screen.getByRole("button", { name: /15 de março de 2026/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /16 de março de 2026/ })).toBeEnabled();
  });
});

describe("campo de data com clearable", () => {
  it("Limpar esvazia uma data inicial: o campo fica vazio e o envio sai sem ela", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[
          { fields: [{ type: "date", name: "review", label: "Revisar em", clearable: true }] },
        ]}
        defaultValues={{ review: new Date(2027, 0, 15) }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    expect(input).toHaveValue("15/01/2027");
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));

    expect(input).toHaveValue("");
    expect(input).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ review: undefined });
  });
});

describe("campo de data com valor inválido de fora do campo", () => {
  it("voltar e avançar de etapa com texto inválido remonta o campo vazio, com erro, sem quebrar", async () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    const onSubmit = vi.fn(async () => {});
    render(
      <FormDialog
        open
        onOpenChange={() => {}}
        title="Agendar revisão"
        submitLabel="Agendar"
        schema={z.object({ name: z.string().min(1), review: z.date().optional() })}
        sections={[
          { id: "identity", fields: [{ type: "text", name: "name", label: "Nome" }] },
          { id: "when", fields: [{ type: "date", name: "review", label: "Revisar em" }] },
        ]}
        steps={[
          { title: "Identidade", sectionIds: ["identity"] },
          { title: "Quando", sectionIds: ["when"] },
        ]}
        onSubmit={onSubmit}
      />,
    );

    await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), "Contrato anual", {
      delay: null,
    });
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    await userEvent.type(await screen.findByRole("textbox", { name: "Revisar em" }), "1503", {
      delay: null,
    });
    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));
    await userEvent.click(await screen.findByRole("button", { name: "Próximo" }));

    const input = await screen.findByRole("textbox", { name: "Revisar em" });
    expect(input).toHaveValue("");
    expect(input).toHaveAccessibleDescription("Digite uma data válida.");
    await userEvent.click(screen.getByRole("button", { name: "Agendar" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("reset do formulário de fora tira o texto inválido e o erro: vale o valor novo", async () => {
    function Harness() {
      const controller = useFormController({
        schema: z.object({ review: z.date().optional() }),
        sections: [{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }],
        onSubmit: async () => {},
      });
      return (
        <>
          <FormBody
            controller={controller}
            sections={[{ fields: [{ type: "date", name: "review", label: "Revisar em" }] }]}
          />
          <button
            type="button"
            onClick={() => controller.form.reset({ review: new Date(2026, 4, 20) })}
          >
            Recarregar
          </button>
        </>
      );
    }
    render(<Harness />);

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "31022026", { delay: null });
    await userEvent.tab();
    expect(input).toHaveAttribute("aria-invalid", "true");

    await userEvent.click(screen.getByRole("button", { name: "Recarregar" }));
    expect(input).toHaveValue("20/05/2026");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("Enter num texto fora do limite mostra o motivo, não o erro genérico", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.date().optional() })}
        sections={[
          {
            fields: [
              { type: "date", name: "review", label: "Revisar em", max: new Date(2026, 11, 31) },
            ],
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "15032027{Enter}", { delay: null });
    expect(input).toHaveAccessibleDescription("Use uma data até 31/12/2026.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("DateField convencional: intervalo com clearable", () => {
  it("Limpar entrega undefined e esvazia o campo", async () => {
    const onChange = vi.fn();
    render(
      <DateField
        label="Janela de coleta"
        range
        clearable
        defaultValue={{ from: new Date(2026, 2, 12), to: new Date(2026, 2, 14) }}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));

    expect(onChange).toHaveBeenCalledWith(undefined);
    expect(screen.getByRole("textbox", { name: "Janela de coleta" })).toHaveValue("");
  });
});

describe("campo de data com valueFormat iso", () => {
  it("iso lê e grava texto yyyy-MM-dd", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.iso.date() })}
        sections={[
          { fields: [{ type: "date", name: "review", label: "Revisar em", valueFormat: "iso" }] },
        ]}
        defaultValues={{ review: "2026-03-15" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("textbox", { name: "Revisar em" })).toHaveValue("15/03/2026");

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: /20 de março de 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ review: "2026-03-20" });
  });

  it("iso digitado grava o texto do dia local, sem passar por UTC", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ review: z.iso.date() })}
        sections={[
          { fields: [{ type: "date", name: "review", label: "Revisar em", valueFormat: "iso" }] },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    // Primeiro dia do ano: em fuso à frente de UTC, `toISOString` voltaria ao ano anterior.
    await userEvent.type(screen.getByRole("textbox", { name: "Revisar em" }), "01012027", {
      delay: null,
    });
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ review: "2027-01-01" });
  });

  it("iso no intervalo grava from e to em texto", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ period: z.object({ from: z.iso.date(), to: z.iso.date() }) })}
        sections={[
          {
            fields: [
              { type: "date", name: "period", label: "Período", range: true, valueFormat: "iso" },
            ],
          },
        ]}
        defaultValues={{ period: { from: "2026-03-12", to: "2026-03-14" } }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("textbox", { name: "Período" })).toHaveValue("12/03/2026 – 14/03/2026");

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: /20 de março de 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: /16 de março de 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ period: { from: "2026-03-16", to: "2026-03-20" } });
  });

  it("iso com texto inválido reprova no z.iso.date", async () => {
    const onSubmit = vi.fn(async () => {});
    const seen: unknown[] = [];
    // Registra o que chega ao schema antes de validá-lo como `z.iso.date()`.
    const isoDate = z.string().refine((value) => {
      seen.push(value);
      return z.iso.date().safeParse(value).success;
    });
    render(
      <FormBuilder
        schema={z.object({ review: isoDate })}
        sections={[
          { fields: [{ type: "date", name: "review", label: "Revisar em", valueFormat: "iso" }] },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Revisar em" });
    await userEvent.type(input, "1503", { delay: null });
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(seen.at(-1)).toBe("15/03");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("DateField convencional entrega o texto e aceita o texto como valor", async () => {
    const onChange = vi.fn();
    render(
      <DateField label="Entrega" valueFormat="iso" defaultValue="2026-03-15" onChange={onChange} />,
    );

    expect(screen.getByRole("textbox", { name: "Entrega" })).toHaveValue("15/03/2026");
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    await userEvent.click(await screen.findByRole("button", { name: /20 de março de 2026/ }));

    expect(onChange).toHaveBeenCalledWith("2026-03-20");
  });
});

describe("campo de data em intervalo: teclado", () => {
  it("Enter, espaço e Alt+ArrowDown abrem o calendário do intervalo", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ period: z.object({ from: z.date(), to: z.date() }).optional() })}
        sections={[{ fields: [{ type: "date", name: "period", label: "Período", range: true }] }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Período" });

    input.focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    // Enter abre o calendário em vez de enviar o formulário.
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    input.focus();
    await userEvent.keyboard(" ");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    input.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});

describe("campo de data com valueFormat iso: valor inválido de fora", () => {
  it("intervalo com texto que não é data lança erro que cita yyyy-MM-dd", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <DateField
          label="Período"
          range
          valueFormat="iso"
          value={{ from: "2026-13-01", to: "2026-03-14" }}
        />,
      ),
    ).toThrow(/{ from: "yyyy-MM-dd"; to: "yyyy-MM-dd" }/);
    spy.mockRestore();
  });
});

describe("campo de data: atalhos de período", () => {
  it("`presets` lista os atalhos do kit; escolher um grava o período e fecha", async () => {
    const onChange = vi.fn();
    render(<DateField label="Período" range presets onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    const group = await screen.findByRole("group", { name: "Atalhos de período" });
    expect(
      within(group)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Hoje", "Últimos 7 dias", "Últimos 30 dias", "Este mês", "Mês passado", "Este ano"]);

    await userEvent.click(within(group).getByRole("button", { name: "Últimos 7 dias" }));
    // "Hoje" é 10/03/2026: de seis dias atrás até hoje.
    expect(onChange).toHaveBeenLastCalledWith({
      from: new Date(2026, 2, 4),
      to: new Date(2026, 2, 10),
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Período" })).toHaveValue("04/03/2026 – 10/03/2026");
  });

  it("o atalho do valor fica marcado, e o que sai do `max` fica desabilitado", async () => {
    render(
      <DateField
        label="Período"
        range
        presets
        max={new Date(2026, 2, 20)}
        defaultValue={{ from: new Date(2026, 1, 1), to: new Date(2026, 1, 28) }}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    const group = await screen.findByRole("group", { name: "Atalhos de período" });
    expect(within(group).getByRole("button", { name: "Mês passado" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // "Este mês" vai até 31/03, depois do `max`.
    expect(within(group).getByRole("button", { name: "Este mês" })).toBeDisabled();
    expect(within(group).getByRole("button", { name: "Hoje" })).toBeEnabled();
  });

  it("o grupo é uma parada de Tab e as setas andam entre os atalhos que se escolhem", async () => {
    render(
      <DateField
        label="Período"
        range
        presets={[
          {
            id: "semana",
            label: "Esta semana",
            range: () => ({ from: new Date(2026, 2, 8), to: new Date(2026, 2, 14) }),
          },
          {
            id: "quinzena",
            label: "Quinzena",
            range: () => ({ from: new Date(2026, 2, 1), to: new Date(2026, 2, 15) }),
          },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }));
    const group = await screen.findByRole("group", { name: "Atalhos de período" });
    const [week, fortnight] = within(group).getAllByRole("button");
    expect(week).toHaveAttribute("tabindex", "0");
    expect(fortnight).toHaveAttribute("tabindex", "-1");

    week!.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(fortnight).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(week).toHaveFocus();
  });
});
