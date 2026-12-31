import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import type { TreeViewItem } from "../../data/tree-view/tree-view";
import { TreeSelectField } from "./tree-select-field";

const departments: TreeViewItem[] = [
  {
    id: "vendas",
    label: "Vendas",
    children: [
      { id: "varejo", label: "Varejo" },
      { id: "atacado", label: "Atacado" },
    ],
  },
  {
    id: "operacoes",
    label: "Operações",
    children: [
      { id: "estoque", label: "Estoque" },
      { id: "entregas", label: "Entregas" },
    ],
  },
  { id: "financeiro", label: "Financeiro" },
];

const trigger = (name = "Departamento") => screen.getByRole("combobox", { name });
const item = (name: string) => screen.getByRole("treeitem", { name });

describe("campo de seleção em árvore", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("abre a árvore com o nome do campo, escolhe um nó e fecha com o valor no gatilho", async () => {
    const onChange = vi.fn();
    render(<TreeSelectField label="Departamento" items={departments} onChange={onChange} />);
    expect(trigger()).toHaveTextContent("Escolha uma opção");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger());
    expect(screen.getByRole("tree", { name: "Departamento" })).toBeInTheDocument();
    // O painel abre com o foco na árvore.
    await waitFor(() => expect(item("Vendas")).toHaveFocus());

    await userEvent.click(item("Financeiro"));
    expect(onChange).toHaveBeenLastCalledWith("financeiro");
    await waitFor(() => expect(screen.queryByRole("tree")).not.toBeInTheDocument());
    expect(trigger()).toHaveTextContent("Financeiro");
  });

  it("abre com os ancestrais do escolhido abertos e o foco nele", async () => {
    render(<TreeSelectField label="Departamento" items={departments} defaultValue="estoque" />);
    expect(trigger()).toHaveTextContent("Estoque");
    await userEvent.click(trigger());
    const chosen = item("Estoque");
    expect(chosen).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(chosen).toHaveFocus());
    // O outro ramo segue fechado.
    expect(screen.queryByRole("treeitem", { name: "Varejo" })).not.toBeInTheDocument();
  });

  it("pelo teclado: ↓ abre, as setas andam, Enter escolhe e o foco volta ao gatilho", async () => {
    const onChange = vi.fn();
    render(<TreeSelectField label="Departamento" items={departments} onChange={onChange} />);
    await userEvent.tab();
    expect(trigger()).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(item("Vendas")).toHaveFocus());
    // → abre o nó; ↓ desce ao primeiro filho.
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(item("Varejo")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("varejo");
    await waitFor(() => expect(trigger()).toHaveFocus());
    expect(trigger()).toHaveTextContent("Varejo");
  });

  it("Esc fecha sem trocar o valor e devolve o foco ao gatilho", async () => {
    const onChange = vi.fn();
    render(<TreeSelectField label="Departamento" items={departments} onChange={onChange} />);
    await userEvent.click(trigger());
    await waitFor(() => expect(item("Vendas")).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tree")).not.toBeInTheDocument());
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("multiple: marcar o pai leva os filhos, e o gatilho mostra só o pai", async () => {
    const onChange = vi.fn();
    render(
      <TreeSelectField label="Departamento" items={departments} multiple onChange={onChange} />,
    );
    await userEvent.click(trigger());
    expect(screen.getByRole("tree")).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(item("Vendas"));
    expect(onChange).toHaveBeenLastCalledWith(["vendas", "varejo", "atacado"]);
    // O painel segue aberto, e o pai inteiro vale por um rótulo.
    expect(item("Vendas")).toHaveAttribute("aria-checked", "true");
    expect(trigger()).toHaveTextContent(/^Vendas$/);
  });

  it("multiple: com só parte dos filhos, o pai fica em traço e o gatilho mostra os filhos", async () => {
    render(
      <TreeSelectField
        label="Departamento"
        items={departments}
        multiple
        defaultValue={["varejo", "financeiro"]}
      />,
    );
    expect(trigger()).toHaveTextContent("Varejo, Financeiro");
    await userEvent.click(trigger());
    expect(item("Vendas")).toHaveAttribute("aria-checked", "mixed");
  });

  it("leafOnly no multiple: o valor traz só as folhas, e o gatilho ainda junta no pai", async () => {
    const onChange = vi.fn();
    render(
      <TreeSelectField
        label="Departamento"
        items={departments}
        multiple
        leafOnly
        onChange={onChange}
      />,
    );
    await userEvent.click(trigger());
    await userEvent.click(item("Operações"));
    expect(onChange).toHaveBeenLastCalledWith(["estoque", "entregas"]);
    expect(trigger()).toHaveTextContent(/^Operações$/);
  });

  it("leafOnly sem multiple: a linha do pai só abre; a folha escolhe", async () => {
    const onChange = vi.fn();
    render(
      <TreeSelectField label="Departamento" items={departments} leafOnly onChange={onChange} />,
    );
    await userEvent.click(trigger());
    await userEvent.click(item("Vendas"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("tree")).toBeInTheDocument();
    await userEvent.click(item("Atacado"));
    expect(onChange).toHaveBeenLastCalledWith("atacado");
  });

  it("searchable: a busca filtra a árvore, abre os ancestrais e ↓ desce ao achado", async () => {
    render(<TreeSelectField label="Departamento" items={departments} searchable />);
    await userEvent.click(trigger());
    const search = screen.getByRole("searchbox", { name: "Buscar" });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, "entre", { delay: null });
    expect(item("Entregas")).toBeInTheDocument();
    expect(screen.queryByRole("treeitem", { name: "Financeiro" })).not.toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}");
    expect(item("Operações")).toHaveFocus();
    // ↑ no primeiro nó volta à busca.
    await userEvent.keyboard("{ArrowUp}");
    expect(search).toHaveFocus();
  });

  it("clearable esvazia: `undefined` no único, `[]` no multiple", async () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <TreeSelectField
        label="Departamento"
        items={departments}
        defaultValue="varejo"
        clearable
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(trigger()).toHaveTextContent("Escolha uma opção");
    unmount();

    render(
      <TreeSelectField
        label="Departamento"
        items={departments}
        multiple
        defaultValue={["varejo"]}
        clearable
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("readonly não abre o painel; o valor segue à vista", async () => {
    render(
      <TreeSelectField label="Departamento" items={departments} defaultValue="varejo" readonly />,
    );
    await userEvent.click(trigger());
    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
    expect(trigger()).toHaveTextContent("Varejo");
    expect(trigger()).toHaveAttribute("aria-readonly", "true");
  });

  it("id fora da árvore avisa em dev e não aparece", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <TreeSelectField
        name="departamento"
        label="Departamento"
        items={departments}
        defaultValue="juridico"
      />,
    );
    expect(error).toHaveBeenCalledWith(
      'TreeSelectField "departamento": o valor "juridico" não está nas opções.',
    );
    expect(trigger()).toHaveTextContent("Escolha uma opção");
  });

  it('no FormBuilder, `type: "tree-select"` envia o id e a lista de ids', async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ departamento: z.string(), acessos: z.array(z.string()).min(1) })}
        fields={[
          { type: "tree-select", name: "departamento", label: "Departamento", items: departments },
          {
            type: "tree-select",
            name: "acessos",
            label: "Acessos",
            items: departments,
            multiple: true,
          },
        ]}
        defaultValues={{ departamento: "estoque", acessos: [] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    expect(trigger()).toHaveTextContent("Estoque");
    await userEvent.click(trigger("Acessos"));
    const tree = screen.getByRole("tree", { name: "Acessos" });
    await userEvent.click(within(tree).getByRole("treeitem", { name: "Financeiro" }));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ departamento: "estoque", acessos: ["financeiro"] });
  });
});
