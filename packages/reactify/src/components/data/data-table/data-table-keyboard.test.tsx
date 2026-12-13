import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable, type DataTableProps } from "./data-table";
import type { ColumnConfig } from "./columns";
import { KitProvider } from "../../../lib/kit-provider";
import { preloadTableParts } from "../../../test/preload-table-parts";

// Linhas pelo teclado (uma parada de Tab, setas) e o link do item (`itemHref`).

// Os menus e a seleção montam por `lazy`: pré-carregados, chegam sem `fallback`.
beforeAll(preloadTableParts);

interface TaskRow {
  id: string;
  title: string;
  owner: string;
}

const tasks: TaskRow[] = Array.from({ length: 12 }, (_, index) => ({
  id: `t${index + 1}`,
  title: `Tarefa ${index + 1}`,
  owner: index % 2 === 0 ? "Ana Souza" : "Bruno Lima",
}));

const columns: ColumnConfig<TaskRow>[] = [
  { id: "title", header: "Tarefa", priority: 1 },
  { id: "owner", header: "Responsável" },
];

function Tasks(props: Partial<DataTableProps<TaskRow>>) {
  const tableProps = { items: tasks, columns, ...props } as DataTableProps<TaskRow>;
  return <DataTable<TaskRow> {...tableProps} />;
}

function bodyRows(): HTMLElement[] {
  const [, body] = screen.getAllByRole("rowgroup");
  return within(body).getAllByRole("row");
}

function row(name: string): HTMLElement {
  const found = bodyRows().find((candidate) => within(candidate).queryByText(name));
  if (!found) throw new Error(`Linha "${name}" não encontrada.`);
  return found;
}

describe("DataTable: linhas pelo teclado", () => {
  it("as linhas são uma parada de Tab só e setas, Home e End movem o foco", async () => {
    const user = userEvent.setup();
    render(<Tasks onItemClick={vi.fn()} />);
    const rows = bodyRows();
    expect(rows.filter((candidate) => candidate.tabIndex === 0)).toEqual([rows[0]]);

    // Do último cabeçalho, o Tab cai na primeira linha.
    screen.getByRole("button", { name: "Responsável" }).focus();
    await user.tab();
    expect(rows[0]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(rows[1]).toHaveFocus();
    await user.keyboard("{End}");
    expect(rows[9]).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(rows[8]).toHaveFocus();
    await user.keyboard("{Home}");
    expect(rows[0]).toHaveFocus();

    // A parada é a última linha focada: sair pelo Tab passa das linhas, e o
    // Shift+Tab volta a ela.
    await user.keyboard("{ArrowDown}{ArrowDown}");
    await user.tab();
    expect(rows.some((candidate) => candidate === document.activeElement)).toBe(false);
    await user.tab({ shift: true });
    expect(rows[2]).toHaveFocus();
  });

  it("Espaço marca a linha focada e a caixa não é parada de Tab", async () => {
    const user = userEvent.setup();
    render(<Tasks selection={{ bulkActions: () => [] }} />);
    const box = screen.getByRole("checkbox", { name: "Selecionar Tarefa 2" });
    expect(box).toHaveAttribute("tabindex", "-1");

    row("Tarefa 1").focus();
    await user.keyboard("{ArrowDown} ");

    expect(row("Tarefa 2")).toHaveFocus();
    expect(row("Tarefa 2")).toHaveAttribute("aria-selected", "true");
    expect(box).toBeChecked();
  });

  it("depois de trocar de página ainda há uma linha focável", async () => {
    const user = userEvent.setup();
    render(<Tasks onItemClick={vi.fn()} />);
    row("Tarefa 1").focus();
    await user.keyboard("{End}");
    expect(row("Tarefa 10")).toHaveAttribute("tabindex", "0");

    await user.click(screen.getByRole("button", { name: "Próxima página" }));

    expect(bodyRows().filter((candidate) => candidate.tabIndex === 0)).toEqual([row("Tarefa 11")]);
  });
});

describe("DataTable: itemHref", () => {
  it("itemHref faz o nome virar link e o Enter na linha segue o link", async () => {
    const user = userEvent.setup();
    const followed = vi.fn();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              followed(href);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tasks itemHref={(task) => `/tarefas/${task.id}`} />
      </KitProvider>,
    );

    const link = screen.getByRole("link", { name: "Tarefa 3" });
    expect(link).toHaveAttribute("href", "/tarefas/t3");
    // A linha é a parada de Tab; o link dela fica fora.
    expect(link).toHaveAttribute("tabindex", "-1");
    row("Tarefa 3").focus();
    await user.keyboard("{Enter}");
    expect(followed).toHaveBeenCalledWith("/tarefas/t3");

    // O clique fora do link também o segue, uma vez só (o clique do link não volta à linha).
    followed.mockClear();
    await user.click(within(row("Tarefa 4")).getByText("Bruno Lima"));
    expect(followed).toHaveBeenCalledTimes(1);
    expect(followed).toHaveBeenCalledWith("/tarefas/t4");
  });

  it("itemHref com onItemClick avisa em dev e o link vence", async () => {
    const user = userEvent.setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onItemClick = vi.fn();
    const followed = vi.fn();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              followed(href);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tasks itemHref={(task) => `/tarefas/${task.id}`} onItemClick={onItemClick} />
      </KitProvider>,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("onItemClick"));
    row("Tarefa 1").focus();
    await user.keyboard("{Enter}");
    expect(followed).toHaveBeenCalledWith("/tarefas/t1");
    expect(onItemClick).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("com itemHref, a coluna do nome não sai pelo menu Colunas, e diz por quê", async () => {
    const user = userEvent.setup();
    render(<Tasks columnVisibility itemHref={(task) => `/tarefas/${task.id}`} />);

    await user.click(screen.getByRole("button", { name: "Colunas" }));
    const name = await screen.findByRole("menuitemcheckbox", { name: "Tarefa" });
    expect(name).toBeChecked();
    expect(name).toHaveAttribute("aria-disabled", "true");
    expect(name).toHaveAccessibleDescription("Abre o item: fica sempre à vista.");

    await user.click(name);
    expect(screen.getByRole("columnheader", { name: "Tarefa" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tarefa 2" })).toBeInTheDocument();
  });

  it("a linha sem destino não promete abrir: sem parada, nem a pista do Enter", () => {
    render(
      <Tasks
        columns={[
          {
            id: "title",
            header: "Tarefa",
            priority: 1,
            // A segunda tarefa não tem página própria.
            href: (task) => (task.id === "t2" ? undefined : `/tarefas/${task.id}`),
          },
          { id: "owner", header: "Responsável" },
        ]}
        itemHref={(task) => `/tarefas/${task.id}`}
      />,
    );

    expect(row("Tarefa 1")).toHaveAccessibleDescription(
      "Pressione Enter para abrir. Use as setas para mudar de linha.",
    );
    expect(row("Tarefa 2")).not.toHaveAttribute("tabindex");
    expect(row("Tarefa 2")).not.toHaveAccessibleDescription();
  });

  it("com seleção, a linha sem destino marca e a pista dela não fala do Enter", async () => {
    const user = userEvent.setup();
    render(
      <Tasks
        selection={{ bulkActions: () => [] }}
        itemHref={(task) => (task.id === "t2" ? undefined : `/tarefas/${task.id}`)}
      />,
    );

    expect(row("Tarefa 2")).toHaveAccessibleDescription(
      "Espaço seleciona. Use as setas para mudar de linha.",
    );
    expect(row("Tarefa 1")).toHaveAccessibleDescription(
      "Pressione Enter para abrir. Espaço seleciona. Use as setas para mudar de linha.",
    );
    // Sem destino, o clique na linha marca (não há o que abrir).
    await user.click(within(row("Tarefa 2")).getByText("Bruno Lima"));
    expect(row("Tarefa 2")).toHaveAttribute("aria-selected", "true");
  });
});

describe("DataTable: menu de ações da linha", () => {
  const actionColumns: ColumnConfig<TaskRow>[] = [
    ...columns,
    {
      id: "actions",
      header: "Ações",
      type: "actions",
      actions: () => [{ id: "edit", label: "Editar", onSelect: vi.fn() }],
    },
  ];
  const manyTasks: TaskRow[] = Array.from({ length: 50 }, (_, index) => ({
    id: `m${index + 1}`,
    title: `Pedido ${index + 1}`,
    owner: "Ana Souza",
  }));

  function tabStops(): HTMLElement[] {
    const body = document.querySelector("tbody");
    return Array.from(body?.querySelectorAll<HTMLElement>("*") ?? []).filter(
      (element) => element.tabIndex >= 0,
    );
  }

  it("50 linhas com ações dão uma parada de Tab no corpo", () => {
    render(<Tasks items={manyTasks} columns={actionColumns} pageSizeOptions={[50]} />);
    expect(bodyRows()).toHaveLength(50);
    expect(tabStops()).toEqual([bodyRows()[0]]);
  });

  it("→ na linha leva ao menu e ← volta", async () => {
    const user = userEvent.setup();
    render(<Tasks columns={actionColumns} />);
    const first = bodyRows()[0];
    first.focus();
    await user.keyboard("{ArrowRight}");
    const trigger = within(first).getByRole("button", { name: /ações/i });
    expect(trigger).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(first).toHaveFocus();
  });

  it("Esc no gatilho com o menu fechado volta à linha; aberto, só fecha o menu", async () => {
    const user = userEvent.setup();
    render(<Tasks columns={actionColumns} />);
    const first = bodyRows()[0];
    first.focus();
    await user.keyboard("{ArrowRight}");
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("menuitem", { name: "Editar" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menuitem", { name: "Editar" })).not.toBeInTheDocument();
    expect(first).not.toHaveFocus();
    await user.keyboard("{Escape}");
    expect(first).toHaveFocus();
  });

  it("tabela vazia sem parada no corpo", () => {
    render(<Tasks items={[]} columns={actionColumns} />);
    expect(tabStops()).toEqual([]);
  });
});

describe("DataTable: pista e foco da linha com ações", () => {
  const actionsColumn: ColumnConfig<TaskRow> = {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: (item) =>
      item.id === "t2"
        ? [{ id: "edit", label: "Editar", show: false, onSelect: vi.fn() }]
        : [{ id: "edit", label: "Editar", onSelect: vi.fn() }],
  };

  function description(element: HTMLElement): string {
    const ids = (element.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
    return ids.map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
  }

  it("a linha com ações descreve a seta para a direita", () => {
    render(<Tasks columns={[...columns, actionsColumn]} />);
    expect(description(row("Tarefa 1"))).toContain("Seta para a direita");
  });

  it("todo aria-describedby aponta para um id que existe (item com e sem destino)", () => {
    render(
      <Tasks
        columns={[...columns, actionsColumn]}
        itemHref={(item) => (item.id === "t1" ? undefined : `/tarefas/${item.id}`)}
      />,
    );
    for (const candidate of bodyRows()) {
      const id = candidate.getAttribute("aria-describedby");
      if (id) expect(document.getElementById(id)).not.toBeNull();
    }
    expect(description(row("Tarefa 3"))).toContain("Seta para a direita");
  });

  it("linha sem ação visível não é focável por causa da coluna de ações", () => {
    render(<Tasks columns={[...columns, actionsColumn]} />);
    expect(row("Tarefa 2")).not.toHaveAttribute("tabindex");
    expect(row("Tarefa 1")).toHaveAttribute("tabindex", "0");
  });

  it("Esc no gatilho fechado devolve o foco à linha sem impedir o Esc de fora", async () => {
    const user = userEvent.setup();
    const outer = vi.fn();
    render(
      // O ouvinte no document faz o papel da sobreposição em volta (o Dialog fecha por ele).
      <div onKeyDown={(event) => outer(event.defaultPrevented)}>
        <Tasks columns={[...columns, actionsColumn]} />
      </div>,
    );
    row("Tarefa 1").focus();
    await user.keyboard("{ArrowRight}");
    await user.keyboard("{Escape}");
    expect(row("Tarefa 1")).toHaveFocus();
    expect(outer).toHaveBeenLastCalledWith(false);
  });
});
