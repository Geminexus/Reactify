import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { DateField } from "./date-field";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

const schema = z.object({
  destinatario: z.string({ error: "Informe o destinatário." }).min(1, "Informe o destinatário."),
  transportadora: z.string({ error: "Escolha a transportadora." }),
  entrega: z.date({ error: "Informe a data de entrega." }),
});
type Values = z.infer<typeof schema>;

const carriers = [
  { value: "rapida", label: "Rápida Express" },
  { value: "norte", label: "Norte Cargas" },
];

// Formulário de entrega escrito com react-hook-form: sem `defaultValues`, cada
// campo recebe o `{...field}` do `Controller`, sem adaptador.
function DeliveryForm({ onSubmit }: { onSubmit: (values: Values) => void }) {
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <Controller
        control={form.control}
        name="destinatario"
        render={({ field, fieldState }) => (
          <TextField {...field} label="Destinatário" error={fieldState.error?.message} />
        )}
      />
      <Controller
        control={form.control}
        name="transportadora"
        render={({ field, fieldState }) => (
          <SelectField
            {...field}
            label="Transportadora"
            options={carriers}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={form.control}
        name="entrega"
        render={({ field, fieldState }) => (
          <DateField {...field} label="Entrega" error={fieldState.error?.message} />
        )}
      />
      <button type="submit">Agendar</button>
    </form>
  );
}

describe("campos convencionais no Controller do react-hook-form", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enviar vazio mostra os erros e foca o primeiro campo", async () => {
    render(<DeliveryForm onSubmit={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Agendar" }));

    expect(await screen.findByText("Informe o destinatário.")).toBeInTheDocument();
    expect(screen.getByText("Escolha a transportadora.")).toBeInTheDocument();
    expect(screen.getByText("Informe a data de entrega.")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Destinatário" }));
  });

  it("preencher e enviar entrega os valores", async () => {
    const onSubmit = vi.fn();
    render(<DeliveryForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Destinatário" }), "Loja Centro");
    await userEvent.click(screen.getByRole("combobox", { name: "Transportadora" }));
    await userEvent.click(await screen.findByRole("option", { name: "Rápida Express" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Entrega" }), "15032026");
    await userEvent.click(screen.getByRole("button", { name: "Agendar" }));

    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      destinatario: "Loja Centro",
      transportadora: "rapida",
      entrega: expect.any(Date),
    });
    expect(onSubmit.mock.calls[0]?.[0].entrega.getDate()).toBe(15);
  });

  it("digitar no primeiro render não avisa troca de modo", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<DeliveryForm onSubmit={vi.fn()} />);

    await userEvent.type(screen.getByRole("textbox", { name: "Destinatário" }), "Loja");

    expect(error).not.toHaveBeenCalled();
  });

  it("sair do campo marca como tocado", async () => {
    function Touched() {
      const form = useForm<{ nome: string }>();
      return (
        <>
          <Controller
            control={form.control}
            name="nome"
            render={({ field, fieldState }) => (
              <>
                <TextField {...field} label="Nome" />
                <output>{fieldState.isTouched ? "tocado" : "intacto"}</output>
              </>
            )}
          />
          <button type="button">Fora</button>
        </>
      );
    }
    render(<Touched />);
    expect(screen.getByRole("status")).toHaveTextContent("intacto");

    await userEvent.click(screen.getByRole("textbox", { name: "Nome" }));
    await userEvent.click(screen.getByRole("button", { name: "Fora" }));

    expect(screen.getByRole("status")).toHaveTextContent("tocado");
  });

  it("setFocus leva o foco ao controle do campo", async () => {
    function Focusable() {
      const form = useForm<{ nome: string }>();
      return (
        <>
          <Controller
            control={form.control}
            name="nome"
            render={({ field }) => <TextField {...field} label="Nome" />}
          />
          <button type="button" onClick={() => form.setFocus("nome")}>
            Focar
          </button>
        </>
      );
    }
    render(<Focusable />);

    await userEvent.click(screen.getByRole("button", { name: "Focar" }));

    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveFocus();
  });

  it("DateField: erro no envio foca o campo de data e disabled o desabilita", async () => {
    function OnlyDate({ locked }: { locked?: boolean }) {
      const form = useForm<{ entrega: Date }>({
        resolver: zodResolver(z.object({ entrega: z.date({ error: "Informe a data." }) })),
      });
      return (
        <form onSubmit={form.handleSubmit(vi.fn())} noValidate>
          <Controller
            control={form.control}
            name="entrega"
            disabled={locked}
            render={({ field, fieldState }) => (
              <DateField {...field} label="Entrega" error={fieldState.error?.message} />
            )}
          />
          <button type="submit">Agendar</button>
        </form>
      );
    }
    const { unmount } = render(<OnlyDate />);

    await userEvent.click(screen.getByRole("button", { name: "Agendar" }));

    expect(await screen.findByText("Informe a data.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Entrega" })).toHaveFocus();
    unmount();

    render(<OnlyDate locked />);
    expect(screen.getByRole("textbox", { name: "Entrega" })).toBeDisabled();
  });

  it("disabled do Controller desabilita o controle", () => {
    function Locked() {
      const form = useForm<{ nome: string }>();
      return (
        <Controller
          control={form.control}
          name="nome"
          disabled
          render={({ field }) => <TextField {...field} label="Nome" />}
        />
      );
    }
    render(<Locked />);

    expect(screen.getByRole("textbox", { name: "Nome" })).toBeDisabled();
  });
});
