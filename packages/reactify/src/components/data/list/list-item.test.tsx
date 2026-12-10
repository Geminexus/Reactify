import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { ListItem, type ListItemProps } from "./list-item";
import {
  ListItemActions,
  ListItemDescription,
  ListItemPosition,
  ListItemTitle,
  ListRowContext,
} from "./list-item-parts";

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

describe("ListItem composto", () => {
  it("href no item composto vira o link do título, com o nome do título", () => {
    render(
      <ListItem href="/produtos/42" textValue="Cadeira de escritório">
        <ListItemTitle>Cadeira de escritório</ListItemTitle>
        <ListItemDescription>Móveis Alfa</ListItemDescription>
      </ListItem>,
    );
    expect(screen.getByRole("link", { name: "Cadeira de escritório" })).toHaveAttribute(
      "href",
      "/produtos/42",
    );
  });

  it("onClick abre pelo clique e pelo Enter no botão esticado", async () => {
    const onClick = vi.fn();
    render(
      <ListItem onClick={onClick}>
        <ListItemTitle>Pedido 1042</ListItemTitle>
      </ListItem>,
    );
    const button = screen.getByRole("button", { name: "Pedido 1042" });
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("onClick por props e props nativas chegam à raiz, sem tomar o clique da raiz", async () => {
    const onClick = vi.fn();
    const onPointerEnter = vi.fn();
    render(
      <ListItem
        title="Pedido 1042"
        onClick={onClick}
        data-testid="item"
        onPointerEnter={onPointerEnter}
      />,
    );
    await userEvent.hover(screen.getByTestId("item"));
    expect(onPointerEnter).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Pedido 1042" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disabled="Sem estoque" mostra o motivo e não navega nem abre', async () => {
    const onClick = vi.fn();
    render(
      <ListItem title="Cadeira" disabled="Sem estoque" onClick={onClick} href="/produtos/42" />,
    );
    expect(screen.getByText("Sem estoque")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    await userEvent.click(screen.getByText("Cadeira"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("título em nó com actions em config e sem textValue gera console.error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ListItem>
        <ListItemTitle>
          <strong>Cadeira</strong>
        </ListItemTitle>
        <ListItemActions actions={[{ id: "edit", label: "Editar", onSelect: () => {} }]} />
      </ListItem>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
    expect(screen.getByRole("button", { name: "Mais ações" })).toBeInTheDocument();
    error.mockRestore();
  });

  it("textValue nomeia o menu de ações quando o título é um nó", () => {
    render(
      <ListItem title={<strong>Cadeira</strong>} textValue="Cadeira de escritório">
        <ListItemActions actions={[{ id: "edit", label: "Editar", onSelect: () => {} }]} />
      </ListItem>,
    );
    expect(
      screen.getByRole("button", { name: "Ações de Cadeira de escritório" }),
    ).toBeInTheDocument();
  });

  it("título em lista de texto e número nomeia o menu de ações, sem aviso", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ListItem>
        <ListItemTitle>Pedido {1042}</ListItemTitle>
        <ListItemActions actions={[{ id: "edit", label: "Editar", onSelect: () => {} }]} />
      </ListItem>,
    );
    expect(screen.getByRole("button", { name: "Ações de Pedido 1042" })).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("href sem ListItemTitle na forma composta avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ListItem href="/produtos/42">
        <ListItemDescription>Sem título</ListItemDescription>
      </ListItem>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("ListItemTitle"));
    error.mockRestore();
  });

  it("dentro da List a raiz é o li, com aria-current e a posição do contexto", () => {
    render(
      <ListRowContext value={{ layout: "simple", divider: "none", position: 21, onOpen: () => {} }}>
        <ul>
          <ListItem selected>
            <ListItemPosition />
            <ListItemTitle>Mais vendido</ListItemTitle>
          </ListItem>
        </ul>
      </ListRowContext>,
    );
    const li = screen.getByRole("listitem");
    expect(li).toHaveAttribute("aria-current", "true");
    expect(li).toHaveAttribute("data-slot", "list-item");
    expect(screen.getByText("21")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mais vendido" })).toBeInTheDocument();
  });

  it("por props, dentro da List ordered, desenha a posição do contexto", () => {
    render(
      <ListRowContext value={{ layout: "simple", divider: "none", position: 3 }}>
        <ul>
          <ListItem title="Pedido 1042" meta="há 2 dias" />
        </ul>
      </ListRowContext>,
    );
    expect(screen.getByRole("listitem")).toHaveTextContent(/^3Pedido 1042/);
  });

  it("composto, na List ordered, sem ListItemPosition avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ListRowContext value={{ layout: "simple", divider: "none", position: 4 }}>
        <ul>
          <ListItem>
            <ListItemTitle>Fatura 88</ListItemTitle>
          </ListItem>
        </ul>
      </ListRowContext>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("ListItemPosition"));
    error.mockRestore();
  });

  describe("metaLayout", () => {
    const BESIDE_META = "[[data-slot=list-item]:has(>[data-slot=list-item-meta])>&]:col-end-4";
    const item = (props: Partial<ListItemProps> = {}) => (
      <ListItem
        data-testid="item"
        title="Pedido A-12"
        description="Entrega na sexta"
        meta="Pacote 3"
        {...props}
      />
    );

    it('inline no padrão (descrição de ponta a ponta); "column" para a descrição antes do meta', () => {
      const { rerender } = render(item());
      expect(screen.getByTestId("item")).toHaveAttribute("data-meta-layout", "inline");
      expect(screen.getByText("Entrega na sexta")).not.toHaveClass(BESIDE_META);
      rerender(item({ metaLayout: "column" }));
      expect(screen.getByTestId("item")).toHaveAttribute("data-meta-layout", "column");
      expect(screen.getByText("Entrega na sexta")).toHaveClass(BESIDE_META);
    });

    it("o padrão vem do KitDefaults, e a instância vence", () => {
      const { rerender } = render(
        <KitDefaults value={{ ListItem: { metaLayout: "column" } }}>{item()}</KitDefaults>,
      );
      expect(screen.getByTestId("item")).toHaveAttribute("data-meta-layout", "column");
      rerender(
        <KitDefaults value={{ ListItem: { metaLayout: "column" } }}>
          {item({ metaLayout: "inline" })}
        </KitDefaults>,
      );
      expect(screen.getByTestId("item")).toHaveAttribute("data-meta-layout", "inline");
      expect(screen.getByText("Entrega na sexta")).not.toHaveClass(BESIDE_META);
    });
  });

  it("item solto com href tem a raiz posicionada, para o link esticado não cobrir o ancestral", () => {
    render(<ListItem title="Pedido 1042" href="/pedidos/1042" data-testid="item" />);
    expect(screen.getByTestId("item")).toHaveClass("relative");
  });

  it("título em texto puro com actions nomeia o menu sem console.error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ListItem>
        <ListItemTitle>Cadeira de escritório</ListItemTitle>
        <ListItemActions actions={[{ id: "edit", label: "Editar", onSelect: () => {} }]} />
      </ListItem>,
    );
    expect(
      screen.getByRole("button", { name: "Ações de Cadeira de escritório" }),
    ).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("o ListItem aninhado não herda a linha: é uma div, não um li", () => {
    render(
      <ListRowContext value={{ layout: "simple", divider: "none" }}>
        <ul>
          <ListItem data-testid="outer">
            <ListItemTitle>Externo</ListItemTitle>
            <ListItem title="Interno" data-testid="inner" />
          </ListItem>
        </ul>
      </ListRowContext>,
    );
    expect(screen.getByTestId("outer").tagName).toBe("LI");
    expect(screen.getByTestId("inner").tagName).toBe("DIV");
  });

  it("disabled sem motivo na forma composta, dentro da linha, avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ListRowContext value={{ layout: "simple", divider: "none" }}>
        <ul>
          <ListItem disabled>
            <ListItemTitle>Cadeira</ListItemTitle>
          </ListItem>
        </ul>
      </ListRowContext>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("disabled"));
    error.mockRestore();
  });

  it("classNames.reason chega no motivo do desabilitado", () => {
    render(
      <ListItem title="Cadeira" disabled="Sem estoque" classNames={{ reason: "motivo-custom" }} />,
    );
    expect(screen.getByText("Sem estoque")).toHaveClass("motivo-custom");
  });
});

describe("ListItem por props com capa", () => {
  const cover = <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />;
  function slotsOf(props: Partial<ListItemProps>) {
    const { container, unmount } = render(<ListItem title="Caneca" cover={cover} {...props} />);
    const found = {
      cover: container.querySelector("[data-slot=list-item-cover]") !== null,
      media: container.querySelector("[data-slot=list-item-media]") !== null,
      icon: container.querySelector("[data-testid=icon]") !== null,
    };
    unmount();
    return found;
  }

  it("fora da grade, a capa vira a miniatura só sem mídia e toma a casa do ícone", () => {
    expect(slotsOf({})).toEqual({ cover: true, media: false, icon: false });
    expect(slotsOf({ media: <span>CN</span> })).toEqual({ cover: false, media: true, icon: false });
    expect(slotsOf({ icon: <svg data-testid="icon" /> })).toEqual({
      cover: true,
      media: false,
      icon: false,
    });
  });
});
