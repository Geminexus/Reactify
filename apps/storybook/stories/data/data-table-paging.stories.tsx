import { useState } from "react";
import { expect } from "storybook/test";

import { DataTable } from "@geminexus/reactify/components/data/data-table/data-table";
import type { ColumnConfig } from "@geminexus/reactify/components/data/data-table/columns";
import preview from "../../.storybook/preview";

interface Task {
  id: string;
  title: string;
  owner: string;
  due: string;
}

const owners = ["Ana Ribeiro", "Bruno Takeda", "Carla Souza"];

const tasks = (from: number, to: number): Task[] =>
  Array.from({ length: to - from }, (_, index) => ({
    id: `tar_${from + index}`,
    title: `Tarefa ${from + index}: conferir o estoque do depósito`,
    owner: owners[(from + index) % owners.length],
    due: `${((from + index) % 28) + 1}/12`,
  }));

const columns: ColumnConfig<Task>[] = [
  { id: "title", header: "Tarefa", type: "text", priority: 1 },
  { id: "owner", header: "Responsável", type: "text", hideBelow: "md" },
  { id: "due", header: "Prazo", type: "text", width: "6rem" },
];

const meta = preview.meta({
  title: "Dados/DataTable/Paginação e rolagem",
  component: DataTable,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A DataTable sem paginação, com rolagem infinita (o motor da List) e com colunas que somem abaixo de uma largura.",
      },
    },
  },
});

export const SemPaginacao = meta.story({
  name: "Sem paginação",
  render: () => (
    <div className="p-2">
      <DataTable aria-label="Tarefas" items={tasks(1, 26)} columns={columns} pagination={false} />
    </div>
  ),
  parameters: {
    docs: { description: { story: "pagination={false}: todas as linhas, sem rodapé." } },
  },
  play: async ({ canvas }) => {
    const table = canvas.getByRole("table");
    await expect(table.querySelectorAll("tbody tr")).toHaveLength(25);
    await expect(canvas.queryByRole("navigation")).not.toBeInTheDocument();
  },
});

/** As tarefas que crescem em lotes de 20 pela rolagem infinita. */
function GrowingTasks() {
  const [count, setCount] = useState(20);
  const [loading, setLoading] = useState(false);
  return (
    <div className="p-2">
      <DataTable
        aria-label="Tarefas"
        items={tasks(1, count + 1)}
        columns={columns}
        cardBelow={false}
        hasMore={count < 60}
        loadingMore={loading}
        loadAhead={1}
        onEndReached={() => {
          setLoading(true);
          setTimeout(() => {
            setCount((current) => current + 20);
            setLoading(false);
          }, 200);
        }}
      />
    </div>
  );
}

export const RolagemInfinita = meta.story({
  name: "Rolagem infinita",
  render: () => <GrowingTasks />,
  parameters: {
    docs: {
      description: {
        story: "Com onEndReached a tabela cresce por lotes ao rolar, sem rodapé de páginas.",
      },
    },
  },
  play: async ({ canvas, canvasElement }) => {
    // A sentinela da carga fica logo depois da tabela.
    await expect(
      canvasElement.querySelector("table + *, .relative + [aria-hidden]"),
    ).not.toBeNull();
    canvasElement.ownerDocument.scrollingElement?.scrollTo(0, 99999);
    await canvas.findByText(/^Tarefa 21:/, {}, { timeout: 3000 });
    await expect(canvas.queryByRole("navigation")).not.toBeInTheDocument();
  },
});

export const ColunaPorLargura = meta.story({
  name: "Coluna por largura, sem cartão",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    <div className="p-2">
      <DataTable
        aria-label="Tarefas"
        items={tasks(1, 6)}
        columns={columns}
        cardBelow={false}
        pagination={false}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "No celular (tabela abaixo de 768px), a coluna com hideBelow: md some, e as outras ocupam a largura toda.",
      },
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const owner = [...canvasElement.querySelectorAll("th")].find((th) =>
      th.textContent?.includes("Responsável"),
    ) as HTMLElement;
    await expect(owner.getBoundingClientRect().width).toBe(0);
    const title = canvas.getByRole("columnheader", { name: "Tarefa" });
    const due = canvas.getByRole("columnheader", { name: "Prazo" });
    const table = canvas.getByRole("table");
    // A tabela não rola de lado: Tarefa e Prazo cabem na largura.
    await expect(due.getBoundingClientRect().right).toBeLessThanOrEqual(
      table.getBoundingClientRect().right + 1,
    );
    await expect(title.getBoundingClientRect().width).toBeGreaterThan(
      due.getBoundingClientRect().width,
    );
  },
});
