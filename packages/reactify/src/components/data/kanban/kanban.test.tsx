import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { Kanban, type KanbanColumn, type KanbanItem, type KanbanMove } from "./kanban";

const columns: KanbanColumn[] = [
  { id: "novo", title: "Novos" },
  { id: "preparo", title: "Em preparo", limit: 1 },
  { id: "entregue", title: "Entregues" },
];

const orders: KanbanItem[] = [
  { id: "1042", column: "novo", label: "Pedido 1042" },
  { id: "1043", column: "novo", label: "Pedido 1043" },
  { id: "1044", column: "preparo", label: "Pedido 1044" },
];

const announced = () => document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";
const column = (name: string) => screen.getByRole("region", { name });
const card = (name: string) => screen.getByText(name).closest("li") as HTMLElement;
const cardsOf = (name: string) =>
  within(column(name))
    .getAllByRole("listitem")
    .filter((each) => each.dataset.slot === "kanban-card")
    .map((each) => each.textContent);

afterEach(() => {
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
});

describe("Kanban: teclado", () => {
  it("espaço pega, as setas movem entre colunas e posições, espaço solta e avisa o app", async () => {
    const user = userEvent.setup();
    const onItemMove = vi.fn<(move: KanbanMove) => void>();
    render(
      <Kanban label="Pedidos por etapa" columns={columns} items={orders} onItemMove={onItemMove} />,
    );

    await user.tab();
    expect(card("Pedido 1042")).toHaveFocus();
    await user.keyboard(" ");
    expect(card("Pedido 1042")).toHaveAttribute("data-grabbed");
    expect(announced()).toContain("Pedido 1042 pego. Coluna Novos, posição 1 de 2.");

    await user.keyboard("{ArrowRight}");
    expect(cardsOf("Em preparo")).toEqual(["Pedido 1042", "Pedido 1044"]);
    // O cartão mudou de coluna e continua com o foco.
    expect(card("Pedido 1042")).toHaveFocus();
    expect(announced()).toBe("Pedido 1042: coluna Em preparo, posição 1 de 2.");
    await user.keyboard("{ArrowDown}");
    expect(cardsOf("Em preparo")).toEqual(["Pedido 1044", "Pedido 1042"]);
    // Nada foi avisado ao app antes de soltar.
    expect(onItemMove).not.toHaveBeenCalled();

    await user.keyboard(" ");
    expect(card("Pedido 1042")).not.toHaveAttribute("data-grabbed");
    expect(announced()).toBe("Pedido 1042 solto na coluna Em preparo, posição 2 de 2.");
    expect(onItemMove).toHaveBeenCalledTimes(1);
    expect(onItemMove.mock.calls[0]?.[0]).toMatchObject({
      item: { id: "1042" },
      from: "novo",
      to: "preparo",
      index: 1,
      before: { id: "1044" },
      after: undefined,
    });
    // Sem o app atualizar os dados, o quadro mantém o cartão no lugar novo.
    expect(cardsOf("Novos")).toEqual(["Pedido 1043"]);
    expect(column("Em preparo")).toHaveAttribute("data-over-limit");
  });

  it("Esc cancela: o cartão volta ao lugar e o app não é avisado", async () => {
    const user = userEvent.setup();
    const onItemMove = vi.fn();
    render(
      <Kanban label="Pedidos por etapa" columns={columns} items={orders} onItemMove={onItemMove} />,
    );
    await user.tab();
    await user.keyboard(" {ArrowRight}{Escape}");
    expect(cardsOf("Novos")).toEqual(["Pedido 1042", "Pedido 1043"]);
    expect(card("Pedido 1042")).toHaveFocus();
    expect(announced()).toBe("Movimento cancelado. Pedido 1042 voltou ao lugar.");
    expect(onItemMove).not.toHaveBeenCalled();
  });

  it("pula a coluna que não aceita cartões", async () => {
    const user = userEvent.setup();
    const closed = columns.map((each) =>
      each.id === "preparo" ? { ...each, disabled: "Cozinha fechada" } : each,
    );
    render(<Kanban label="Pedidos por etapa" columns={closed} items={orders} />);
    expect(within(column("Em preparo")).getByText("Cozinha fechada")).toBeInTheDocument();
    await user.tab();
    await user.keyboard(" {ArrowRight} ");
    expect(cardsOf("Entregues")).toEqual(["Pedido 1042"]);
  });

  it("sem pegar, as setas levam o foco; uma parada de Tab no quadro", async () => {
    const user = userEvent.setup();
    render(<Kanban label="Pedidos por etapa" columns={columns} items={orders} />);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(card("Pedido 1043")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(card("Pedido 1044")).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it("somente leitura e cartão desabilitado não são pegos", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Kanban label="Pedidos por etapa" columns={columns} items={orders} readonly />,
    );
    await user.tab();
    await user.keyboard(" ");
    expect(card("Pedido 1042")).not.toHaveAttribute("data-grabbed");

    const locked = orders.map((each) =>
      each.id === "1042" ? { ...each, disabled: "Aguardando pagamento" } : each,
    );
    rerender(<Kanban label="Pedidos por etapa" columns={columns} items={locked} />);
    await user.keyboard(" ");
    expect(card("Pedido 1042")).not.toHaveAttribute("data-grabbed");
    expect(screen.getByText("Aguardando pagamento")).toBeInTheDocument();
  });
});

describe("Kanban: dados", () => {
  it("os dados do app vencem o lugar guardado pelo quadro", async () => {
    const user = userEvent.setup();
    function Board() {
      const [items, setItems] = useState(orders);
      return (
        <Kanban
          label="Pedidos por etapa"
          columns={columns}
          items={items}
          // O app só troca a coluna: a ordem segue a dos dados dele.
          onItemMove={({ item, to }) =>
            setItems((current) =>
              current.map((each) => (each.id === item.id ? { ...each, column: to } : each)),
            )
          }
        />
      );
    }
    render(<Board />);
    await user.tab();
    await user.keyboard(" {ArrowRight}{ArrowDown} ");
    expect(cardsOf("Em preparo")).toEqual(["Pedido 1042", "Pedido 1044"]);
  });

  it("Enter abre o cartão pelo onItemClick; o esqueleto e o vazio têm o lugar deles", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    const { rerender } = render(
      <Kanban
        label="Pedidos por etapa"
        columns={columns}
        items={orders}
        onItemClick={onItemClick}
      />,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenCalledWith(orders[0]);

    rerender(<Kanban label="Pedidos por etapa" columns={columns} items={[]} loading />);
    expect(screen.getByRole("group", { name: "Pedidos por etapa" })).toHaveAttribute("aria-busy");
    rerender(
      <Kanban label="Pedidos por etapa" columns={columns} items={[]} empty="Nenhum pedido hoje." />,
    );
    expect(screen.getByText("Nenhum pedido hoje.")).toBeInTheDocument();
    rerender(<Kanban label="Pedidos por etapa" columns={columns} items={[]} />);
    expect(screen.getAllByText("Nenhum cartão")).toHaveLength(3);
  });

  it("avisa em dev o item de coluna desconhecida", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Kanban
        label="Pedidos por etapa"
        columns={columns}
        items={[{ id: "9", column: "arquivado", label: "Pedido 9" }]}
      />,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("getItemColumn"));
    expect(screen.queryByText("Pedido 9")).not.toBeInTheDocument();
    error.mockRestore();
  });
});
