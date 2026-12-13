import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable } from "./data-table";
import type { ColumnConfig } from "./columns";
import { preloadTableParts } from "../../../test/preload-table-parts";
import { stubIntersectionObserver } from "../../../test/intersection-observer";

beforeAll(async () => {
  await preloadTableParts();
});

// A paginação opcional, a rolagem infinita e as colunas por largura.

interface Task {
  id: string;
  title: string;
  owner: string;
}

const tasks: Task[] = Array.from({ length: 30 }, (_, index) => ({
  id: `t${index + 1}`,
  title: `Tarefa ${index + 1}`,
  owner: index % 2 ? "Ana" : "Bruno",
}));

const columns: ColumnConfig<Task>[] = [
  { id: "title", header: "Tarefa", type: "text", priority: 1 },
  { id: "owner", header: "Responsável", type: "text", hideBelow: "md" },
];

function bodyRows() {
  const [, body] = screen.getAllByRole("rowgroup");
  return within(body).getAllByRole("row");
}

describe("DataTable sem paginação", () => {
  it("pagination={false} mostra todas as linhas, sem rodapé", () => {
    render(<DataTable aria-label="Tarefas" items={tasks} columns={columns} pagination={false} />);

    expect(bodyRows()).toHaveLength(30);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(document.querySelector('[data-slot="data-table-footer"]')).toBeNull();
  });

  it("com paginação (o padrão), a primeira página e o rodapé", () => {
    render(<DataTable aria-label="Tarefas" items={tasks} columns={columns} />);

    expect(bodyRows()).toHaveLength(10);
    expect(document.querySelector('[data-slot="data-table-footer"]')).not.toBeNull();
  });

  it("com uma opção só de tamanho, o seletor de itens por página não aparece", () => {
    render(
      <DataTable aria-label="Tarefas" items={tasks} columns={columns} pageSizeOptions={[15]} />,
    );

    expect(bodyRows()).toHaveLength(15);
    expect(screen.queryByText("Itens por página")).not.toBeInTheDocument();
  });

  it("scrollToTopOnPageChange leva o topo da tabela à vista ao trocar de página", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const top = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({ top: -400 } as DOMRect);
    render(
      <DataTable aria-label="Tarefas" items={tasks} columns={columns} scrollToTopOnPageChange />,
    );
    await userEvent.click(screen.getByRole("button", { name: /próxima/i }));

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    top.mockRestore();
  });
});

describe("DataTable com rolagem infinita", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("onEndReached tira a paginação e é chamada com o fim à vista", () => {
    const { intersect, observing } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    render(
      <DataTable
        aria-label="Tarefas"
        items={tasks.slice(0, 12)}
        columns={columns}
        hasMore
        onEndReached={onEndReached}
      />,
    );
    expect(bodyRows()).toHaveLength(12);
    expect(document.querySelector('[data-slot="data-table-footer"]')).toBeNull();

    const sentinel = [...document.querySelectorAll("[aria-hidden]")].find(
      (element) => observing(element).length > 0,
    ) as Element;
    intersect(sentinel, true);
    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("loadingMore marca o corpo da tabela como ocupado", () => {
    stubIntersectionObserver();
    render(
      <DataTable
        aria-label="Tarefas"
        items={tasks.slice(0, 5)}
        columns={columns}
        hasMore
        loadingMore
        onEndReached={() => {}}
      />,
    );
    const [, body] = screen.getAllByRole("rowgroup");
    expect(body).toHaveAttribute("aria-busy", "true");
  });
});

describe("DataTable com hideBelow", () => {
  it("a coluna leva a classe que a esconde abaixo do breakpoint do contêiner", () => {
    render(<DataTable aria-label="Tarefas" items={tasks} columns={columns} />);

    expect(screen.getByRole("columnheader", { name: "Responsável" })).toHaveClass(
      "@max-kit-md:hidden",
    );
    expect(screen.getByRole("columnheader", { name: "Tarefa" })).not.toHaveClass(
      "@max-kit-md:hidden",
    );
  });
});
