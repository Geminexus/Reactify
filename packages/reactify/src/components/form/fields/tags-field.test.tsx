import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { TagsField } from "./tags-field";
import { FormBuilder } from "../form-builder";

// O motivo da recusa aparece no erro do campo (e também vai ao anunciador do kit).
const fieldError = () => document.querySelector("[data-slot=field-error]");

describe("campo de etiquetas: criar e tirar", () => {
  it("Enter e a vírgula criam a etiqueta; Backspace no vazio tira a última", async () => {
    const onChange = vi.fn();
    render(<TagsField label="Etiquetas" onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Etiquetas" });

    await userEvent.type(input, "Frágil{Enter}Urgente,", { delay: null });
    expect(onChange).toHaveBeenLastCalledWith(["Frágil", "Urgente"]);
    expect(input).toHaveValue("");

    await userEvent.keyboard("{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith(["Frágil"]);
  });

  it("sair do campo fecha a etiqueta em edição", async () => {
    const onChange = vi.fn();
    render(<TagsField label="Etiquetas" onChange={onChange} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Etiquetas" }), "Presente", {
      delay: null,
    });
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(["Presente"]);
  });

  it("repetida (sem caixa nem acento) não entra e fica no campo com o motivo", async () => {
    const onChange = vi.fn();
    render(<TagsField label="Etiquetas" defaultValue={["Frágil"]} onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Etiquetas" });
    await userEvent.type(input, "fragil{Enter}", { delay: null });

    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("fragil");
    expect(fieldError()).toHaveTextContent("“fragil” já está na lista.");
  });

  it("colar uma lista cria várias; a recusada pelo validate fica no campo", async () => {
    const onChange = vi.fn();
    render(
      <TagsField
        label="Convidar por e-mail"
        separators={[",", ";", " "]}
        validate={(tag) => /^\S+@\S+\.\S+$/.test(tag) || "Digite um e-mail válido."}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Convidar por e-mail" });
    input.focus();
    await userEvent.paste("ana@loja.com, bruno@loja.com\ncarla");

    expect(onChange).toHaveBeenLastCalledWith(["ana@loja.com", "bruno@loja.com"]);
    expect(input).toHaveValue("carla");
    expect(fieldError()).toHaveTextContent("Digite um e-mail válido.");
  });

  it("max barra a etiqueta a mais, com o motivo", async () => {
    const onChange = vi.fn();
    render(<TagsField label="Etiquetas" max={2} defaultValue={["A", "B"]} onChange={onChange} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Etiquetas" }), "C{Enter}", {
      delay: null,
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(fieldError()).toHaveTextContent("Use no máximo 2 etiquetas.");
  });
});

describe("campo de etiquetas: sugestões e formulário", () => {
  it("allowCustom={false} só aceita as sugestões, com a grafia delas", async () => {
    const onChange = vi.fn();
    render(
      <TagsField
        label="Etiquetas"
        suggestions={["Frágil", "Urgente"]}
        allowCustom={false}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Etiquetas" });
    await userEvent.type(input, "Brinde,", { delay: null });
    expect(onChange).not.toHaveBeenCalled();
    expect(fieldError()).toHaveTextContent("“Brinde” não está entre as opções.");

    await userEvent.clear(input);
    await userEvent.type(input, "urgente,", { delay: null });
    expect(onChange).toHaveBeenLastCalledWith(["Urgente"]);
  });

  it("escolher uma sugestão a acrescenta e a tira da lista", async () => {
    const onChange = vi.fn();
    render(<TagsField label="Etiquetas" suggestions={["Frágil", "Urgente"]} onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Etiquetas" });
    await userEvent.type(input, "fra", { delay: null });
    await userEvent.click(await screen.findByRole("option", { name: "Frágil" }));

    expect(onChange).toHaveBeenLastCalledWith(["Frágil"]);
    expect(screen.queryByRole("option", { name: "Frágil" })).not.toBeInTheDocument();
  });

  it("no formulário, sem etiqueta o valor é undefined e o schema valida a lista", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ tags: z.array(z.string()).optional() })}
        fields={[{ type: "tags", name: "tags", label: "Etiquetas" }]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenLastCalledWith({ tags: undefined });
  });
});
