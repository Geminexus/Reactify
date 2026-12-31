import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { TransferList, type TransferListItem } from "./transfer-list";

const columns: TransferListItem[] = [
  { id: "numero", label: "Número" },
  { id: "cliente", label: "Cliente" },
  { id: "total", label: "Total", description: "Com o frete" },
  { id: "entrega", label: "Entrega" },
  { id: "status", label: "Situação", disabled: "Sempre visível" },
];

const pane = (name: string) => screen.getByRole("group", { name });
const box = (group: HTMLElement, name: string) => within(group).getByRole("checkbox", { name });
const names = (group: HTMLElement) =>
  within(group)
    .getAllByRole("listitem")
    .map((row) => row.querySelector('[data-slot="list-item-title"]')?.textContent);

// O jsdom não tem `getAnimations`, que a área de rolagem do Base UI consulta
// num temporizador depois de montar.
beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("TransferList", () => {
  it("separa os itens pelo valor, com os escolhidos na ordem dele", () => {
    render(<TransferList items={columns} defaultValue={["total", "numero"]} />);
    expect(names(pane("Disponíveis"))).toEqual(["Cliente", "Entrega", "Situação"]);
    expect(names(pane("Escolhidos"))).toEqual(["Total", "Número"]);
  });

  it("marca pela caixa e move pelo botão; o que chega entra no fim, na ordem dos disponíveis", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TransferList items={columns} defaultValue={["total"]} onValueChange={onValueChange} />);
    const available = pane("Disponíveis");
    await user.click(box(available, "Entrega"));
    await user.click(box(available, "Número"));
    await user.click(screen.getByRole("button", { name: "Mover os marcados para Escolhidos" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["total", "numero", "entrega"]);
    expect(names(pane("Escolhidos"))).toEqual(["Total", "Número", "Entrega"]);
    // O foco fica no botão, que agora está bloqueado com o motivo.
    expect(screen.getByRole("button", { name: "Mover os marcados para Escolhidos" })).toHaveFocus();
    // O que foi movido chega desmarcado.
    expect(box(pane("Escolhidos"), "Entrega")).not.toBeChecked();
  });

  it("sem nada marcado, o botão de mover fica bloqueado e diz o motivo", () => {
    render(<TransferList items={columns} />);
    const button = screen.getByRole("button", { name: "Mover os marcados para Escolhidos" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAccessibleDescription("Marque itens em Disponíveis para mover");
  });

  it("Enter move a linha direto e o foco segue na vizinha da mesma lista", async () => {
    const user = userEvent.setup();
    render(<TransferList items={columns} />);
    const available = pane("Disponíveis");
    box(available, "Número").focus();
    await user.keyboard("{ArrowDown}");
    expect(box(available, "Cliente")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(names(pane("Escolhidos"))).toEqual(["Cliente"]);
    expect(box(pane("Disponíveis"), "Total")).toHaveFocus();
  });

  it("movida a última linha da lista, o foco vai com ela para o outro lado", async () => {
    const user = userEvent.setup();
    render(<TransferList items={columns.slice(0, 2)} defaultValue={["numero"]} />);
    box(pane("Disponíveis"), "Cliente").focus();
    await user.keyboard("{Enter}");
    expect(box(pane("Escolhidos"), "Cliente")).toHaveFocus();
  });

  it("cada lista é uma parada de Tab só, com as setas e o Home e o End por dentro", async () => {
    const user = userEvent.setup();
    render(<TransferList items={columns} defaultValue={["total"]} />);
    const available = pane("Disponíveis");
    const stops = within(available)
      .getAllByRole("checkbox")
      .filter((node) => node.getAttribute("tabindex") === "0");
    // A caixa de marcar todos e uma linha.
    expect(stops).toHaveLength(2);
    box(available, "Número").focus();
    await user.keyboard("{End}");
    // A travada fica fora do caminho das setas.
    expect(box(available, "Entrega")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(box(available, "Número")).toHaveFocus();
  });

  it("o item travado não marca, não entra no marcar todos e não move", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TransferList items={columns} onValueChange={onValueChange} />);
    const available = pane("Disponíveis");
    expect(box(available, "Situação")).toHaveAttribute("aria-disabled", "true");
    await user.click(box(available, "Marcar todos de Disponíveis"));
    await user.click(screen.getByRole("button", { name: "Mover os marcados para Escolhidos" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["numero", "cliente", "total", "entrega"]);
    expect(names(pane("Disponíveis"))).toEqual(["Situação"]);
  });

  it("a caixa do cabeçalho fica mista com parte marcada e conta os marcados", async () => {
    const user = userEvent.setup();
    render(<TransferList items={columns} />);
    const available = pane("Disponíveis");
    expect(within(available).getByText("5 itens")).toBeInTheDocument();
    await user.click(box(available, "Cliente"));
    expect(box(available, "Marcar todos de Disponíveis")).toHaveAttribute("aria-checked", "mixed");
    expect(within(available).getByText("1 de 5")).toBeInTheDocument();
  });

  it("a busca filtra sem desmarcar e avisa quantos marcados ficaram fora dela", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TransferList items={columns} searchable onValueChange={onValueChange} />);
    const available = pane("Disponíveis");
    await user.click(box(available, "Número"));
    await user.type(
      within(available).getByRole("textbox", { name: "Buscar em Disponíveis" }),
      "frete",
    );
    // A busca olha a descrição também.
    expect(names(available)).toEqual(["Total"]);
    expect(within(available).getByText("1 marcado fora da busca")).toBeInTheDocument();
    await user.click(box(available, "Total"));
    await user.click(screen.getByRole("button", { name: "Mover os marcados para Escolhidos" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["numero", "total"]);
  });

  it("o `max` bloqueia o mover além do limite, com o motivo no botão", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TransferList
        items={columns}
        defaultValue={["total"]}
        max={2}
        onValueChange={onValueChange}
      />,
    );
    const available = pane("Disponíveis");
    await user.click(box(available, "Número"));
    await user.click(box(available, "Cliente"));
    const button = () => screen.getByRole("button", { name: "Mover os marcados para Escolhidos" });
    expect(button()).toHaveAccessibleDescription("O limite é de 2 escolhidos");
    await user.click(button());
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(box(available, "Cliente"));
    await user.click(button());
    expect(onValueChange).toHaveBeenLastCalledWith(["total", "numero"]);
  });

  it("controlado, mostra o valor do pai e pede a mudança", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string[]>(["numero"]);
      return (
        <>
          <TransferList items={columns} value={value} onValueChange={setValue} />
          <output>{value.join(",")}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(box(pane("Escolhidos"), "Número"));
    await user.click(screen.getByRole("button", { name: "Mover os marcados para Disponíveis" }));
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(names(pane("Disponíveis"))[0]).toBe("Número");
  });

  it("com `name`, escreve um campo oculto por escolhido, na ordem", () => {
    const { container } = render(
      <form>
        <TransferList items={columns} defaultValue={["total", "numero"]} name="colunas" />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("colunas")).toEqual(["total", "numero"]);
  });

  it("`readonly` mostra as duas listas sem caixas nem botões", () => {
    render(<TransferList items={columns} defaultValue={["total"]} readonly />);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(names(pane("Escolhidos"))).toEqual(["Total"]);
  });

  it("lista vazia diz o que falta, e os títulos trocam por prop", () => {
    render(
      <TransferList
        items={columns}
        titles={{ available: "Colunas ocultas", chosen: "Colunas à vista" }}
        emptyText={{ chosen: "Nenhuma coluna à vista." }}
      />,
    );
    expect(
      within(pane("Colunas à vista")).getByText("Nenhuma coluna à vista."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mover os marcados para Colunas à vista" }),
    ).toBeInTheDocument();
  });
});
