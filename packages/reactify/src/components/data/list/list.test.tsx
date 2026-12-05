import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { List, type ListProps } from "./list";

interface Row {
  id: string;
  name: string;
}

const query: ListProps<Row>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: vi.fn(),
};

function CustomerList({ items, selectedId }: { items: Row[]; selectedId?: string }) {
  return (
    <List
      layout="simple"
      label="Clientes"
      items={items}
      render={(row) => ({ id: row.id, title: row.name, selected: row.id === selectedId })}
      query={query}
      empty={{ title: "Nenhum cliente ainda" }}
    />
  );
}

function items() {
  const list = screen.getByRole("list", { name: "Clientes" });
  return within(list).getAllByRole("listitem");
}

function names() {
  return items().map((item) => item.textContent);
}

const padaria = { id: "cl_1", name: "Padaria Central" };
const livraria = { id: "cl_2", name: "Livraria do Bairro" };
const oficina = { id: "cl_3", name: "Oficina Rápida" };

// Os tokens de movimento entram zerados pelo `test/setup.ts`, como no
// movimento reduzido: a saída do item termina sem esperar animação.
describe("List com itens que entram e saem", () => {
  it("remover um item tira o item do DOM sem deixar nó preso", async () => {
    const { rerender } = render(<CustomerList items={[padaria, livraria, oficina]} />);

    rerender(<CustomerList items={[padaria, oficina]} />);

    await waitFor(() => expect(names()).toEqual(["Padaria Central", "Oficina Rápida"]));
  });

  it("adicionar um item no meio mantém a ordem dos dados", () => {
    const { rerender } = render(<CustomerList items={[padaria, oficina]} />);

    rerender(<CustomerList items={[padaria, livraria, oficina]} />);

    expect(names()).toEqual(["Padaria Central", "Livraria do Bairro", "Oficina Rápida"]);
  });

  it("remover e adicionar logo em seguida não duplica nem prende o item", async () => {
    const { rerender } = render(<CustomerList items={[padaria, livraria]} />);

    rerender(<CustomerList items={[padaria]} />);
    rerender(<CustomerList items={[padaria, livraria]} />);

    await waitFor(() => expect(names()).toEqual(["Padaria Central", "Livraria do Bairro"]));
  });
});

describe("List com item escolhido", () => {
  it("só o item escolhido é anunciado como o atual", () => {
    render(<CustomerList items={[padaria, livraria, oficina]} selectedId="cl_2" />);

    expect(items().map((item) => item.getAttribute("aria-current"))).toEqual([null, "true", null]);
  });
});

describe("List classNames", () => {
  it("classNames.item chega em cada item e o padrão de List soma", () => {
    render(
      <KitDefaults value={{ List: { classNames: { item: "custom-item-defaults" } } }}>
        <List
          layout="simple"
          label="Clientes"
          items={[padaria, livraria]}
          render={(row) => ({ id: row.id, title: row.name, details: `Cliente ${row.id}` })}
          query={query}
          empty={{ title: "Nenhum cliente ainda" }}
          classNames={{ item: "custom-item-instance", details: "custom-details" }}
        />
      </KitDefaults>,
    );

    for (const item of items()) {
      expect(item).toHaveClass("custom-item-instance", "custom-item-defaults");
    }
    expect(screen.getByText("Cliente cl_1")).toHaveClass("custom-details");
  });
});

describe("List estados com padrão", () => {
  it("sem query nem empty, lista vazia mostra o vazio padrão", () => {
    render(
      <List label="Clientes" items={[]} render={(row: Row) => ({ id: row.id, title: row.name })} />,
    );

    expect(screen.getByText("Nenhum item")).toBeInTheDocument();
  });

  it("loading sem itens mostra o esqueleto", () => {
    render(
      <List
        label="Clientes"
        items={[]}
        loading
        render={(row: Row) => ({ id: row.id, title: row.name })}
      />,
    );

    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    expect(screen.queryByText("Nenhum item")).not.toBeInTheDocument();
  });
});

describe("List com clique no item", () => {
  it("onItemClick abre pelo clique e pelo teclado no título", async () => {
    const onItemClick = vi.fn();
    render(
      <List
        label="Clientes"
        items={[padaria, livraria]}
        render={(row) => ({ id: row.id, title: row.name })}
        onItemClick={onItemClick}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Padaria Central" }));
    expect(onItemClick).toHaveBeenLastCalledWith(padaria);

    screen.getByRole("button", { name: "Livraria do Bairro" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenLastCalledWith(livraria);
    expect(onItemClick).toHaveBeenCalledTimes(2);
  });

  it("item desabilitado não navega nem dispara o clique", async () => {
    const onItemClick = vi.fn();
    render(
      <List
        label="Clientes"
        items={[padaria, livraria]}
        render={(row) => ({
          id: row.id,
          title: row.name,
          href: row.id === padaria.id ? `#/clientes/${row.id}` : undefined,
          description: "Inativo: cadastro bloqueado.",
          disabled: true,
        })}
        onItemClick={onItemClick}
      />,
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    await userEvent.click(screen.getByText("Livraria do Bairro"));
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("item com href e onClick avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        label="Clientes"
        items={[oficina]}
        render={(row) => ({ id: row.id, title: row.name, href: "#/clientes", onClick: () => {} })}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("`href` e `onClick`"));
    error.mockRestore();
  });
});

describe("List com item desabilitado", () => {
  it("as ações do item desabilitado ficam inertes: nem o clique nem o teclado abrem", async () => {
    const onEdit = vi.fn();
    render(
      <List
        label="Clientes"
        items={[padaria]}
        render={(row) => ({
          id: row.id,
          title: row.name,
          description: "Inativo: cadastro bloqueado pelo financeiro.",
          actions: [{ id: "edit", label: "Editar", onSelect: onEdit }],
          disabled: true,
        })}
      />,
    );

    const menu = screen.getByRole("button", { name: "Ações de Padaria Central" });
    expect(menu).toBeDisabled();
    await userEvent.click(menu);
    await userEvent.tab();
    expect(menu).not.toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByRole("menuitem", { name: "Editar" })).not.toBeInTheDocument();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("item desabilitado sem description avisa em dev que falta o motivo", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        label="Fornecedores"
        items={[oficina]}
        render={(row) => ({ id: row.id, title: row.name, disabled: true })}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("`disabled` sem `description`"));
    error.mockRestore();
  });
});

describe("List com columns", () => {
  it("columns fora do layout grid avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        layout="media"
        label="Clientes"
        items={[padaria]}
        columns={2}
        render={(row) => ({ id: row.id, title: row.name })}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("`columns` só vale"));
    error.mockRestore();
  });

  it.each([
    ["com a grade em algum breakpoint, não avisa", { base: "media", lg: "grid" } as const, false],
    ["sem a grade em breakpoint nenhum, avisa", { base: "simple", lg: "media" } as const, true],
  ])("columns com layout por breakpoint: %s", (_, layout, warns) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        layout={layout}
        label="Clientes"
        items={[padaria]}
        columns={2}
        render={(row) => ({ id: row.id, title: row.name })}
      />,
    );

    const warned = error.mock.calls.some(([message]) => String(message).includes("`columns`"));
    expect(warned).toBe(warns);
    error.mockRestore();
  });
});
