import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { FormSection } from "./form-sections";
import { FormSubmitError } from "./form-submit-error";

const schema = z.object({
  name: z.string().min(1),
  useCredential: z.boolean().optional(),
  credentialName: z.string().min(1),
});
type Values = z.infer<typeof schema>;

const sections: FormSection<Values>[] = [
  {
    title: "Agente",
    fields: [
      { type: "text", name: "name", label: "Nome" },
      { type: "checkbox", name: "useCredential", label: "Usar credencial" },
      {
        type: "text",
        name: "credentialName",
        label: "Credencial",
        show: (values) => values.useCredential === true,
      },
    ],
  },
];

function setup(onSubmit: (values: Values) => Promise<void>) {
  render(
    <FormBuilder
      schema={schema}
      sections={sections}
      defaultValues={{ name: "", useCredential: false }}
      onSubmit={onSubmit}
      submitLabel="Criar agente"
    />,
  );
  return { submit: () => userEvent.click(screen.getByRole("button", { name: "Criar agente" })) };
}

describe("FormBuilder", () => {
  it("enviar vazio mostra o erro do schema no campo e não chama onSubmit", async () => {
    const onSubmit = vi.fn(async () => {});
    const { submit } = setup(onSubmit);

    await submit();

    const name = screen.getByRole("textbox", { name: "Nome" });
    await waitFor(() => expect(name).toHaveAccessibleDescription("Preencha este campo."));
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("campo com show falso não aparece e não bloqueia o envio", async () => {
    const onSubmit = vi.fn(async () => {});
    const { submit } = setup(onSubmit);

    expect(screen.queryByRole("textbox", { name: "Credencial" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await submit();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Triagem", useCredential: false });
  });

  it("ligar a opção mostra o campo e desligar o tira do DOM sem nó preso", async () => {
    setup(async () => {});
    const option = screen.getByRole("checkbox", { name: "Usar credencial" });

    await userEvent.click(option);
    expect(await screen.findByRole("textbox", { name: "Credencial" })).toBeInTheDocument();

    await userEvent.click(option);
    await waitFor(() =>
      expect(screen.queryByRole("textbox", { name: "Credencial" })).not.toBeInTheDocument(),
    );
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
  });

  it("com movimento, o campo desligado sai com transição antes de deixar o DOM", async () => {
    // Fora do movimento reduzido: a saída dura `--duration-fast`.
    const motion = document.createElement("style");
    motion.textContent = ":root { --duration-fast: 200ms; }";
    document.head.append(motion);
    try {
      setup(async () => {});
      const option = screen.getByRole("checkbox", { name: "Usar credencial" });
      await userEvent.click(option);
      await screen.findByRole("textbox", { name: "Credencial" });

      await userEvent.click(option);

      expect(screen.getByRole("textbox", { name: "Credencial" })).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.queryByRole("textbox", { name: "Credencial" })).not.toBeInTheDocument(),
      );
    } finally {
      motion.remove();
    }
  });

  it("campo que passa a aparecer entra na validação", async () => {
    const onSubmit = vi.fn(async () => {});
    const { submit } = setup(onSubmit);

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await userEvent.click(screen.getByRole("checkbox", { name: "Usar credencial" }));
    await submit();

    const credential = await screen.findByRole("textbox", { name: "Credencial" });
    await waitFor(() => expect(credential).toHaveAttribute("aria-invalid", "true"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("FormSubmitError com fieldErrors mostra a mensagem no campo", async () => {
    const { submit } = setup(async () => {
      throw new FormSubmitError({ fieldErrors: { name: "Já existe um agente com este nome." } });
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await submit();

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription(
        "Já existe um agente com este nome.",
      ),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("fieldErrors de campo que não existe no formulário vai para o erro geral", async () => {
    const { submit } = setup(async () => {
      throw new FormSubmitError({
        fieldErrors: { "modelConfig.provider": "Provedor indisponível." },
      });
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Provedor indisponível.");
  });

  it("fieldErrors de campo escondido também vai para o erro geral", async () => {
    const { submit } = setup(async () => {
      throw new FormSubmitError({ fieldErrors: { credentialName: "Credencial revogada." } });
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Credencial revogada.");
  });

  it("erro que não é FormSubmitError vira o erro geral genérico", async () => {
    const { submit } = setup(async () => {
      throw new TypeError("Failed to fetch");
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Tente de novo");
  });

  it("campo aninhado escondido não bloqueia o envio e o default do schema continua", async () => {
    const nested = z.object({
      name: z.string().min(1),
      modelConfig: z.object({
        model: z.string().default("claude-sonnet"),
        usesOwnKey: z.boolean().optional(),
        apiKey: z.string().min(20),
      }),
    });
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={nested}
        sections={[
          {
            fields: [
              { type: "text", name: "name", label: "Nome" },
              { type: "checkbox", name: "modelConfig.usesOwnKey", label: "Usar chave própria" },
              {
                type: "secret",
                name: "modelConfig.apiKey",
                label: "Chave de API",
                show: (values) => values.modelConfig?.usesOwnKey === true,
              },
            ],
          },
        ]}
        defaultValues={{ name: "", modelConfig: { usesOwnKey: false } }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Triagem",
        modelConfig: { model: "claude-sonnet", usesOwnKey: false },
      }),
    );
  });

  it("show com schema refinado falha na montagem, não no envio", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const refined = z
      .object({ name: z.string(), usesOwnKey: z.boolean().optional(), apiKey: z.string() })
      .refine((values) => values.name !== values.apiKey);

    expect(() =>
      render(
        <FormBuilder
          schema={refined}
          sections={[
            {
              fields: [
                {
                  type: "text",
                  name: "apiKey",
                  label: "Chave",
                  show: (values) => values.usesOwnKey === true,
                },
              ],
            },
          ]}
          onSubmit={async () => {}}
        />,
      ),
    ).toThrow(/refine/);
  });

  it("envio que resolve anuncia o sucesso no botão, que volta ao normal depois de 1600ms", async () => {
    // Só o relógio do `setTimeout`: o agendador do React segue real.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      setup(async () => {});
      fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), {
        target: { value: "Triagem" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Criar agente" }));
      // Deixa a validação e o `onSubmit` assíncronos terminarem sem andar o relógio.
      await act(() => vi.advanceTimersByTimeAsync(0));

      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Salvo");

      await act(() => vi.advanceTimersByTimeAsync(1599));
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
      await act(() => vi.advanceTimersByTimeAsync(1));
      expect(screen.getByRole("button", { name: "Criar agente" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("");
    } finally {
      vi.useRealTimers();
    }
  });

  it("novo envio durante o sucesso reinicia os 1600ms", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      setup(async () => {});
      fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), {
        target: { value: "Triagem" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Criar agente" }));
      await act(() => vi.advanceTimersByTimeAsync(0));
      expect(screen.getByRole("status")).toHaveTextContent("Salvo");

      await act(() => vi.advanceTimersByTimeAsync(1000));
      fireEvent.click(screen.getByRole("button", { name: "Salvo" }));
      await act(() => vi.advanceTimersByTimeAsync(0));

      await act(() => vi.advanceTimersByTimeAsync(1599));
      expect(screen.getByRole("status")).toHaveTextContent("Salvo");
      await act(() => vi.advanceTimersByTimeAsync(1));
      expect(screen.getByRole("status")).toHaveTextContent("");
      expect(screen.getByRole("button", { name: "Criar agente" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("reenvio que rejeita durante o sucesso tira o Salvo e não o anuncia", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      let attempt = 0;
      setup(async () => {
        attempt += 1;
        if (attempt > 1) throw new TypeError("Failed to fetch");
      });
      fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), {
        target: { value: "Triagem" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Criar agente" }));
      await act(() => vi.advanceTimersByTimeAsync(0));
      expect(screen.getByRole("status")).toHaveTextContent("Salvo");

      await act(() => vi.advanceTimersByTimeAsync(500));
      fireEvent.click(screen.getByRole("button", { name: "Salvo" }));
      await act(() => vi.advanceTimersByTimeAsync(0));

      expect(screen.getByRole("alert")).toHaveTextContent("Tente de novo");
      expect(screen.getByRole("button", { name: "Criar agente" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("");
    } finally {
      vi.useRealTimers();
    }
  });

  it("envio que rejeita não mostra sucesso", async () => {
    const { submit } = setup(async () => {
      throw new TypeError("Failed to fetch");
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Triagem");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Tente de novo");
    expect(screen.getByRole("button", { name: "Criar agente" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("submit repetido durante o envio não envia de novo", async () => {
    let finish!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((done) => (finish = done)));
    setup(onSubmit);
    const name = screen.getByRole("textbox", { name: "Nome" });
    await userEvent.type(name, "Triagem");
    const form = name.closest("form")!;

    // Enter no campo com o botão em "carregando" (aria-disabled) ainda submete o form.
    fireEvent.submit(form);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    fireEvent.submit(form);
    fireEvent.submit(form);
    await act(async () => finish());

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
