import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { FormEntry } from "./form-sections";

const schema = z.object({
  kind: z.string(),
  taxId: z.string().optional(),
});
type Values = z.infer<typeof schema>;

const fields: FormEntry<Values>[] = [
  { type: "text", name: "kind", label: "Tipo" },
  {
    type: "text",
    name: "taxId",
    label: "CNPJ",
    required: (values) => values.kind === "empresa" && "Informe o CNPJ da empresa",
  },
];

function renderForm(kind: string) {
  const onSubmit = vi.fn(async () => {});
  render(
    <FormBuilder
      schema={schema}
      fields={fields}
      defaultValues={{ kind }}
      onSubmit={onSubmit}
      submitLabel="Salvar"
    />,
  );
  return { onSubmit, taxId: screen.getByRole("textbox", { name: /CNPJ/ }) };
}

describe("FormBuilder: required por condição na config do campo", () => {
  it("fora da condição, o campo não é obrigatório e o vazio passa", async () => {
    const user = userEvent.setup();
    const { onSubmit, taxId } = renderForm("pessoa");
    expect(taxId).not.toHaveAttribute("aria-required", "true");
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });

  it("na condição, marca o campo e reprova o vazio com a mensagem dada", async () => {
    const user = userEvent.setup();
    const { onSubmit, taxId } = renderForm("pessoa");
    const kind = screen.getByRole("textbox", { name: /Tipo/ });
    await user.clear(kind);
    await user.type(kind, "empresa");
    await waitFor(() => expect(taxId).toHaveAttribute("aria-required", "true"));

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Informe o CNPJ da empresa")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(taxId, "12.345.678/0001-90");
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});

describe("FormBuilder: required por condição que deixa de valer", () => {
  it("leva junto o erro do envio reprovado", async () => {
    const user = userEvent.setup();
    const { taxId } = renderForm("empresa");
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Informe o CNPJ da empresa")).toBeInTheDocument();

    const kind = screen.getByRole("textbox", { name: /Tipo/ });
    await user.clear(kind);
    await user.type(kind, "pessoa");
    await waitFor(() =>
      expect(screen.queryByText("Informe o CNPJ da empresa")).not.toBeInTheDocument(),
    );
    expect(taxId).not.toHaveAttribute("aria-invalid", "true");
  });
});
