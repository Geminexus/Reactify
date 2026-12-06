import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { ListItem, type ListItemProps } from "./list-item";

const longDescription =
  "Concilia os contratos de manutenção predial de março com as notas fiscais recebidas, aponta divergências de valor e abre um chamado para cada fornecedor com pendência.";

describe("ListItem", () => {
  it("mostra título, descrição longa inteira, meta e ações clicáveis", async () => {
    const onOpen = vi.fn();
    render(
      <ListItem
        title="Conciliação de contratos"
        description={longDescription}
        meta="há 2 dias"
        actions={
          <button type="button" onClick={onOpen}>
            Abrir
          </button>
        }
      />,
    );

    expect(screen.getByText("Conciliação de contratos")).toBeInTheDocument();
    expect(screen.getByText(longDescription)).toBeInTheDocument();
    expect(screen.getByText("há 2 dias")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("ListItem classNames", () => {
  it("classNames.title chega no título e o padrão de ListItem soma", () => {
    render(
      <KitDefaults value={{ ListItem: { classNames: { title: "custom-title-defaults" } } }}>
        <ListItem
          title="Pedido 1042"
          description="Entrega prevista para sexta"
          meta="há 2 dias"
          classNames={{ title: "custom-title-instance", meta: "custom-meta" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByText("Pedido 1042")).toHaveClass(
      "custom-title-instance",
      "custom-title-defaults",
    );
    expect(screen.getByText("há 2 dias")).toHaveClass("custom-meta");
  });
});

describe("ListItem com estado nas classes", () => {
  it("cada parte recebe { selected, disabled } e o estado troca a classe", () => {
    const classNames: ListItemProps["classNames"] = {
      title: ({ selected }) => (selected ? "titulo-escolhido" : "titulo-comum"),
      actions: ({ disabled }) => (disabled ? "acoes-inertes" : "acoes-livres"),
    };
    const actions = <button type="button">Abrir</button>;
    const { rerender } = render(
      <ListItem title="Pedido 1042" actions={actions} classNames={classNames} />,
    );
    // A casa das ações é um `div` sem papel ARIA (o papel é do pai): só o `data-slot` a acha.
    const actionsBox = () => document.querySelector("[data-slot=list-item-actions]");
    expect(screen.getByText("Pedido 1042")).toHaveClass("titulo-comum");
    expect(actionsBox()).toHaveClass("acoes-livres");

    rerender(
      <ListItem title="Pedido 1042" actions={actions} selected disabled classNames={classNames} />,
    );
    expect(screen.getByText("Pedido 1042")).toHaveClass("titulo-escolhido");
    expect(actionsBox()).toHaveClass("acoes-inertes");
  });
});
