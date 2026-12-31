import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import type { CascadeOption } from "../field-types";
import { FormBuilder } from "../form-builder";
import { CascadeField } from "./cascade-field";

const categories: CascadeOption[] = [
  {
    value: "bebidas",
    label: "Bebidas",
    children: [
      {
        value: "cafes",
        label: "Cafés",
        children: [
          { value: "graos", label: "Em grãos" },
          { value: "moido", label: "Torrado e moído" },
          { value: "capsulas", label: "Cápsulas", disabled: "Sem estoque" },
        ],
      },
      { value: "chas", label: "Chás e infusões" },
    ],
  },
  {
    value: "mercearia",
    label: "Mercearia",
    children: [
      { value: "graos", label: "Grãos" },
      { value: "massas", label: "Massas" },
    ],
  },
  { value: "limpeza", label: "Limpeza" },
];

const trigger = () => screen.getByRole("combobox", { name: "Categoria" });
const item = (name: string | RegExp) => screen.getByRole("treeitem", { name });

describe("campo cascade", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("o gatilho mostra o caminho inteiro e, vazio, o placeholder", () => {
    const { rerender } = render(
      <CascadeField
        label="Categoria"
        options={categories}
        defaultValue={["bebidas", "cafes", "moido"]}
      />,
    );
    expect(trigger()).toHaveTextContent("Bebidas / Cafés / Torrado e moído");
    rerender(<CascadeField key="vazio" label="Categoria" options={categories} separator=" › " />);
    expect(trigger()).toHaveTextContent("Escolha uma opção");
    expect(trigger()).toHaveAttribute("data-placeholder");
  });

  it("pelo teclado: as setas andam e entram nos níveis, Enter na folha grava o caminho e fecha", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CascadeField label="Categoria" options={categories} onChange={onChange} />);
    trigger().focus();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("tree", { name: "Categoria" })).toBeInTheDocument();
    await waitFor(() => expect(item("Bebidas")).toHaveFocus());
    // A opção em foco já mostra a coluna dos filhos; a seta entra nela.
    expect(item("Bebidas")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(item("Cafés")).toHaveFocus());
    await user.keyboard("{ArrowRight}{ArrowDown}");
    await waitFor(() => expect(item("Torrado e moído")).toHaveFocus());
    // A esquerda volta à opção de onde a coluna saiu.
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(item("Cafés")).toHaveFocus());
    await user.keyboard("{ArrowRight}{End}{ArrowUp}{Enter}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith(["bebidas", "cafes", "moido"]);
    await waitFor(() => expect(screen.queryByRole("tree")).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent("Bebidas / Cafés / Torrado e moído");
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("Enter em quem tem filhos entra no nível, sem gravar; a opção desabilitada não grava", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CascadeField label="Categoria" options={categories} onChange={onChange} />);
    await user.click(trigger());
    await waitFor(() => expect(item("Bebidas")).toHaveFocus());
    await user.keyboard("{Enter}{Enter}");
    await waitFor(() => expect(item("Em grãos")).toHaveFocus());
    await user.keyboard("{End}{Enter}");
    expect(item(/Cápsulas/)).toHaveAttribute("aria-disabled", "true");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("tree")).toBeInTheDocument();
  });

  it("digitar salta para a opção que começa com o texto, sem acento", async () => {
    const user = userEvent.setup();
    render(<CascadeField label="Categoria" options={categories} />);
    await user.click(trigger());
    await waitFor(() => expect(item("Bebidas")).toHaveFocus());
    await user.keyboard("li");
    await waitFor(() => expect(item("Limpeza")).toHaveFocus());
  });

  it("no clique, a folha grava e fecha; com `changeOnSelect`, o nível intermediário grava e o painel segue aberto", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CascadeField label="Categoria" options={categories} changeOnSelect onChange={onChange} />,
    );
    await user.click(trigger());
    await user.click(await screen.findByRole("treeitem", { name: "Mercearia" }));
    expect(onChange).toHaveBeenLastCalledWith(["mercearia"]);
    expect(trigger()).toHaveTextContent("Mercearia");
    // O mesmo `value` em outro ramo é outra opção: o caminho é que identifica.
    await user.click(await screen.findByRole("treeitem", { name: "Grãos" }));
    expect(onChange).toHaveBeenLastCalledWith(["mercearia", "graos"]);
    await waitFor(() => expect(screen.queryByRole("tree")).not.toBeInTheDocument());
  });

  it("abre no caminho escolhido, com a ponta marcada, e o Limpar esvazia", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CascadeField
        label="Categoria"
        options={categories}
        defaultValue={["bebidas", "cafes", "graos"]}
        clearable
        onChange={onChange}
      />,
    );
    await user.click(trigger());
    await waitFor(() => expect(item("Em grãos")).toHaveFocus());
    expect(item("Em grãos")).toHaveAttribute("aria-selected", "true");
    expect(item("Cafés")).toHaveAttribute("aria-selected", "true");
    expect(item("Torrado e moído")).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tree")).not.toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(trigger()).toHaveTextContent("Escolha uma opção");
  });

  it("somente leitura não abre o painel", async () => {
    const user = userEvent.setup();
    render(
      <CascadeField label="Categoria" options={categories} defaultValue={["limpeza"]} readonly />,
    );
    await user.click(trigger());
    trigger().focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
  });

  it("busca os filhos sob demanda ao entrar na opção; na falha, entrar de novo tenta outra vez", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup();
    const loadChildren = vi
      .fn<(option: CascadeOption) => Promise<CascadeOption[]>>()
      .mockRejectedValueOnce(new Error("rede"))
      .mockResolvedValueOnce([
        { value: "recife", label: "Recife" },
        { value: "olinda", label: "Olinda" },
      ]);
    render(
      <CascadeField
        label="Categoria"
        options={[{ value: "pe", label: "Pernambuco", hasChildren: true }]}
        loadChildren={loadChildren}
      />,
    );
    await user.click(trigger());
    await waitFor(() => expect(item("Pernambuco")).toHaveFocus());
    await user.keyboard("{ArrowRight}");
    // O erro aparece na própria opção (o anúncio ao leitor de tela repete o texto).
    await waitFor(() => expect(item(/Pernambuco/)).toHaveTextContent(/Tentar de novo/));
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(item("Recife")).toHaveFocus());
    expect(loadChildren).toHaveBeenCalledTimes(2);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(trigger()).toHaveTextContent("Pernambuco / Olinda");
  });

  it("no FormBuilder, o caminho vai ao envio como lista e o vazio obrigatório mostra o erro", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({
          categoria: z
            .array(z.string(), { error: "Escolha a categoria." })
            .min(1, "Escolha a categoria."),
        })}
        sections={[
          {
            fields: [
              { type: "cascade", name: "categoria", label: "Categoria", options: categories },
            ],
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("Escolha a categoria.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(trigger());
    await user.click(await screen.findByRole("treeitem", { name: "Limpeza" }));
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ categoria: ["limpeza"] }));
    expect(within(document.body).queryByText("Escolha a categoria.")).not.toBeInTheDocument();
  });
});
