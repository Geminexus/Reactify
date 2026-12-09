import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { FormSection } from "./form-sections";
import { FormSubmitError } from "./form-submit-error";
import { KitDefaults } from "../../lib/kit-defaults";
import { KitProvider } from "../../lib/kit-provider";
import { enUSMessages } from "../../lib/messages/en-US";
import { rules } from "../../lib/rules";

// Os testes que silenciam o `console.error` não o deixam silenciado para os seguintes.
const announced = () => document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";

afterEach(() => {
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
  vi.restoreAllMocks();
});

const schema = z.object({
  name: z.string().min(1),
  useCoupon: z.boolean().optional(),
  couponCode: z.string().min(1),
});
type Values = z.infer<typeof schema>;

const sections: FormSection<Values>[] = [
  {
    title: "Cliente",
    fields: [
      { type: "text", name: "name", label: "Nome" },
      { type: "checkbox", name: "useCoupon", label: "Aplicar cupom" },
      {
        type: "text",
        name: "couponCode",
        label: "Cupom",
        show: (values) => values.useCoupon === true,
      },
    ],
  },
];

function setup(onSubmit: (values: Values) => Promise<void>) {
  render(
    <FormBuilder
      schema={schema}
      sections={sections}
      defaultValues={{ name: "", useCoupon: false }}
      onSubmit={onSubmit}
      submitLabel="Cadastrar cliente"
    />,
  );
  return {
    submit: () => userEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" })),
  };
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

    expect(screen.queryByRole("textbox", { name: "Cupom" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await submit();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Mercado Bom Preço", useCoupon: false });
  });

  it("ligar a opção mostra o campo e desligar o tira do DOM sem nó preso", async () => {
    setup(async () => {});
    const option = screen.getByRole("checkbox", { name: "Aplicar cupom" });

    await userEvent.click(option);
    expect(await screen.findByRole("textbox", { name: "Cupom" })).toBeInTheDocument();

    await userEvent.click(option);
    await waitFor(() =>
      expect(screen.queryByRole("textbox", { name: "Cupom" })).not.toBeInTheDocument(),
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
      const option = screen.getByRole("checkbox", { name: "Aplicar cupom" });
      await userEvent.click(option);
      await screen.findByRole("textbox", { name: "Cupom" });

      await userEvent.click(option);

      expect(screen.getByRole("textbox", { name: "Cupom" })).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.queryByRole("textbox", { name: "Cupom" })).not.toBeInTheDocument(),
      );
    } finally {
      motion.remove();
    }
  });

  it("campo que passa a aparecer entra na validação", async () => {
    const onSubmit = vi.fn(async () => {});
    const { submit } = setup(onSubmit);

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await userEvent.click(screen.getByRole("checkbox", { name: "Aplicar cupom" }));
    await submit();

    const coupon = await screen.findByRole("textbox", { name: "Cupom" });
    await waitFor(() => expect(coupon).toHaveAttribute("aria-invalid", "true"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("FormSubmitError com fieldErrors mostra a mensagem no campo", async () => {
    const { submit } = setup(async () => {
      throw new FormSubmitError({ fieldErrors: { name: "Já existe um cliente com este nome." } });
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await submit();

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription(
        "Já existe um cliente com este nome.",
      ),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("fieldErrors de campo que não existe no formulário vai para o erro geral", async () => {
    const { submit } = setup(async () => {
      throw new FormSubmitError({
        fieldErrors: { "address.zipCode": "CEP fora da área de entrega." },
      });
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("CEP fora da área de entrega.");
  });

  it("fieldErrors de campo escondido também vai para o erro geral", async () => {
    const { submit } = setup(async () => {
      throw new FormSubmitError({ fieldErrors: { couponCode: "Cupom expirado." } });
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Cupom expirado.");
  });

  it("erro que não é FormSubmitError vira o erro geral genérico", async () => {
    // A falha vai ao console em dev; aqui só importa o aviso na tela.
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { submit } = setup(async () => {
      throw new TypeError("Failed to fetch");
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Tente de novo");
  });

  it("FormSubmitError sem mensagem usa a do locale", async () => {
    render(
      <KitProvider locale="en-US" currency="USD" messages={enUSMessages}>
        <FormBuilder
          schema={schema}
          sections={sections}
          defaultValues={{ name: "", useCoupon: false }}
          onSubmit={async () => {
            throw new FormSubmitError({});
          }}
          submitLabel="Cadastrar cliente"
        />
      </KitProvider>,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(enUSMessages.formSubmitError);
  });

  it("campo aninhado escondido não bloqueia o envio e o default do schema continua", async () => {
    const nested = z.object({
      name: z.string().min(1),
      billing: z.object({
        method: z.string().default("boleto"),
        usesPortal: z.boolean().optional(),
        portalToken: z.string().min(20),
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
              { type: "checkbox", name: "billing.usesPortal", label: "Acessar pelo portal" },
              {
                type: "secret",
                name: "billing.portalToken",
                label: "Token do portal",
                show: (values) => values.billing?.usesPortal === true,
              },
            ],
          },
        ]}
        defaultValues={{ name: "", billing: { usesPortal: false } }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Mercado Bom Preço",
        billing: { method: "boleto", usesPortal: false },
      }),
    );
  });

  it("show com schema refinado monta, e o campo escondido não bloqueia o envio", async () => {
    const refined = z
      .object({
        name: z.string().min(1),
        usesPortal: z.boolean().optional(),
        portalToken: z.string().min(20).optional(),
      })
      .refine((values) => values.name !== values.portalToken);
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={refined}
        sections={[
          {
            fields: [
              { type: "text", name: "name", label: "Nome" },
              {
                type: "text",
                name: "portalToken",
                label: "Token",
                show: (values) => values.usesPortal === true,
              },
            ],
          },
        ]}
        defaultValues={{ portalToken: "curto" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: "Mercado Bom Preço" }));
  });

  it("envio que resolve anuncia o sucesso no botão, que volta ao normal depois de 1600ms", async () => {
    // Só o relógio do `setTimeout`: o agendador do React segue real.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      setup(async () => {});
      fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), {
        target: { value: "Mercado Bom Preço" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));
      // Deixa a validação e o `onSubmit` assíncronos terminarem sem andar o relógio.
      await act(() => vi.advanceTimersByTimeAsync(0));

      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
      expect(announced()).toBe("Salvo");

      await act(() => vi.advanceTimersByTimeAsync(1599));
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
      await act(() => vi.advanceTimersByTimeAsync(1));
      expect(screen.getByRole("button", { name: "Cadastrar cliente" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("novo envio durante o sucesso reinicia os 1600ms", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      setup(async () => {});
      fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), {
        target: { value: "Mercado Bom Preço" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));
      await act(() => vi.advanceTimersByTimeAsync(0));
      expect(announced()).toBe("Salvo");

      await act(() => vi.advanceTimersByTimeAsync(1000));
      fireEvent.click(screen.getByRole("button", { name: "Salvo" }));
      await act(() => vi.advanceTimersByTimeAsync(0));

      await act(() => vi.advanceTimersByTimeAsync(1599));
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
      await act(() => vi.advanceTimersByTimeAsync(1));
      expect(screen.getByRole("button", { name: "Cadastrar cliente" })).toBeInTheDocument();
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
        target: { value: "Mercado Bom Preço" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));
      await act(() => vi.advanceTimersByTimeAsync(0));
      expect(announced()).toBe("Salvo");

      await act(() => vi.advanceTimersByTimeAsync(500));
      fireEvent.click(screen.getByRole("button", { name: "Salvo" }));
      await act(() => vi.advanceTimersByTimeAsync(0));

      expect(screen.getByRole("alert")).toHaveTextContent("Tente de novo");
      expect(screen.getByRole("button", { name: "Cadastrar cliente" })).toBeInTheDocument();
      // Só o anúncio do primeiro envio: o reenvio que falhou não anunciou nada.
      expect(document.querySelectorAll('[data-kit-announcer="polite"] > div')).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("envio que rejeita não mostra sucesso", async () => {
    const { submit } = setup(async () => {
      throw new TypeError("Failed to fetch");
    });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Mercado Bom Preço");
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Tente de novo");
    expect(screen.getByRole("button", { name: "Cadastrar cliente" })).toBeInTheDocument();
    expect(announced()).toBe("");
  });

  it("submit repetido durante o envio não envia de novo", async () => {
    let finish!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((done) => (finish = done)));
    setup(onSubmit);
    const name = screen.getByRole("textbox", { name: "Nome" });
    await userEvent.type(name, "Mercado Bom Preço");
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

describe("FormBuilder com regras do kit", () => {
  const documentSchema = z.object({ document: rules.cpf() });
  const documentSections: FormSection<z.infer<typeof documentSchema>>[] = [
    { fields: [{ type: "text", name: "document", label: "CPF", mask: "cpf" }] },
  ];
  const form = (
    <FormBuilder
      schema={documentSchema}
      sections={documentSections}
      defaultValues={{ document: "" }}
      onSubmit={async () => {}}
      submitLabel="Cadastrar cliente"
    />
  );

  it("campo vazio com regra do kit mostra só Preencha este campo", async () => {
    render(form);

    await userEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "CPF" })).toHaveAccessibleDescription(
        "Preencha este campo.",
      ),
    );
  });

  it("em inglês", async () => {
    render(
      <KitProvider locale="en-US" currency="USD" messages={enUSMessages}>
        {form}
      </KitProvider>,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "CPF" }), "52998224724");
    await userEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "CPF" })).toHaveAccessibleDescription(
        "Enter a valid CPF.",
      ),
    );
  });
});

describe("FormBuilder classNames", () => {
  const customerSchema = z.object({ name: z.string().min(1) });

  it("classNames.label da config chega no rótulo do campo e defaults.Field.classNames.error na mensagem de erro", async () => {
    render(
      <KitDefaults value={{ Field: { classNames: { error: "custom-error-defaults" } } }}>
        <FormBuilder
          schema={customerSchema}
          sections={[
            {
              fields: [
                {
                  type: "text",
                  name: "name",
                  label: "Nome",
                  classNames: { label: "custom-label-instance" },
                },
              ],
            },
          ]}
          onSubmit={async () => {}}
          submitLabel="Cadastrar cliente"
        />
      </KitDefaults>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Cadastrar cliente" }));

    expect(screen.getByText("Nome")).toHaveClass("custom-label-instance");
    const message = await screen.findByText("Preencha este campo.");
    expect(message.closest("[data-slot=field-error]")).toHaveClass("custom-error-defaults");
  });

  it("a parte própria do FileField (dropzone) segue a chave FileField", () => {
    const invoiceSchema = z.object({ receipt: z.array(z.instanceof(File)) });
    render(
      <KitDefaults value={{ FileField: { classNames: { dropzone: "custom-dropzone-defaults" } } }}>
        <FormBuilder
          schema={invoiceSchema}
          sections={[
            {
              fields: [
                {
                  type: "file",
                  name: "receipt",
                  label: "Comprovante da fatura",
                  classNames: { dropzone: "custom-dropzone-instance" },
                },
              ],
            },
          ]}
          onSubmit={async () => {}}
        />
      </KitDefaults>,
    );

    const dropzone = screen.getByRole("button", { name: /Comprovante da fatura/ });
    expect(dropzone).toHaveClass("custom-dropzone-defaults", "custom-dropzone-instance");
  });

  it("className vai no form, classNames.submit no botão e defaults.FormBuilder.classNames.section na seção", () => {
    render(
      <KitDefaults value={{ FormBuilder: { classNames: { section: "custom-section-defaults" } } }}>
        <FormBuilder
          schema={customerSchema}
          sections={[
            {
              title: "Cliente",
              fields: [
                { type: "text", name: "name", label: "Nome", className: "custom-cell-instance" },
              ],
            },
          ]}
          onSubmit={async () => {}}
          submitLabel="Cadastrar cliente"
          className="custom-form-instance"
          classNames={{ submit: "custom-submit-instance" }}
        />
      </KitDefaults>,
    );

    const name = screen.getByRole("textbox", { name: "Nome" });
    expect(name.closest("form")).toHaveClass("custom-form-instance");
    // A célula do campo na grade é um ancestral do controle.
    expect(name.closest(".custom-cell-instance")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Cadastrar cliente" })).toHaveClass(
      "custom-submit-instance",
    );
    expect(screen.getByRole("region", { name: "Cliente" })).toHaveClass("custom-section-defaults");
  });
});
