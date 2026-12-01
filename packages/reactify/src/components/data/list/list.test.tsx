import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";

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

function AgentList({ items }: { items: Row[] }) {
  return (
    <List
      variant="simple"
      label="Agentes"
      items={items}
      render={(row) => ({ id: row.id, title: row.name })}
      query={query}
      empty={{ title: "Nenhum agente ainda" }}
    />
  );
}

function names() {
  const list = screen.getByRole("list", { name: "Agentes" });
  return within(list)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
}

const atendente = { id: "ag_1", name: "Atendente" };
const analista = { id: "ag_2", name: "Analista" };
const curador = { id: "ag_3", name: "Curador" };

// Os tokens de movimento entram zerados pelo `test/setup.ts`, como no
// movimento reduzido: a saída do item termina sem esperar animação.
describe("List com itens que entram e saem", () => {
  it("remover um item tira o item do DOM sem deixar nó preso", async () => {
    const { rerender } = render(<AgentList items={[atendente, analista, curador]} />);

    rerender(<AgentList items={[atendente, curador]} />);

    await waitFor(() => expect(names()).toEqual(["Atendente", "Curador"]));
  });

  it("adicionar um item no meio mantém a ordem dos dados", () => {
    const { rerender } = render(<AgentList items={[atendente, curador]} />);

    rerender(<AgentList items={[atendente, analista, curador]} />);

    expect(names()).toEqual(["Atendente", "Analista", "Curador"]);
  });

  it("remover e adicionar logo em seguida não duplica nem prende o item", async () => {
    const { rerender } = render(<AgentList items={[atendente, analista]} />);

    rerender(<AgentList items={[atendente]} />);
    rerender(<AgentList items={[atendente, analista]} />);

    await waitFor(() => expect(names()).toEqual(["Atendente", "Analista"]));
  });
});
