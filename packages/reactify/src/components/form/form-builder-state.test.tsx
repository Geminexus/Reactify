import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { CustomFieldProps } from "./field-types";
import type { FormSection } from "./form-sections";
import { KitProvider } from "../../lib/kit-provider";

const schema = z.object({
  name: z.string().min(1),
  nickname: z.string().optional(),
  status: z.string().optional(),
  urgent: z.boolean().optional(),
});
type Values = z.infer<typeof schema>;

const sections: FormSection<Values>[] = [
  {
    fields: [
      { type: "text", name: "name", label: "Nome" },
      { type: "text", name: "nickname", label: "Apelido" },
      {
        type: "select",
        name: "status",
        label: "Situação",
        options: [
          { value: "open", label: "Em aberto" },
          { value: "paid", label: "Paga" },
        ],
      },
      { type: "checkbox", name: "urgent", label: "Urgente" },
    ],
  },
];

function renderForm(props: Partial<React.ComponentProps<typeof FormBuilder<typeof schema>>> = {}) {
  const onSubmit = vi.fn(async () => {});
  const view = render(
    <FormBuilder
      schema={schema}
      sections={sections}
      defaultValues={{ name: "Mercado Bom Preço" }}
      onSubmit={onSubmit}
      submitLabel="Salvar"
      {...props}
    />,
  );
  return { onSubmit, ...view };
}

describe("FormBuilder: desabilitado, só leitura e obrigatório", () => {
  it("disabled no FormBuilder desabilita os controles e não envia", () => {
    const { onSubmit, container } = renderForm({ disabled: true });

    expect(screen.getByRole("textbox", { name: /Nome/ })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: /Situação/ })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Urgente/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();

    fireEvent.submit(container.querySelector("form")!);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disabled por função segue os valores e mantém o valor no envio", async () => {
    const taxSchema = z.object({
      kind: z.enum(["pf", "pj"]),
      taxId: z.string(),
    });
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={taxSchema}
        sections={[
          {
            fields: [
              {
                type: "radio",
                name: "kind",
                label: "Tipo",
                options: [
                  { value: "pf", label: "Pessoa física" },
                  { value: "pj", label: "Pessoa jurídica" },
                ],
              },
              {
                type: "text",
                name: "taxId",
                label: "CNPJ",
                disabled: (values) => values.kind === "pf",
              },
            ],
          },
        ]}
        defaultValues={{ kind: "pf", taxId: "11222333000181" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("textbox", { name: /CNPJ/ })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({ kind: "pf", taxId: "11222333000181" });

    await userEvent.click(screen.getByRole("radio", { name: "Pessoa jurídica" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: /CNPJ/ })).toBeEnabled());
  });

  it("readonly no FormBuilder deixa os campos só leitura e tira o enviar", () => {
    renderForm({ readonly: true });

    expect(screen.getByRole("textbox", { name: /Nome/ })).toHaveAttribute("readonly");
    expect(screen.getByRole("checkbox", { name: /Urgente/ })).toHaveAttribute(
      "aria-readonly",
      "true",
    );
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("obrigatório do schema leva aria-required; opcional não", () => {
    renderForm();

    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAttribute("aria-required", "true");
    expect(screen.getByRole("textbox", { name: "Apelido" })).not.toHaveAttribute("aria-required");
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveAttribute("required");
  });

  it("requiredMark optional entra no nome acessível do opcional", () => {
    render(
      <KitProvider defaults={{ Field: { requiredMark: "optional" } }}>
        <FormBuilder
          schema={schema}
          sections={sections}
          onSubmit={async () => {}}
          submitLabel="Salvar"
        />
      </KitProvider>,
    );

    expect(screen.getByRole("textbox", { name: "Apelido (opcional)" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome" })).toBeInTheDocument();
  });

  it("requiredMark required põe o asterisco fora do nome acessível", () => {
    render(
      <KitProvider defaults={{ Field: { requiredMark: "required" } }}>
        <FormBuilder
          schema={schema}
          sections={sections}
          onSubmit={async () => {}}
          submitLabel="Salvar"
        />
      </KitProvider>,
    );

    expect(screen.getByRole("textbox", { name: "Nome" })).toBeInTheDocument();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("component recebe disabled true com o formulário desabilitado", () => {
    const seen: Array<Pick<CustomFieldProps, "disabled" | "readonly">> = [];
    function Custom({ id, disabled, readonly }: CustomFieldProps) {
      seen.push({ disabled, readonly });
      return <input id={id} disabled={disabled} readOnly={readonly} />;
    }
    renderForm({
      disabled: true,
      sections: [{ fields: [{ type: "text", name: "name", label: "Nome", component: Custom }] }],
    });

    expect(screen.getByRole("textbox", { name: /Nome/ })).toBeDisabled();
    expect(seen.at(-1)).toEqual({ disabled: true, readonly: false });
  });
});

describe("FormBuilder: revisão do estado do campo", () => {
  it("saveBar não deixa Salvar e Descartar ativos com o formulário desabilitado ou só leitura", async () => {
    const onSubmit = vi.fn(async () => {});
    const view = render(
      <FormBuilder
        schema={schema}
        sections={sections}
        defaultValues={{ name: "Mercado" }}
        onSubmit={onSubmit}
        saveBar
      />,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), " Central");
    expect(await screen.findByRole("button", { name: "Salvar" })).toBeEnabled();

    for (const state of [{ disabled: true }, { readonly: true }]) {
      view.rerender(
        <FormBuilder schema={schema} sections={sections} onSubmit={onSubmit} saveBar {...state} />,
      );
      expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Descartar" })).not.toBeInTheDocument();
    }
  });

  it("boolean do schema não é obrigatório; literal(true) é", () => {
    const terms = z.object({
      urgent: z.boolean(),
      accepted: z.literal(true),
    });
    render(
      <FormBuilder
        schema={terms}
        sections={[
          {
            fields: [
              { type: "checkbox", name: "urgent", label: "Urgente" },
              { type: "checkbox", name: "accepted", label: "Aceito os termos" },
            ],
          },
        ]}
        onSubmit={async () => {}}
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Urgente" })).not.toHaveAttribute("aria-required");
    expect(screen.getByRole("checkbox", { name: "Aceito os termos" })).toHaveAttribute(
      "aria-required",
      "true",
    );
  });

  it("avisa uma vez quando o erro cai num campo desabilitado", async () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const taxSchema = z.object({ taxIdDisabledWarn: z.string().min(1) });
    render(
      <FormBuilder
        schema={taxSchema}
        sections={[
          {
            fields: [{ type: "text", name: "taxIdDisabledWarn", label: "CNPJ", disabled: true }],
          },
        ]}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );
    const save = screen.getByRole("button", { name: "Salvar" });
    await userEvent.click(save);
    await userEvent.click(save);

    const message =
      'O campo "taxIdDisabledWarn" está desabilitado e reprovou na validação; torne-o opcional no schema (`.optional()`/`superRefine`) quando ele fica desabilitado.';
    await waitFor(() => expect(warn).toHaveBeenCalledWith(message));
    expect(warn.mock.calls.filter(([text]) => text === message)).toHaveLength(1);
    warn.mockRestore();
  });

  it("o slider só leitura marca aria-readonly no thumb", () => {
    const rate = z.object({ rate: z.number().optional() });
    render(
      <FormBuilder
        schema={rate}
        readonly
        sections={[{ fields: [{ type: "slider", name: "rate", label: "Taxa" }] }]}
        onSubmit={async () => {}}
      />,
    );

    expect(screen.getByRole("slider", { hidden: true })).toHaveAttribute("aria-readonly", "true");
  });
});
