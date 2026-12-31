import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { List } from "./list";
import { ListItem } from "./list-item";
import { ListItemTitle } from "./list-item-parts";

interface Task {
  id: string;
  name: string;
  done?: boolean;
}

const tasks: Task[] = [
  { id: "a", name: "Conferir estoque" },
  { id: "b", name: "Ligar para o cliente" },
  { id: "c", name: "Emitir fatura" },
];

// O jsdom não tem layout nem `PointerEvent`: a linha mede 300px, e o evento
// de mouse leva o tipo, o id e a hora do ponteiro (a velocidade sai da hora).
const ROW_WIDTH = 300;
let clock = 0;
function pointer(target: Element, type: string, clientX: number, elapsed: number) {
  clock += elapsed;
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY: 20 });
  Object.defineProperty(event, "pointerType", { value: "touch" });
  Object.defineProperty(event, "pointerId", { value: 7 });
  Object.defineProperty(event, "timeStamp", { value: clock });
  act(() => {
    target.dispatchEvent(event);
  });
}

/** Desliza a linha devagar (a distância decide, não a velocidade) e solta. */
function swipe(row: Element, distance: number) {
  const startX = 200;
  pointer(row, "pointerdown", startX, 100);
  for (let step = 1; step <= 4; step += 1) {
    pointer(document.body, "pointermove", startX + (distance * step) / 4, 400);
  }
  pointer(document.body, "pointerup", startX + distance, 400);
}

const rowOf = (name: string) => screen.getByText(name).closest("li")!;

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(ROW_WIDTH);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function Tasks({
  onArchive = () => {},
  onRemove = () => {},
  items = tasks,
}: {
  onArchive?: (task: Task) => void;
  onRemove?: (task: Task) => void;
  items?: Task[];
}) {
  return (
    <List
      label="Tarefas"
      items={items}
      render={(task) => ({
        id: task.id,
        title: task.name,
        disabled: task.done ? "Já concluída" : false,
      })}
      swipeActions={(task) => ({
        start: { id: "archive", label: "Arquivar", onSelect: () => onArchive(task) },
        end: { id: "remove", label: "Excluir", destructive: true, onSelect: () => onRemove(task) },
      })}
    />
  );
}

describe("List: ações de deslizar", () => {
  it("as ações de deslizar entram no menu do item, mesmo sem `actions`", async () => {
    const onArchive = vi.fn();
    render(<Tasks onArchive={onArchive} />);
    await userEvent.click(screen.getByRole("button", { name: "Ações de Conferir estoque" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Excluir" })).toBeInTheDocument();
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Arquivar" }));
    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onArchive).toHaveBeenCalledWith(tasks[0]);
  });

  it("a ação que o menu já tem (mesmo `id`) não entra duas vezes", async () => {
    render(
      <List
        label="Tarefas"
        items={tasks.slice(0, 1)}
        render={(task) => ({
          id: task.id,
          title: task.name,
          actions: [{ id: "remove", label: "Excluir", onSelect: () => {} }],
        })}
        swipeActions={() => ({ end: { id: "remove", label: "Excluir", onSelect: () => {} } })}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Ações de Conferir estoque" }));
    expect(within(await screen.findByRole("menu")).getAllByRole("menuitem")).toHaveLength(1);
  });

  it("deslizar além do limiar executa a ação do lado, uma vez", () => {
    const onArchive = vi.fn();
    const onRemove = vi.fn();
    render(<Tasks onArchive={onArchive} onRemove={onRemove} />);
    // Para o início (esquerda): a ação do fim.
    swipe(rowOf("Conferir estoque"), -200);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith(tasks[0]);
    // Para o fim (direita): a ação do início.
    swipe(rowOf("Ligar para o cliente"), 200);
    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onArchive).toHaveBeenCalledWith(tasks[1]);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("soltar antes do limiar não executa nada, e a linha volta", () => {
    const onRemove = vi.fn();
    render(<Tasks onRemove={onRemove} />);
    const row = rowOf("Conferir estoque");
    // 60px de 300: abaixo dos 40%.
    swipe(row, -60);
    expect(onRemove).not.toHaveBeenCalled();
    expect(row).not.toHaveAttribute("data-swiping");
  });

  it("item desabilitado não desliza", () => {
    const onRemove = vi.fn();
    render(
      <Tasks onRemove={onRemove} items={[{ id: "a", name: "Conferir estoque", done: true }]} />,
    );
    swipe(rowOf("Conferir estoque"), -200);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it("no `renderItem` sem menu de ações, o gesto fica desligado e avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onRemove = vi.fn();
    render(
      <List
        label="Tarefas"
        items={tasks.slice(0, 1)}
        getItemId={(task) => task.id}
        renderItem={(task) => (
          <ListItem>
            <ListItemTitle>{task.name}</ListItemTitle>
          </ListItem>
        )}
        swipeActions={() => ({ end: { id: "remove", label: "Excluir", onSelect: onRemove } })}
      />,
    );
    swipe(rowOf("Conferir estoque"), -200);
    expect(onRemove).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("ListItemActions"));
  });

  it("o item que sai com o foco dentro entrega o foco ao vizinho", () => {
    function Removable() {
      const [items, setItems] = useState(tasks);
      return (
        <>
          <button type="button" onClick={() => setItems((all) => all.slice(1))}>
            Tirar a primeira
          </button>
          <List
            label="Tarefas"
            items={items}
            animate={false}
            render={(task) => ({ id: task.id, title: task.name, onClick: () => {} })}
          />
        </>
      );
    }
    render(<Removable />);
    screen.getByRole("button", { name: "Conferir estoque" }).focus();
    act(() => {
      screen.getByRole("button", { name: "Tirar a primeira" }).click();
    });
    expect(screen.getByRole("button", { name: "Ligar para o cliente" })).toHaveFocus();
  });
});
