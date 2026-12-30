import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { List } from "./list";
import { moveId, type ListReorderChange } from "./use-list-reorder";

interface Stop {
  id: string;
  name: string;
  left?: boolean;
}

const stops: Stop[] = [
  { id: "a", name: "Pedido 1042" },
  { id: "b", name: "Pedido 1043" },
  { id: "c", name: "Pedido 1039" },
];

const announced = () => document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";

afterEach(() => {
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
});

function Route({
  onReorder,
  owned = true,
  items = stops,
}: {
  onReorder?: (change: ListReorderChange<Stop>) => void;
  /** O app grava a ordem nova (o caso comum). */
  owned?: boolean;
  items?: Stop[];
}) {
  const [order, setOrder] = useState(items);
  return (
    <List
      label="Paradas"
      items={order}
      reorderable
      onReorder={(change) => {
        onReorder?.(change);
        if (owned) setOrder(change.items);
      }}
      render={(stop) => ({
        id: stop.id,
        title: stop.name,
        disabled: stop.left ? "Já saiu" : false,
      })}
    />
  );
}

const names = () =>
  within(screen.getByRole("list", { name: "Paradas" }))
    .getAllByRole("listitem")
    .map((item) => item.querySelector("[data-slot=list-item-title]")?.textContent);

const handle = (name: string) => screen.getByRole("button", { name: `Reordenar ${name}` });

describe("moveId", () => {
  it("põe o id na posição nova e devolve a mesma lista quando nada muda", () => {
    const order = ["a", "b", "c"];
    expect(moveId(order, "a", 2)).toEqual(["b", "c", "a"]);
    expect(moveId(order, "c", 0)).toEqual(["c", "a", "b"]);
    expect(moveId(order, "b", 1)).toBe(order);
    expect(moveId(order, "a", 9)).toEqual(["b", "c", "a"]);
  });
});

describe("List reorderable: teclado", () => {
  it("pega pela alça, anda com as setas e solta: o app recebe a ordem nova", async () => {
    const onReorder = vi.fn();
    render(<Route onReorder={onReorder} />);
    handle("Pedido 1042").focus();
    await userEvent.keyboard(" ");
    expect(handle("Pedido 1042")).toHaveAttribute("aria-pressed", "true");
    expect(announced()).toContain("Pedido 1042 pego. Posição 1 de 3.");
    await userEvent.keyboard("{ArrowDown}");
    expect(names()).toEqual(["Pedido 1043", "Pedido 1042", "Pedido 1039"]);
    expect(announced()).toBe("Pedido 1042: posição 2 de 3.");
    // Andar não grava: só soltar.
    expect(onReorder).not.toHaveBeenCalled();
    expect(handle("Pedido 1042")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{Enter}");
    expect(announced()).toBe("Pedido 1042 solto na posição 3 de 3.");
    expect(onReorder).toHaveBeenCalledTimes(1);
    const change = onReorder.mock.calls[0]?.[0] as ListReorderChange<Stop>;
    expect(change.item.id).toBe("a");
    expect(change.from).toBe(0);
    expect(change.to).toBe(2);
    expect(change.items.map((stop) => stop.id)).toEqual(["b", "c", "a"]);
    expect(names()).toEqual(["Pedido 1043", "Pedido 1039", "Pedido 1042"]);
    expect(handle("Pedido 1042")).toHaveAttribute("aria-pressed", "false");
  });

  it("Esc devolve o item ao lugar e não chama o app", async () => {
    const onReorder = vi.fn();
    render(<Route onReorder={onReorder} />);
    handle("Pedido 1039").focus();
    await userEvent.keyboard("{Enter}{ArrowUp}{ArrowUp}");
    expect(names()).toEqual(["Pedido 1039", "Pedido 1042", "Pedido 1043"]);
    await userEvent.keyboard("{Escape}");
    expect(names()).toEqual(["Pedido 1042", "Pedido 1043", "Pedido 1039"]);
    expect(announced()).toBe("Movimento cancelado. Pedido 1039 voltou ao lugar.");
    expect(onReorder).not.toHaveBeenCalled();
  });

  it("sem o app gravar, a lista guarda a ordem nova", async () => {
    render(<Route owned={false} />);
    handle("Pedido 1042").focus();
    await userEvent.keyboard(" {ArrowDown} ");
    expect(names()).toEqual(["Pedido 1043", "Pedido 1042", "Pedido 1039"]);
  });

  it("as setas sem pegar não movem nada", async () => {
    const onReorder = vi.fn();
    render(<Route onReorder={onReorder} />);
    handle("Pedido 1042").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(names()).toEqual(["Pedido 1042", "Pedido 1043", "Pedido 1039"]);
    expect(onReorder).not.toHaveBeenCalled();
  });
});

describe("List reorderable: limites", () => {
  it("item desabilitado não tem alça", () => {
    render(<Route items={[...stops, { id: "d", name: "Pedido 1031", left: true }]} />);
    expect(screen.queryByRole("button", { name: "Reordenar Pedido 1031" })).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Reordenar/ })).toHaveLength(3);
  });

  it("sem `reorderable` não há alça nem atributo de arrasto", () => {
    render(<List label="Paradas" items={stops} render={(s) => ({ id: s.id, title: s.name })} />);
    expect(screen.queryByRole("button", { name: /^Reordenar/ })).toBeNull();
    expect(document.querySelector("[data-list-reorder-id]")).toBeNull();
  });

  it("na grade, avisa em dev e não reordena", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        label="Paradas"
        layout="grid"
        items={stops}
        reorderable
        render={(s) => ({ id: s.id, title: s.name })}
      />,
    );
    expect(screen.queryByRole("button", { name: /^Reordenar/ })).toBeNull();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`reorderable` só vale nas linhas"));
    error.mockRestore();
  });
});
