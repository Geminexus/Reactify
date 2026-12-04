import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { CustomFieldProps } from "./field-types";

// Controle próprio de quem usa o kit: lê `value` e escreve por `onChange`.
function ColorPicker({ id, value, onChange, onBlur, describedBy }: CustomFieldProps) {
  return (
    <div>
      <input
        id={id}
        readOnly
        value={typeof value === "string" ? value : ""}
        onBlur={onBlur}
        aria-describedby={describedBy}
      />
      <button type="button" onClick={() => onChange("x")}>
        Escolher x
      </button>
    </div>
  );
}

// Controle que desenha o próprio rótulo e os próprios erros.
function SelfLabeled({ id, value, onChange, error }: CustomFieldProps) {
  return (
    <div>
      <label htmlFor={id}>Apelido próprio</label>
      <input
        id={id}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      />
      {error?.map((message) => (
        <span key={message}>Erro próprio: {message}</span>
      ))}
    </div>
  );
}

describe("FormBuilder: campo customizado", () => {
  it("o component recebe o valor e o onChange leva o novo valor ao envio", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ cor: z.string() })}
        sections={[
          { fields: [{ type: "text", name: "cor", label: "Cor", component: ColorPicker }] },
        ]}
        defaultValues={{ cor: "azul" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    expect(screen.getByRole("textbox", { name: "Cor" })).toHaveValue("azul");
    await userEvent.click(screen.getByRole("button", { name: "Escolher x" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ cor: "x" }));
  });

  it("sem customErrorHandling, a ajuda e o erro do FormBuilder descrevem o controle", async () => {
    render(
      <FormBuilder
        // O vazio de texto chega `undefined`: a mensagem vai no tipo e no `min`.
        schema={z.object({ cor: z.string("Escolha uma cor.").min(1, "Escolha uma cor.") })}
        sections={[
          {
            fields: [
              {
                type: "text",
                name: "cor",
                label: "Cor",
                hint: "A cor do cartão.",
                component: ColorPicker,
              },
            ],
          },
        ]}
        defaultValues={{ cor: "" }}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Cor" })).toHaveAccessibleDescription(
        "A cor do cartão. Escolha uma cor.",
      ),
    );
  });

  it("com customErrorHandling, o rótulo e os erros são os do component", async () => {
    render(
      <FormBuilder
        schema={z.object({ apelido: z.string("Diga um apelido.").min(1, "Diga um apelido.") })}
        sections={[
          {
            fields: [
              {
                type: "text",
                name: "apelido",
                label: "Apelido",
                component: SelfLabeled,
                customErrorHandling: true,
              },
            ],
          },
        ]}
        defaultValues={{ apelido: "" }}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Erro próprio: Diga um apelido.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Apelido próprio" })).toBeInTheDocument();
    expect(screen.queryByText("Apelido")).not.toBeInTheDocument();
  });
});

describe("FormBuilder: seção repetível", () => {
  const schema = z.object({
    itens: z.array(z.object({ campo: z.string().min(1) })).min(1),
  });

  function setup(min: number, defaultValues?: z.infer<typeof schema>) {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            title: "Itens",
            fields: [
              {
                type: "repeat",
                name: "itens",
                min,
                fields: [{ type: "text", name: "campo", label: "Campo" }],
              },
            ],
          },
        ]}
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    return onSubmit;
  }

  it("com min 1, o único item não tem remover e Adicionar cria itens.1.campo", async () => {
    const onSubmit = setup(1);

    expect(screen.getAllByRole("textbox", { name: "Campo" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /Remover/ })).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole("textbox", { name: "Campo" }), "a");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    const fields = screen.getAllByRole("textbox", { name: "Campo" });
    expect(fields).toHaveLength(2);
    // O foco vai para o primeiro campo do item novo.
    expect(fields[1]).toHaveFocus();
    await userEvent.type(fields[1], "b");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ itens: [{ campo: "a" }, { campo: "b" }] }),
    );
  });

  it("remover um item tira o valor dele e leva o foco ao item anterior", async () => {
    const onSubmit = setup(0, { itens: [{ campo: "a" }, { campo: "b" }] });

    await userEvent.click(screen.getByRole("button", { name: "Remover item 2" }));

    const fields = screen.getAllByRole("textbox", { name: "Campo" });
    expect(fields).toHaveLength(1);
    expect(fields[0]).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ itens: [{ campo: "a" }] }));
  });
});

describe("FormBuilder: arquivo na seção repetível", () => {
  it("remover o item de cima com o de baixo enviando segue bloqueando o envio", async () => {
    const onSubmit = vi.fn(async () => {});
    // O envio nunca termina: o arquivo fica "enviando".
    const upload = vi.fn(() => new Promise<void>(() => {}));
    render(
      <FormBuilder
        schema={z.object({
          itens: z.array(z.object({ arquivo: z.array(z.instanceof(File)) })),
        })}
        sections={[
          {
            fields: [
              {
                type: "repeat",
                name: "itens",
                fields: [{ type: "file", name: "arquivo", label: "Anexo", upload }],
              },
            ],
          },
        ]}
        defaultValues={{ itens: [{ arquivo: [] }, { arquivo: [] }] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const file = new File(["x"], "nota.pdf", { type: "application/pdf" });
    const zones = screen.getAllByRole("button", { name: /Anexo/ });
    fireEvent.drop(zones[1], { dataTransfer: { files: [file], types: ["Files"] } });
    expect(await screen.findByRole("progressbar")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Remover item 1" }));
    // O item que subiu para o índice 0 segue mostrando o envio dele.
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Espere o envio dos arquivos terminar.")).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("FormBuilder: erros empilhados", () => {
  it("campo com dois erros mostra o primeiro e +1; o selo abre o segundo", async () => {
    render(
      <FormBuilder
        schema={z.object({
          senha: z.string().min(5, "Use ao menos 5 caracteres.").regex(/\d/, "Inclua um número."),
        })}
        sections={[{ fields: [{ type: "text", name: "senha", label: "Senha" }] }]}
        defaultValues={{ senha: "ab" }}
        onSubmit={async () => {}}
        submitLabel="Salvar"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const field = screen.getByRole("textbox", { name: "Senha" });
    // O leitor de tela ouve os dois erros, não só o primeiro.
    await waitFor(() =>
      expect(field).toHaveAccessibleDescription("Use ao menos 5 caracteres. Inclua um número."),
    );
    expect(screen.getByText("Use ao menos 5 caracteres.")).toBeVisible();
    const badge = screen.getByRole("button", { name: "Mais 1 erro" });
    expect(badge).toHaveTextContent("+1");

    await userEvent.click(badge);

    const popover = await screen.findByRole("dialog");
    expect(within(popover).getByText("Inclua um número.")).toBeVisible();
  });
});

describe("FormBuilder: seções", () => {
  const schema = z.object({ nome: z.string().min(1), email: z.string().min(1) });

  function setup(onSubmit = vi.fn(async () => {})) {
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            title: "Perfil",
            fields: [{ type: "text", name: "nome", label: "Nome" }],
            sections: [
              {
                title: "Contato",
                collapsible: true,
                fields: [{ type: "text", name: "email", label: "E-mail" }],
              },
            ],
          },
        ]}
        defaultValues={{ nome: "", email: "" }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    return { onSubmit, toggle: screen.getByRole("button", { name: "Contato" }) };
  }

  it("recolher a seção esconde os campos e mantém o valor deles no envio", async () => {
    const { onSubmit, toggle } = setup();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Ana");
    await userEvent.type(screen.getByRole("textbox", { name: "E-mail" }), "ana@x.io");

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("textbox", { name: "E-mail" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ nome: "Ana", email: "ana@x.io" }));

    await userEvent.click(toggle);
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveValue("ana@x.io");
  });

  it("enviar com erro numa seção recolhida a abre e leva o foco ao campo", async () => {
    const { onSubmit, toggle } = setup();
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Ana");
    await userEvent.click(toggle);

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const email = await screen.findByRole("textbox", { name: "E-mail" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(email).toHaveFocus());
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
