import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import type { FieldOption } from "../field-types";
import { FormBuilder } from "../form-builder";
import { MentionsField } from "./mentions-field";

const team: FieldOption[] = [
  { value: "ana", label: "Ana Lima", description: "Financeiro" },
  { value: "andre", label: "André Souza", description: "Estoque" },
  { value: "bruno", label: "Bruno Costa", description: "Entregas" },
];
const orders = [
  { value: 1042, label: "Pedido 1042" },
  { value: 1043, label: "Pedido 1043" },
];

const field = () => screen.getByRole("textbox", { name: "Comentário" }) as HTMLTextAreaElement;
const type = (text: string) => userEvent.type(field(), text, { delay: null });
// O texto da lista sem sugestões (o mesmo texto vai também ao anunciador do kit).
const emptyText = () => document.querySelector("[data-slot=mentions-field-empty]");

describe("campo de menções: escolher", () => {
  it("o gatilho abre a lista, o texto filtra sem acento e o Enter escreve a menção", async () => {
    const onChange = vi.fn();
    render(<MentionsField label="Comentário" options={team} onChange={onChange} />);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await type("Oi @an");
    const list = await screen.findByRole("listbox", { name: "Sugestões de menção" });
    expect(list).toBeInTheDocument();
    // "an" casa com Ana e com André (sem acento); Bruno sai.
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Ana LimaFinanceiro",
      "André SouzaEstoque",
    ]);
    // O texto comanda a lista sem perder o foco.
    expect(field()).toHaveAttribute("aria-controls", list.id);
    expect(field()).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0]?.id);

    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(field()).toHaveValue("Oi @André Souza ");
    expect(onChange).toHaveBeenLastCalledWith("Oi @[André Souza](andre) ");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    // O cursor fica depois do espaço, pronto para seguir o texto.
    expect(field().selectionStart).toBe("Oi @André Souza ".length);
    expect(document.querySelector("[data-slot=mentions-field-mention]")).toHaveTextContent(
      "@André Souza",
    );
  });

  it("o clique numa sugestão a escolhe e o foco fica no texto", async () => {
    const onChange = vi.fn();
    render(<MentionsField label="Comentário" options={team} onChange={onChange} />);
    await type("@br");
    await userEvent.click(await screen.findByRole("option", { name: /Bruno Costa/ }));
    expect(onChange).toHaveBeenLastCalledWith("@[Bruno Costa](bruno) ");
    expect(field()).toHaveFocus();
  });

  it("dois gatilhos: cada um abre as próprias sugestões e o valor guarda o gatilho", async () => {
    const onChange = vi.fn();
    render(
      <MentionsField
        label="Comentário"
        options={team}
        triggers={{ "#": orders }}
        onChange={onChange}
      />,
    );
    await type("@bru{Enter}");
    await type("ver #1043");
    expect(await screen.findByRole("option", { name: "Pedido 1043" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Ana Lima/ })).not.toBeInTheDocument();
    await userEvent.keyboard("{Tab}");
    expect(onChange).toHaveBeenLastCalledWith("@[Bruno Costa](bruno) ver #[Pedido 1043](1043) ");
  });

  it("Esc fecha a lista e deixa o texto; ela não reabre no mesmo gatilho", async () => {
    render(<MentionsField label="Comentário" options={team} />);
    await type("@a");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await type("n");
    expect(field()).toHaveValue("@an");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    // Outro gatilho, mais adiante, abre de novo.
    await type(" e @b");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
  });

  it("sem sugestão, o espaço fecha a lista: não é mais um nome", async () => {
    render(<MentionsField label="Comentário" options={team} />);
    await type("@zz");
    await waitFor(() => expect(emptyText()).toHaveTextContent("Nada encontrado."));
    await type(" ");
    await waitFor(() => expect(emptyText()).not.toBeInTheDocument());
  });

  it("com a lista fechada, o Enter quebra a linha", async () => {
    const onChange = vi.fn();
    render(<MentionsField label="Comentário" options={team} onChange={onChange} />);
    await type("linha um{Enter}linha dois");
    expect(onChange).toHaveBeenLastCalledWith("linha um\nlinha dois");
  });
});

describe("campo de menções: editar", () => {
  it("Backspace no fim da menção apaga a menção inteira", async () => {
    const onChange = vi.fn();
    render(
      <MentionsField
        label="Comentário"
        options={team}
        defaultValue="Oi @[Ana Lima](ana)"
        onChange={onChange}
      />,
    );
    expect(field()).toHaveValue("Oi @Ana Lima");
    await userEvent.click(field());
    await userEvent.keyboard("{Backspace}");
    expect(field()).toHaveValue("Oi ");
    expect(onChange).toHaveBeenLastCalledWith("Oi ");
    expect(field().selectionStart).toBe(3);
  });

  it("digitar no meio da menção a desfaz: o texto fica, sem a marcação", async () => {
    const onChange = vi.fn();
    render(
      <MentionsField
        label="Comentário"
        options={team}
        defaultValue="@[Ana Lima](ana)"
        onChange={onChange}
      />,
    );
    field().focus();
    field().setSelectionRange(4, 4);
    await userEvent.keyboard("x");
    expect(onChange).toHaveBeenLastCalledWith("@Anax Lima");
    expect(document.querySelector("[data-slot=mentions-field-mention]")).not.toBeInTheDocument();
  });

  it("colar um texto que parece menção não cria menção", async () => {
    const onChange = vi.fn();
    render(<MentionsField label="Comentário" options={team} onChange={onChange} />);
    field().focus();
    await userEvent.paste("veja @[isto](ali)");
    expect(field()).toHaveValue("veja @[isto](ali)");
    // O valor guarda o texto com a barra: a leitura devolve o mesmo texto.
    expect(onChange).toHaveBeenLastCalledWith("veja @\\[isto](ali)");
    expect(document.querySelector("[data-slot=mentions-field-mention]")).not.toBeInTheDocument();
  });

  it("somente leitura não abre a lista", async () => {
    render(<MentionsField label="Comentário" options={team} defaultValue="@a" readonly />);
    await userEvent.click(field());
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("campo de menções: servidor e formulário", () => {
  it("busca no servidor o texto depois do gatilho e mostra a resposta mais recente", async () => {
    const load = vi.fn(async (query: string) =>
      team.filter((person) => String(person.label).toLowerCase().includes(query.toLowerCase())),
    );
    const onChange = vi.fn();
    render(<MentionsField label="Comentário" options={load} onChange={onChange} />);
    await type("@");
    // Logo depois do gatilho, busca com o texto vazio.
    await waitFor(() => expect(load).toHaveBeenCalledWith(""));
    expect(await screen.findAllByRole("option")).toHaveLength(3);
    await type("bru");
    await waitFor(() => expect(load).toHaveBeenLastCalledWith("bru"));
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("@[Bruno Costa](bruno) ");
  });

  it("a busca que falha diz o erro na lista", async () => {
    const load = vi.fn(async () => {
      throw new Error("fora do ar");
    });
    render(<MentionsField label="Comentário" options={load} />);
    await type("@");
    await waitFor(() =>
      expect(emptyText()).toHaveTextContent("Não foi possível buscar. Digite de novo para tentar."),
    );
  });

  it("no FormBuilder, o envio leva o texto com a marcação", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ comment: z.string().min(1) })}
        fields={[{ type: "mentions", name: "comment", label: "Comentário", options: team }]}
        onSubmit={onSubmit}
        submitLabel="Comentar"
      />,
    );
    await type("@ana{Enter}conferiu");
    await userEvent.click(screen.getByRole("button", { name: "Comentar" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ comment: "@[Ana Lima](ana) conferiu" }),
    );
  });

  it("com `submitOnEnter`, o Enter escolhe a sugestão com a lista aberta e envia com ela fechada", async () => {
    const submit = vi.fn();
    render(<MentionsField label="Comentário" options={team} submitOnEnter={submit} />);
    await type("@bru{Enter}");
    expect(submit).not.toHaveBeenCalled();
    await type("ok{Enter}");
    expect(submit).toHaveBeenCalledWith("@[Bruno Costa](bruno) ok");
  });
});
