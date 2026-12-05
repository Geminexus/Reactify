import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { Button } from "../actions/button/button";
import { FormBuilder, type FormBuilderHandle } from "./form-builder";
import type { CustomFieldProps } from "./field-types";
import { useFormat } from "../../lib/use-format";

/** O total do pedido, formatado pela moeda do provider. */
function OrderTotal({ total }: { total: number }) {
  const { formatNumber } = useFormat();
  return <p>Total: {formatNumber("currency", total)}</p>;
}

describe("FormBuilder: grade e seções", () => {
  it("fields sem sections desenha os campos", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().min(1) })}
        fields={[{ type: "text", name: "cliente", label: "Cliente" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "Cliente" }), "Ana");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ cliente: "Ana" }));
  });

  it("content mostra o total e acompanha os valores", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ quantidade: z.number(), preco: z.number() })}
        fields={[
          { type: "number", name: "quantidade", label: "Quantidade", colSpan: 6 },
          { type: "number", name: "preco", label: "Preço", colSpan: 6 },
          {
            type: "content",
            id: "total",
            render: (values) => (
              <OrderTotal total={(values.quantidade ?? 0) * (values.preco ?? 0)} />
            ),
          },
        ]}
        defaultValues={{ quantidade: 1, preco: 29.9 }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByText(/Total: R\$\s29,90/)).toBeInTheDocument();
    const quantity = screen.getByRole("textbox", { name: "Quantidade" });
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "3");

    expect(await screen.findByText(/Total: R\$\s89,70/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    // O conteúdo não entra nos valores.
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ quantidade: 3, preco: 29.9 }));
  });

  it("actions fica ao lado do enviar e não envia", async () => {
    const onSubmit = vi.fn(async () => {});
    const onCancel = vi.fn();
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().optional() })}
        fields={[{ type: "text", name: "cliente", label: "Cliente" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
        actions={
          <Button variant="outlined" color="neutral" onClick={onCancel}>
            Cancelar
          </Button>
        }
      />,
    );

    const cancel = screen.getByRole("button", { name: "Cancelar" });
    const save = screen.getByRole("button", { name: "Salvar" });
    expect(cancel.parentElement).toBe(save.parentElement);
    expect(cancel.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(cancel);

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("actions em função recebe submitting e a ação desabilita durante o envio", async () => {
    let finish!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((done) => (finish = done)));
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().optional() })}
        fields={[{ type: "text", name: "cliente", label: "Cliente" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
        actions={({ submitting }) => <Button disabled={submitting}>Excluir pedido</Button>}
      />,
    );
    expect(screen.getByRole("button", { name: "Excluir pedido" })).toBeEnabled();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Excluir pedido" })).toBeDisabled(),
    );
    await act(async () => finish());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Excluir pedido" })).toBeEnabled(),
    );
  });

  it("seção com show falso some e não bloqueia o envio", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({
          retirar: z.boolean(),
          endereco: z.string().min(1).optional(),
          itens: z.array(z.object({ produto: z.string().min(1) })).optional(),
        })}
        sections={[
          {
            title: "Pedido",
            fields: [{ type: "switch", name: "retirar", label: "Retirar na loja" }],
          },
          {
            title: "Entrega",
            show: (values) => !values.retirar,
            fields: [
              { type: "text", name: "endereco", label: "Endereço" },
              {
                type: "repeat",
                name: "itens",
                min: 1,
                fields: [{ type: "text", name: "produto", label: "Produto" }],
              },
            ],
          },
        ]}
        defaultValues={{ retirar: false }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("heading", { name: "Entrega" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "Retirar na loja" }));

    expect(screen.queryByRole("heading", { name: "Entrega" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ retirar: true }));
  });

  it("seção sem nenhum campo visível não mostra o título", () => {
    render(
      <FormBuilder
        schema={z.object({ tipo: z.string().optional(), cnpj: z.string().optional() })}
        sections={[
          { title: "Cliente", fields: [{ type: "text", name: "tipo", label: "Tipo" }] },
          {
            title: "Empresa",
            description: "Dados da pessoa jurídica.",
            fields: [
              {
                type: "text",
                name: "cnpj",
                label: "CNPJ",
                show: (values) => values.tipo === "pj",
              },
            ],
          },
        ]}
        onSubmit={async () => {}}
      />,
    );

    expect(screen.getByRole("heading", { name: "Cliente" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Empresa" })).not.toBeInTheDocument();
    expect(screen.queryByText("Dados da pessoa jurídica.")).not.toBeInTheDocument();
  });

  it("defaultOpen false começa fechada e o erro a abre", async () => {
    const ref = createRef<FormBuilderHandle<{ cliente?: string; observacao?: string }>>();
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().optional(), observacao: z.string().optional() })}
        sections={[
          { fields: [{ type: "text", name: "cliente", label: "Cliente" }] },
          {
            title: "Observações",
            collapsible: true,
            defaultOpen: false,
            fields: [{ type: "textarea", name: "observacao", label: "Observação" }],
          },
        ]}
        onSubmit={async () => {}}
        formRef={ref}
      />,
    );

    const toggle = screen.getByRole("button", { name: "Observações" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    act(() => ref.current!.setErrors({ observacao: "Revise a observação." }));

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("textbox", { name: "Observação" })).toHaveAccessibleDescription(
      /Revise a observação\./,
    );
  });

  it("seção recolhida que monta depois do erro nasce aberta", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const ref = createRef<FormBuilderHandle<{ tipo?: string; observacao?: string }>>();
    render(
      <FormBuilder
        schema={z.object({ tipo: z.string().optional(), observacao: z.string().optional() })}
        sections={[
          { fields: [{ type: "text", name: "tipo", label: "Tipo" }] },
          {
            title: "Observações",
            defaultOpen: false,
            show: (values) => values.tipo === "pj",
            fields: [{ type: "text", name: "observacao", label: "Observação" }],
          },
        ]}
        onSubmit={async () => {}}
        formRef={ref}
      />,
    );
    // O erro chega com a seção escondida e fica guardado até ela voltar.
    act(() => ref.current!.setErrors({ observacao: "Revise a observação." }));

    await userEvent.type(screen.getByRole("textbox", { name: "Tipo" }), "pj");

    expect(await screen.findByRole("button", { name: "Observações" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    error.mockRestore();
  });

  it("setErrors em campo escondido por show avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const ref = createRef<FormBuilderHandle<{ tipo?: string; cnpj?: string }>>();
    render(
      <FormBuilder
        schema={z.object({ tipo: z.string().optional(), cnpj: z.string().optional() })}
        fields={[
          { type: "text", name: "tipo", label: "Tipo" },
          { type: "text", name: "cnpj", label: "CNPJ", show: (values) => values.tipo === "pj" },
        ]}
        onSubmit={async () => {}}
        formRef={ref}
      />,
    );

    act(() => ref.current!.setErrors({ cnpj: "CNPJ inválido." }));

    expect(error).toHaveBeenCalledWith(expect.stringContaining('FormBuilder "cnpj":'));
    error.mockRestore();
  });

  it("headingLevel 2 põe as seções em h2 e as de dentro em h3", () => {
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().optional(), cep: z.string().optional() })}
        sections={[
          {
            title: "Pedido",
            fields: [{ type: "text", name: "cliente", label: "Cliente" }],
            sections: [{ title: "Entrega", fields: [{ type: "text", name: "cep", label: "CEP" }] }],
          },
        ]}
        headingLevel={2}
        onSubmit={async () => {}}
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Pedido" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Entrega" })).toBeInTheDocument();
  });

  it("colSpan responsivo vira as classes de cada breakpoint", () => {
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().optional(), cep: z.string().optional() })}
        fields={[
          {
            type: "text",
            name: "cliente",
            label: "Cliente",
            colSpan: { base: 12, sm: 6, lg: 4 },
          },
          { type: "text", name: "cep", label: "CEP", colSpan: 6 },
        ]}
        onSubmit={async () => {}}
      />,
    );

    const cell = (name: string) =>
      screen.getByRole("textbox", { name }).closest('[class*="col-span-12"]');
    expect(cell("Cliente")).toHaveClass("col-span-12", "sm:col-span-6", "lg:col-span-4");
    expect(cell("Cliente")).not.toHaveClass("md:col-span-12");
    expect(cell("CEP")).toHaveClass("col-span-12", "md:col-span-6");
  });

  it("digitar num campo não redesenha a célula de outro", async () => {
    const renders = { cliente: 0, cidade: 0 };
    function counted(key: keyof typeof renders) {
      return function CountedInput({ id, value, onChange, describedBy }: CustomFieldProps) {
        renders[key] += 1;
        return (
          <input
            id={id}
            value={typeof value === "string" ? value : ""}
            aria-describedby={describedBy}
            onChange={(event) => onChange(event.target.value)}
          />
        );
      };
    }
    render(
      <FormBuilder
        schema={z.object({ cliente: z.string().optional(), cidade: z.string().optional() })}
        fields={[
          { type: "text", name: "cliente", label: "Cliente", component: counted("cliente") },
          { type: "text", name: "cidade", label: "Cidade", component: counted("cidade") },
        ]}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );
    const before = renders.cidade;

    await userEvent.type(screen.getByRole("textbox", { name: "Cliente" }), "Ana Souza");

    expect(screen.getByRole("textbox", { name: "Cliente" })).toHaveValue("Ana Souza");
    expect(renders.cliente).toBeGreaterThan(9);
    expect(renders.cidade).toBe(before);
  });
});
