import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TreeView, type TreeViewItem } from "./tree-view";

const categories: TreeViewItem[] = [
  {
    id: "bebidas",
    label: "Bebidas",
    children: [
      { id: "cafes", label: "Cafés" },
      { id: "chas", label: "Chás" },
    ],
  },
  { id: "limpeza", label: "Limpeza" },
  { id: "padaria", label: "Padaria" },
];

const item = (name: string) => screen.getByRole("treeitem", { name });

describe("TreeView: teclado do padrão de árvore", () => {
  it("uma parada de Tab; setas andam, abrem, descem, fecham e sobem", async () => {
    const user = userEvent.setup();
    render(<TreeView label="Categorias" items={categories} />);

    await user.tab();
    expect(item("Bebidas")).toHaveFocus();
    expect(item("Bebidas")).toHaveAttribute("aria-expanded", "false");
    // Os filhos do nó fechado não estão no documento.
    expect(screen.queryByRole("treeitem", { name: "Cafés" })).not.toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(item("Bebidas")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    expect(item("Cafés")).toHaveFocus();
    expect(item("Cafés")).toHaveAttribute("aria-level", "2");

    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("Limpeza")).toHaveFocus();
    await user.keyboard("{End}");
    expect(item("Padaria")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("Bebidas")).toHaveFocus();

    // ← no filho sobe ao pai; no pai aberto, fecha.
    await user.keyboard("{ArrowDown}{ArrowLeft}");
    expect(item("Bebidas")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(item("Bebidas")).toHaveAttribute("aria-expanded", "false");

    // Digitar acha pelo nome.
    await user.keyboard("p");
    expect(item("Padaria")).toHaveFocus();

    // O Tab sai da árvore: só um nó é parada.
    await user.tab();
    expect(document.body).toHaveFocus();
  });
});

describe("TreeView: caixa com pai em três estados", () => {
  it("marcar um filho deixa o pai em traço; marcar o pai marca e desmarca todos", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TreeView
        label="Categorias"
        selection="checkbox"
        defaultExpanded="all"
        items={categories}
        onValueChange={onValueChange}
      />,
    );

    await user.click(item("Cafés"));
    expect(item("Cafés")).toHaveAttribute("aria-checked", "true");
    expect(item("Bebidas")).toHaveAttribute("aria-checked", "mixed");
    expect(onValueChange).toHaveBeenLastCalledWith(["cafes"]);

    await user.click(item("Bebidas"));
    expect(item("Bebidas")).toHaveAttribute("aria-checked", "true");
    expect(item("Chás")).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenLastCalledWith(["bebidas", "cafes", "chas"]);

    await user.click(item("Bebidas"));
    expect(item("Cafés")).toHaveAttribute("aria-checked", "false");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });
});

describe("TreeView: filhos sob demanda", () => {
  it("abrir busca os filhos uma vez; a falha avisa na linha e abrir de novo tenta outra vez", async () => {
    const user = userEvent.setup();
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const loadChildren = vi
      .fn<(folder: TreeViewItem) => Promise<TreeViewItem[]>>()
      .mockRejectedValueOnce(new Error("Failed to fetch"))
      .mockResolvedValue([{ id: "notas", label: "Notas fiscais" }]);
    render(
      <TreeView
        label="Pastas"
        items={[{ id: "docs", label: "Documentos", hasChildren: true }]}
        loadChildren={loadChildren}
      />,
    );

    const folder = screen.getByRole("treeitem", { name: /Documentos/ });
    await user.click(folder);
    await waitFor(() => expect(folder).toHaveAttribute("data-load-error"));
    // A falha entra no nome da linha, junto do que fazer.
    expect(folder).toHaveAccessibleName(/Não foi possível carregar/);
    expect(screen.queryByText(/Failed to fetch/)).not.toBeInTheDocument();

    // O nó voltou a fechado: abrir de novo é a outra tentativa, que dá certo.
    await user.click(folder);
    expect(await screen.findByRole("treeitem", { name: "Notas fiscais" })).toBeInTheDocument();
    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(folder).not.toHaveAttribute("data-load-error");
    logged.mockRestore();
  });
});

describe("TreeView: busca", () => {
  it("ficam os nós que casam e os ancestrais deles, já abertos", () => {
    render(<TreeView label="Categorias" items={categories} query="cha" />);
    expect(item("Bebidas")).toHaveAttribute("aria-expanded", "true");
    expect(item("Chás")).toBeInTheDocument();
    expect(screen.queryByRole("treeitem", { name: "Cafés" })).not.toBeInTheDocument();
    expect(screen.queryByRole("treeitem", { name: "Limpeza" })).not.toBeInTheDocument();
  });
});
