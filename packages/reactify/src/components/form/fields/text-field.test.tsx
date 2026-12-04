import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";

const schema = z.object({ query: z.string() });

describe("campo de texto com ícone na moldura", () => {
  it("o ícone fica dentro da moldura: o rótulo segue no input e clicar no ícone foca o input", async () => {
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            fields: [
              {
                type: "text",
                name: "query",
                label: "Buscar cliente",
                prependIcon: <svg data-testid="search-icon" />,
              },
            ],
          },
        ]}
        defaultValues={{ query: "" }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Buscar"
      />,
    );

    const input = screen.getByLabelText("Buscar cliente");
    expect(input).toBeInstanceOf(HTMLInputElement);

    await userEvent.click(screen.getByTestId("search-icon"));
    expect(input).toHaveFocus();

    await userEvent.keyboard("mercado");
    expect(input).toHaveValue("mercado");
  });
});

describe("campo de texto carregando", () => {
  it("marca o controle como ocupado e segue editável", async () => {
    render(
      <FormBuilder
        schema={schema}
        sections={[
          { fields: [{ type: "text", name: "query", label: "Buscar cliente", loading: true }] },
        ]}
        defaultValues={{ query: "" }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Buscar"
      />,
    );

    const input = screen.getByLabelText("Buscar cliente");
    expect(input).toHaveAttribute("aria-busy", "true");
    expect(input).toBeEnabled();
    expect(input).not.toHaveAttribute("readonly");

    await userEvent.type(input, "mercado");
    expect(input).toHaveValue("mercado");
  });
});

function renderText(field: Record<string, unknown>, query = "") {
  render(
    <FormBuilder
      schema={schema}
      sections={[{ fields: [{ type: "text", name: "query", label: "Buscar cliente", ...field }] }]}
      defaultValues={{ query }}
      onSubmit={vi.fn(async () => {})}
      submitLabel="Buscar"
    />,
  );
}

describe("props comuns do campo de texto", () => {
  it("clearable: Limpar zera o valor e devolve o foco ao input (rótulo em componente)", async () => {
    renderText(
      {
        clearable: true,
        label: (
          <span>
            Buscar <strong>cliente</strong>
          </span>
        ),
      },
      "mercado",
    );

    const input = screen.getByLabelText("Buscar cliente");
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));

    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Limpar" })).not.toBeInTheDocument();
  });

  it("counter com limite mostra quantos caracteres há de quantos cabem", async () => {
    renderText({ counter: 20 });

    await userEvent.type(screen.getByLabelText("Buscar cliente"), "abcde");

    expect(screen.getByText("5/20")).toBeInTheDocument();
  });

  it("readonly não aceita digitação, não fica desabilitado e esconde o Limpar", async () => {
    renderText({ readonly: true, clearable: true }, "mercado");

    const input = screen.getByLabelText("Buscar cliente");
    await userEvent.click(input);
    expect(input).toHaveFocus();
    await userEvent.keyboard("x");

    expect(input).toHaveValue("mercado");
    expect(input).toBeEnabled();
    expect(input).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByRole("button", { name: "Limpar" })).not.toBeInTheDocument();
  });
});

function renderMasked(field: Record<string, unknown>) {
  const onSubmit = vi.fn(async () => {});
  render(
    <FormBuilder
      schema={z.object({ document: z.string() })}
      sections={[{ fields: [{ type: "text", name: "document", label: "Documento", ...field }] }]}
      defaultValues={{ document: "" }}
      onSubmit={onSubmit}
      submitLabel="Salvar"
    />,
  );
  return onSubmit;
}

describe("campo de texto com máscara", () => {
  it("CPF: mostra a máscara e guarda só os dígitos", async () => {
    const onSubmit = renderMasked({ mask: "cpf" });

    const input = screen.getByLabelText("Documento");
    await userEvent.type(input, "12345678901");
    expect(input).toHaveValue("123.456.789-01");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "12345678901" });
  });

  it("CNPJ alfanumérico: maiusculiza e guarda sem pontuação", async () => {
    const onSubmit = renderMasked({ mask: "cnpj" });

    const input = screen.getByLabelText("Documento");
    await userEvent.type(input, "12abc34501de35");
    expect(input).toHaveValue("12.ABC.345/01DE-35");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "12ABC34501DE35" });
  });

  it("com preserveMask, guarda o valor mascarado", async () => {
    const onSubmit = renderMasked({ mask: "cpf", preserveMask: true });

    await userEvent.type(screen.getByLabelText("Documento"), "12345678901");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "123.456.789-01" });
  });

  it("telefone: fixo com 10 dígitos e celular com 11", async () => {
    renderMasked({ mask: "phone" });

    const input = screen.getByLabelText("Documento");
    await userEvent.type(input, "1133334444");
    expect(input).toHaveValue("(11) 3333-4444");

    await userEvent.clear(input);
    await userEvent.type(input, "11987654321");
    expect(input).toHaveValue("(11) 98765-4321");
  });

  it("padrão próprio: # aceita dígito, A aceita letra e o resto é fixo", async () => {
    const onSubmit = renderMasked({ mask: "AAA-####" });

    const input = screen.getByLabelText("Documento");
    await userEvent.type(input, "abc1234x5");
    expect(input).toHaveValue("abc-1234");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "abc1234" });
  });
});

describe("máscara: cursor, função e valor desconhecido", () => {
  it("corrigir um dígito no meio mantém o cursor no lugar", async () => {
    const onSubmit = renderMasked({ mask: "cpf" });

    const input = screen.getByLabelText<HTMLInputElement>("Documento");
    await userEvent.type(input, "12345678901");
    // Cursor logo depois do "4" de "123.456.789-01".
    input.setSelectionRange(5, 5);
    await userEvent.keyboard("{Backspace}");
    expect(input.selectionStart).toBe(3);
    await userEvent.keyboard("9");

    expect(input).toHaveValue("123.956.789-01");
    expect(input.selectionStart).toBe(5);

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "12395678901" });
  });

  it("máscara por função troca de padrão conforme o que foi digitado", async () => {
    const onSubmit = renderMasked({
      mask: (typed: string) => (typed.replace(/\D/g, "").length > 8 ? "#####-####" : "####-####"),
    });

    const input = screen.getByLabelText("Documento");
    await userEvent.type(input, "33334444");
    expect(input).toHaveValue("3333-4444");

    await userEvent.clear(input);
    await userEvent.type(input, "987654321");
    expect(input).toHaveValue("98765-4321");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "987654321" });
  });

  it("preset digitado errado falha dizendo qual", () => {
    // O React registra o erro de renderização no console; aqui ele é o esperado.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderMasked({ mask: "cfp" })).toThrow(/"cfp"/);
    consoleError.mockRestore();
  });
});
