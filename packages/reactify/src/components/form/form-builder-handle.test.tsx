import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useFormContext } from "react-hook-form";
import { z } from "zod";

import { FormBuilder, type FormBuilderHandle } from "./form-builder";
import type { CustomFieldProps } from "./field-types";
import type { FormSection } from "./form-sections";

const schema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  zipCode: z.string().optional(),
  city: z.string().optional(),
});
type Values = z.infer<typeof schema>;

/** CEP que, completo, preenche a cidade pelo formulário (`useFormContext`). */
function ZipCodeInput({ id, name, value, onChange, onBlur, describedBy }: CustomFieldProps) {
  const { setValue, getValues } = useFormContext<Values>();
  return (
    <input
      id={id}
      name={name}
      value={(value as string | undefined) ?? ""}
      aria-describedby={describedBy}
      onBlur={onBlur}
      onChange={(event) => {
        const next = event.target.value;
        onChange(next);
        if (next.length === 8 && !getValues("city")) {
          setValue("city", "Campinas", { shouldDirty: true });
        }
      }}
    />
  );
}

const sections: FormSection<Values>[] = [
  {
    title: "Produto",
    fields: [
      { type: "text", name: "name", label: "Nome" },
      { type: "text", name: "sku", label: "SKU" },
      { type: "text", name: "zipCode", label: "CEP do estoque", component: ZipCodeInput },
      { type: "text", name: "city", label: "Cidade" },
    ],
  },
];

function setup(
  props: Partial<{
    onSubmit: (values: Values) => void | Promise<void>;
    onDirtyChange: (dirty: boolean) => void;
    onSubmitError: (error: unknown) => string | void;
  }> = {},
) {
  const ref = createRef<FormBuilderHandle<Values>>();
  render(
    <FormBuilder
      schema={schema}
      sections={sections}
      defaultValues={{ name: "", sku: "" }}
      onSubmit={props.onSubmit ?? (async () => {})}
      onDirtyChange={props.onDirtyChange}
      onSubmitError={props.onSubmitError}
      formRef={ref}
      submitLabel="Cadastrar produto"
    />,
  );
  return {
    handle: () => ref.current!,
    submit: () => userEvent.click(screen.getByRole("button", { name: "Cadastrar produto" })),
  };
}

describe("FormBuilder formRef", () => {
  it("setValues preenche e conta como alteração", async () => {
    const onDirtyChange = vi.fn();
    const { handle } = setup({ onDirtyChange });

    act(() => handle().setValues({ name: "Teclado mecânico" }));
    act(() => handle().setValues({ sku: "TEC-001" }));

    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Teclado mecânico");
    expect(screen.getByRole("textbox", { name: "SKU" })).toHaveValue("TEC-001");
    expect(handle().isDirty()).toBe(true);
    expect(onDirtyChange).toHaveBeenCalledTimes(1);
    expect(onDirtyChange).toHaveBeenCalledWith(true);
  });

  it("envio que dá certo, sem saveBar, vira a base: isDirty e onDirtyChange voltam a false", async () => {
    const onDirtyChange = vi.fn();
    const onSubmit = vi.fn(async () => {});
    const { handle, submit } = setup({ onDirtyChange, onSubmit });

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Teclado mecânico");
    await userEvent.type(screen.getByRole("textbox", { name: "SKU" }), "TEC-001");
    expect(onDirtyChange).toHaveBeenLastCalledWith(true);

    await submit();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(false));
    expect(handle().isDirty()).toBe(false);
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Teclado mecânico");
  });

  it("setValues com dirty false não conta como alteração", () => {
    const onDirtyChange = vi.fn();
    const { handle } = setup({ onDirtyChange });

    act(() => handle().setValues({ name: "Teclado mecânico" }, { dirty: false }));

    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Teclado mecânico");
    expect(handle().isDirty()).toBe(false);
    expect(onDirtyChange).not.toHaveBeenCalled();
  });

  it("validate mostra os erros e devolve false", async () => {
    const { handle } = setup();

    let valid: boolean | undefined;
    await act(async () => {
      valid = await handle().validate();
    });

    expect(valid).toBe(false);
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription(
      "Preencha este campo.",
    );

    act(() => handle().resetValidation());
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("reset com valores faz deles a base", () => {
    const onDirtyChange = vi.fn();
    const { handle } = setup({ onDirtyChange });
    act(() => handle().setValues({ name: "Teclado mecânico" }));

    act(() => handle().reset({ name: "Mouse sem fio", sku: "MOU-002" }));

    expect(handle().isDirty()).toBe(false);
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Mouse sem fio");
    expect(handle().getValues()).toMatchObject({ name: "Mouse sem fio", sku: "MOU-002" });
    expect(onDirtyChange).toHaveBeenLastCalledWith(false);
  });

  it("reset e setValues sem alteração na mesma ação somam na base", () => {
    const { handle } = setup();

    act(() => {
      handle().reset({ name: "Mouse sem fio", sku: "MOU-002" });
      handle().setValues({ sku: "MOU-003" }, { dirty: false });
    });
    expect(handle().isDirty()).toBe(false);

    act(() => handle().setValues({ name: "Mouse com fio" }));
    act(() => handle().reset());

    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Mouse sem fio");
    expect(screen.getByRole("textbox", { name: "SKU" })).toHaveValue("MOU-003");
  });

  it("erro do validate some ao corrigir o campo, antes de qualquer envio", async () => {
    const { handle } = setup();
    await act(async () => {
      await handle().validate();
    });
    const name = screen.getByRole("textbox", { name: "Nome" });
    expect(name).toHaveAttribute("aria-invalid", "true");

    await userEvent.type(name, "Teclado mecânico");

    await waitFor(() => expect(name).not.toHaveAttribute("aria-invalid", "true"));
  });

  it("erro do setErrors sai quando o campo muda", async () => {
    const { handle } = setup();
    act(() => handle().setErrors({ name: "Nome já existe" }));
    const name = screen.getByRole("textbox", { name: "Nome" });
    expect(name).toHaveAttribute("aria-invalid", "true");

    await userEvent.type(name, "Teclado mecânico sem fio");

    await waitFor(() => expect(name).not.toHaveAttribute("aria-invalid", "true"));
  });

  it("onSubmitError que lança cai na mensagem do kit e vai ao console", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const broken = new Error("falha no tradutor de erro");
      const { submit } = setup({
        onSubmit: async () => {
          throw new TypeError("Failed to fetch");
        },
        onSubmitError: () => {
          throw broken;
        },
      });
      await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Teclado mecânico");
      await userEvent.type(screen.getByRole("textbox", { name: "SKU" }), "TEC-001");

      await submit();

      expect(await screen.findByRole("alert")).toHaveTextContent("Tente de novo");
      expect(error).toHaveBeenCalledWith(broken);
    } finally {
      error.mockRestore();
    }
  });

  it("setErrors mostra lista no campo", () => {
    const { handle } = setup();

    act(() => handle().setErrors({ name: ["Nome já existe", "Use até 60 caracteres"] }));

    const name = screen.getByRole("textbox", { name: "Nome" });
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Nome já existe")).toBeVisible();
    expect(screen.getByRole("button", { name: "Mais 1 erro" })).toHaveTextContent("+1");
  });

  it("setErrors em campo fora do schema avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { handle } = setup();

      act(() => handle().setErrors({ "supplier.code": "Fornecedor inativo" }));

      expect(error).toHaveBeenCalledWith(expect.stringContaining('"supplier.code"'));
    } finally {
      error.mockRestore();
    }
  });

  it("component lê e escreve campo vizinho pelo useFormContext", async () => {
    setup();

    await userEvent.type(screen.getByRole("textbox", { name: "CEP do estoque" }), "13010000");

    expect(screen.getByRole("textbox", { name: "Cidade" })).toHaveValue("Campinas");
  });

  it("TypeError no onSubmit aparece no console e a mensagem vem do onSubmitError", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const failure = new TypeError("Failed to fetch");
      const { submit } = setup({
        onSubmit: async () => {
          throw failure;
        },
        onSubmitError: () => "Sem conexão com o servidor. Confira a rede e tente de novo.",
      });
      await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Teclado mecânico");
      await userEvent.type(screen.getByRole("textbox", { name: "SKU" }), "TEC-001");

      await submit();

      expect(await screen.findByRole("alert")).toHaveTextContent("Sem conexão com o servidor.");
      expect(error).toHaveBeenCalledWith(failure);
    } finally {
      error.mockRestore();
    }
  });

  it("onSubmit síncrono funciona", async () => {
    const calls: Values[] = [];
    const { submit } = setup({ onSubmit: (values) => void calls.push(values) });
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Teclado mecânico");
    await userEvent.type(screen.getByRole("textbox", { name: "SKU" }), "TEC-001");

    await submit();

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toMatchObject({ name: "Teclado mecânico", sku: "TEC-001" });
  });
});
