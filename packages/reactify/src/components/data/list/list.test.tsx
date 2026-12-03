import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";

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
      variant="simple"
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
          variant="simple"
          label="Clientes"
          items={[padaria, livraria]}
          render={(row) => ({ id: row.id, title: row.name, meta: `Cliente ${row.id}` })}
          query={query}
          empty={{ title: "Nenhum cliente ainda" }}
          classNames={{ item: "custom-item-instance", meta: "custom-meta" }}
        />
      </KitDefaults>,
    );

    for (const item of items()) {
      expect(item).toHaveClass("custom-item-instance", "custom-item-defaults");
    }
    expect(screen.getByText("Cliente cl_1")).toHaveClass("custom-meta");
  });
});
