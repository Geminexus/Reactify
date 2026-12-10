import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Button } from "../../actions/button/button";
import { KitDefaults } from "../../../lib/kit-defaults";
import { Popover } from "./popover";

describe("Popover com className e classNames", () => {
  it("a classe da instância chega no popup e na parte, e a dos padrões soma", async () => {
    render(
      <KitDefaults value={{ Popover: { classNames: { title: "custom-title-defaults" } } }}>
        <Popover
          open
          trigger={<button type="button">Filtrar pedidos</button>}
          title="Filtros"
          description="Refine a lista de pedidos."
          className="custom-popup"
          classNames={{ title: "custom-title", description: "custom-description" }}
        >
          <p>Conteúdo</p>
        </Popover>
      </KitDefaults>,
    );
    const popup = await screen.findByRole("dialog", { name: "Filtros" });
    expect(popup).toHaveClass("custom-popup");
    expect(within(popup).getByText("Filtros")).toHaveClass("custom-title", "custom-title-defaults");
    expect(within(popup).getByText("Refine a lista de pedidos.")).toHaveClass("custom-description");
  });
});

describe("Popover não controlado", () => {
  it("children em função fecha o popover não controlado", async () => {
    const onOpenChange = vi.fn();
    render(
      <Popover
        trigger={<Button>Filtrar</Button>}
        title="Filtrar pedidos"
        onOpenChange={onOpenChange}
      >
        {({ close }) => <Button onClick={close}>Aplicar</Button>}
      </Popover>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));
    const popup = await screen.findByRole("dialog", { name: "Filtrar pedidos" });
    await userEvent.click(within(popup).getByRole("button", { name: "Aplicar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("sem título usa o label como nome do diálogo", async () => {
    render(
      <Popover defaultOpen trigger={<Button>Cor da etiqueta</Button>} label="Escolher a cor">
        <p>Paleta</p>
      </Popover>,
    );

    const popup = await screen.findByRole("dialog", { name: "Escolher a cor" });
    expect(within(popup).queryByRole("heading")).toBeNull();
  });

  it("sem título nem label avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Popover trigger={<Button>Cor da etiqueta</Button>}>
        <p>Paleta</p>
      </Popover>,
    );

    expect(error).toHaveBeenCalledWith(
      "Popover: sem `title` nem `label`, o painel fica sem nome acessível. Passe `label` (o nome lido pelo leitor de tela) quando não houver título.",
    );
  });
});

describe("Popover: headingLevel e description", () => {
  it("sem headingLevel o título é h2; com ele, o nível pedido e o painel segue nomeado", async () => {
    const { unmount } = render(
      <Popover open trigger={<button type="button">Filtrar</button>} title="Filtros">
        <p>Conteúdo</p>
      </Popover>,
    );
    expect(await screen.findByRole("heading", { level: 2, name: "Filtros" })).toBeInTheDocument();
    unmount();

    render(
      <Popover
        open
        headingLevel={3}
        trigger={<button type="button">Filtrar</button>}
        title="Filtros"
      >
        <p>Conteúdo</p>
      </Popover>,
    );
    expect(await screen.findByRole("heading", { level: 3, name: "Filtros" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeInTheDocument();
  });

  it("a descrição é um div", async () => {
    render(
      <Popover
        open
        trigger={<button type="button">Filtrar</button>}
        title="Filtros"
        description={<span>Refine a lista.</span>}
      />,
    );
    const popup = await screen.findByRole("dialog", { name: "Filtros" });
    expect(within(popup).getByText("Refine a lista.").parentElement?.tagName).toBe("DIV");
    expect(popup).toHaveAccessibleDescription("Refine a lista.");
  });

  it("slots.header desenha o cabeçalho sem título e reaproveita a descrição do kit", async () => {
    render(
      <Popover
        open
        trigger={<button type="button">Filtrar</button>}
        label="Filtros"
        description="Refine a lista."
        classNames={{ header: "custom-header" }}
        slots={{
          header: ({ renderDescription }) => (
            <>
              <span>Filtros ativos: 2</span>
              {renderDescription()}
            </>
          ),
        }}
      />,
    );
    const popup = await screen.findByRole("dialog", { name: "Filtros" });
    expect(within(popup).getByText("Filtros ativos: 2").parentElement).toHaveClass("custom-header");
    expect(popup).toHaveAccessibleDescription("Refine a lista.");
  });

  it("slots.header que não desenha o título avisa em dev, e o slot vazio não deixa cabeçalho", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Popover
        open
        trigger={<button type="button">Filtrar</button>}
        title="Filtros"
        slots={{ header: <span>Filtros ativos</span> }}
      />,
    );
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("o `slots.header` não desenhou o título do kit"),
    );
    error.mockRestore();

    render(
      <Popover
        open
        trigger={<button type="button">Cor</button>}
        label="Cor da etiqueta"
        classNames={{ header: "cabecalho-vazio" }}
        slots={{ header: (_, renderDefault) => renderDefault() }}
      />,
    );
    await screen.findByRole("dialog", { name: "Cor da etiqueta" });
    expect(document.querySelector(".cabecalho-vazio")).toBeNull();
  });
});
