import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { List, type ListBaseProps, type ListItemContent, type ListProps } from "./list";
import { ListItem } from "./list-item";
import { ListItemActions, ListItemDescription, ListItemTitle } from "./list-item-parts";
import { stubIntersectionObserver } from "../../../test/intersection-observer";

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

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("`disabled` sem motivo nem descrição"),
    );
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

describe("List composta e config", () => {
  it("renderItem desenha cada item em li, com o aria-current do escolhido", () => {
    render(
      <List
        label="Clientes"
        items={[padaria, livraria]}
        getItemId={(row) => row.id}
        renderItem={(row) => (
          <ListItem selected={row.id === "cl_2"}>
            <ListItemTitle>{row.name}</ListItemTitle>
            <ListItemDescription>Cliente {row.id}</ListItemDescription>
          </ListItem>
        )}
      />,
    );

    expect(names()).toEqual(["Padaria CentralCliente cl_1", "Livraria do BairroCliente cl_2"]);
    expect(items().map((item) => item.getAttribute("aria-current"))).toEqual([null, "true"]);
  });

  it("renderItem com ListItemActions recebe o slotProps.actionMenu da List", () => {
    render(
      <List
        label="Clientes"
        items={[padaria]}
        getItemId={(row) => row.id}
        renderItem={(row) => (
          <ListItem textValue={row.name}>
            <ListItemTitle>{row.name}</ListItemTitle>
            <ListItemActions actions={[{ id: "edit", label: "Editar", onSelect: () => {} }]} />
          </ListItem>
        )}
        slotProps={{ actionMenu: { className: "menu-da-lista" } }}
      />,
    );

    expect(screen.getByRole("button", { name: "Ações de Padaria Central" })).toHaveClass(
      "menu-da-lista",
    );
  });

  it("renderItem que não devolve um ListItem avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        label="Clientes"
        items={[padaria]}
        getItemId={(row) => row.id}
        renderItem={(row) => <li>{row.name}</li>}
      />,
    );

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("`renderItem` deve devolver um `ListItem`"),
    );
    error.mockRestore();
  });

  it("itemProps recebe o item e o estado, e o foco do link chega ao li", async () => {
    const preload = vi.fn();
    const onPointerEnter = vi.fn();
    render(
      <List
        label="Clientes"
        items={[padaria, livraria]}
        render={(row) => ({ id: row.id, title: row.name, href: `#/clientes/${row.id}` })}
        itemProps={(row, state) => ({
          onPointerEnter: () => onPointerEnter(row.id, state.index),
          onFocus: () => preload(row.id),
          "data-position": String(state.position),
        })}
      />,
    );

    await userEvent.hover(items()[1]);
    expect(onPointerEnter).toHaveBeenCalledWith("cl_2", 1);
    await userEvent.tab();
    expect(preload).toHaveBeenCalledWith("cl_1");
    expect(items()[1]).toHaveAttribute("data-position", "2");
  });

  it("ordered com start numera a partir dele, em um ol", () => {
    render(
      <List
        ordered
        start={21}
        label="Clientes"
        items={[padaria, livraria]}
        render={(row) => ({ id: row.id, title: row.name })}
      />,
    );

    const list = screen.getByRole("list", { name: "Clientes" });
    expect(list.tagName).toBe("OL");
    expect(list).toHaveAttribute("start", "21");
    expect(names()).toEqual(["21Padaria Central", "22Livraria do Bairro"]);
  });

  it("o status aparece uma vez só (montado uma vez, posicionado por CSS)", () => {
    render(
      <List
        label="Clientes"
        items={[padaria]}
        render={(row) => ({ id: row.id, title: row.name, status: "Ativo" })}
      />,
    );

    expect(screen.getAllByText("Ativo")).toHaveLength(1);
  });

  it("a raiz é a div e leva props nativas e className também no vazio", () => {
    render(
      <List
        label="Clientes"
        items={[]}
        data-testid="raiz"
        className="minha-raiz"
        render={(row: Row) => ({ id: row.id, title: row.name })}
      />,
    );

    expect(screen.getByTestId("raiz").tagName).toBe("DIV");
    expect(screen.getByTestId("raiz")).toHaveClass("minha-raiz");
  });

  it("slotProps.queryState.skeleton troca o esqueleto do carregando", () => {
    render(
      <List
        label="Clientes"
        items={[]}
        loading
        render={(row: Row) => ({ id: row.id, title: row.name })}
        slotProps={{ queryState: { skeleton: <p>Carregando clientes…</p> } }}
      />,
    );

    expect(screen.getByText("Carregando clientes…")).toBeInTheDocument();
  });

  it("slotProps.queryState.error troca o título do erro", () => {
    render(
      <List
        label="Clientes"
        items={[]}
        query={{ status: "error", error: new Error("x") }}
        render={(row: Row) => ({ id: row.id, title: row.name })}
        slotProps={{ queryState: { error: { title: "Clientes indisponíveis" } } }}
      />,
    );

    expect(screen.getByText("Clientes indisponíveis")).toBeInTheDocument();
  });

  it("slotProps.actionMenu chega ao botão do menu de ações", () => {
    render(
      <List
        label="Clientes"
        items={[padaria]}
        render={(row) => ({
          id: row.id,
          title: row.name,
          actions: [{ id: "edit", label: "Editar", onSelect: () => {} }],
        })}
        slotProps={{ actionMenu: { className: "menu-da-lista" } }}
      />,
    );

    expect(screen.getByRole("button", { name: "Ações de Padaria Central" })).toHaveClass(
      "menu-da-lista",
    );
  });

  it("disabled com texto mostra o motivo e não avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <List
        label="Clientes"
        items={[padaria]}
        render={(row) => ({ id: row.id, title: row.name, href: "#/x", disabled: "Sem estoque" })}
      />,
    );

    expect(screen.getByText("Sem estoque")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

describe("List com rolagem infinita", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const orders = Array.from({ length: 3 }, (_, index) => ({
    id: `pd_${index + 1}`,
    name: `Pedido ${index + 1}`,
  }));

  type OrderListProps = Partial<ListBaseProps<Row>> & {
    render?: (row: Row) => ListItemContent;
  };

  function OrderList({ render: toItem, ...props }: OrderListProps) {
    return (
      <List
        label="Pedidos"
        items={orders}
        render={toItem ?? ((row) => ({ id: row.id, title: row.name }))}
        {...props}
      />
    );
  }

  // A sentinela é o irmão logo depois do `ul`.
  function sentinel() {
    return screen.getByRole("list", { name: "Pedidos" }).nextElementSibling as Element;
  }

  it("chama onEndReached com a sentinela à vista, uma vez por estado", () => {
    const { intersect } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    const { rerender } = render(<OrderList hasMore onEndReached={onEndReached} />);

    expect(onEndReached).not.toHaveBeenCalled();
    intersect(sentinel(), true);
    expect(onEndReached).toHaveBeenCalledTimes(1);
    // Renderizar de novo no mesmo estado não chama outra vez.
    rerender(<OrderList hasMore onEndReached={onEndReached} />);
    expect(onEndReached).toHaveBeenCalledTimes(1);
    // Sair e voltar à vista é estado novo.
    intersect(sentinel(), false);
    intersect(sentinel(), true);
    expect(onEndReached).toHaveBeenCalledTimes(2);
  });

  it("não chama com loadingMore, com loadMoreError nem sem hasMore", () => {
    const { intersect } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    const { rerender } = render(<OrderList hasMore loadingMore onEndReached={onEndReached} />);
    intersect(sentinel(), true);

    rerender(<OrderList hasMore loadMoreError={new Error("x")} onEndReached={onEndReached} />);
    rerender(<OrderList hasMore={false} onEndReached={onEndReached} />);

    expect(onEndReached).not.toHaveBeenCalled();
  });

  it("chama de novo quando a carga termina com a sentinela ainda à vista", () => {
    const { intersect } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    const { rerender } = render(<OrderList hasMore onEndReached={onEndReached} />);
    intersect(sentinel(), true);
    expect(onEndReached).toHaveBeenCalledTimes(1);

    rerender(<OrderList hasMore loadingMore onEndReached={onEndReached} />);
    expect(screen.getByRole("list", { name: "Pedidos" })).toHaveAttribute("aria-busy", "true");
    const more = [...orders, { id: "pd_4", name: "Pedido 4" }];
    rerender(<OrderList items={more} hasMore onEndReached={onEndReached} />);

    expect(onEndReached).toHaveBeenCalledTimes(2);
  });

  it("o erro mostra o detalhe e o Tentar de novo chama onEndReached", async () => {
    stubIntersectionObserver();
    const onEndReached = vi.fn();
    render(
      <OrderList
        hasMore
        loadMoreError={{ detail: "O servidor demorou demais." }}
        onEndReached={onEndReached}
      />,
    );

    expect(screen.getByText("O servidor demorou demais.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("o foco do Tentar de novo que some vai ao primeiro item novo", async () => {
    stubIntersectionObserver();
    const error = new Error("x");
    const ItemsWithLinks = (props: OrderListProps) => (
      <OrderList
        render={(row) => ({ id: row.id, title: row.name, href: `/pedidos/${row.id}` })}
        {...props}
      />
    );
    const { rerender } = render(
      <ItemsWithLinks hasMore loadMoreError={error} onEndReached={() => {}} />,
    );
    screen.getByRole("button", { name: "Tentar de novo" }).focus();

    rerender(<ItemsWithLinks hasMore loadingMore onEndReached={() => {}} />);
    const more = [...orders, { id: "pd_4", name: "Pedido 4" }];
    rerender(<ItemsWithLinks items={more} hasMore onEndReached={() => {}} />);

    expect(screen.getByRole("link", { name: "Pedido 4" })).toHaveFocus();
  });

  it("no StrictMode chama onEndReached uma vez só", () => {
    const { intersect } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    render(
      <StrictMode>
        <OrderList hasMore onEndReached={onEndReached} />
      </StrictMode>,
    );

    intersect(sentinel(), true);

    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("o foco volta ao Tentar de novo quando a nova tentativa falha", () => {
    stubIntersectionObserver();
    const error = new Error("x");
    const { rerender } = render(
      <OrderList hasMore loadMoreError={error} onEndReached={() => {}} />,
    );
    screen.getByRole("button", { name: "Tentar de novo" }).focus();

    rerender(<OrderList hasMore loadingMore onEndReached={() => {}} />);
    rerender(<OrderList hasMore loadMoreError={error} onEndReached={() => {}} />);

    expect(screen.getByRole("button", { name: "Tentar de novo" })).toHaveFocus();
  });

  it("sem item novo, o foco vai ao ul só depois da carga terminar", () => {
    stubIntersectionObserver();
    const { rerender } = render(
      <OrderList hasMore loadMoreError={new Error("x")} onEndReached={() => {}} />,
    );
    screen.getByRole("button", { name: "Tentar de novo" }).focus();
    const list = screen.getByRole("list", { name: "Pedidos" });

    // O erro some sem carga: ainda não decide.
    rerender(<OrderList hasMore onEndReached={() => {}} />);
    expect(list).not.toHaveFocus();
    rerender(<OrderList hasMore loadingMore onEndReached={() => {}} />);
    rerender(<OrderList hasMore={false} onEndReached={() => {}} />);

    expect(list).toHaveFocus();
  });

  it("endLabel aparece com hasMore={false} e false não mostra nada", () => {
    stubIntersectionObserver();
    const { rerender } = render(<OrderList hasMore={false} onEndReached={() => {}} />);
    expect(screen.getByText("Não há mais itens.")).toBeInTheDocument();

    rerender(<OrderList hasMore={false} endLabel={false} onEndReached={() => {}} />);
    expect(screen.queryByText("Não há mais itens.")).not.toBeInTheDocument();
  });

  it("scrollRoot vira o root do observer da sentinela", () => {
    const { observing } = stubIntersectionObserver();
    const panel = document.createElement("div");
    render(<OrderList hasMore scrollRoot={panel} onEndReached={() => {}} />);

    expect(observing(sentinel()).map((fake) => fake.root)).toEqual([panel]);
  });

  it("slots.end troca o fim, sem carga automática, e o retry chama onEndReached", async () => {
    const { intersect } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    render(
      <OrderList
        hasMore
        onEndReached={onEndReached}
        slotProps={{ end: { "aria-label": "Fim da lista" } }}
        slots={{
          end: ({ hasMore, retry }) =>
            hasMore && (
              <button type="button" onClick={retry}>
                Carregar mais
              </button>
            ),
        }}
      />,
    );
    const button = screen.getByRole("button", { name: "Carregar mais" });
    // Sem o `renderDefault`, não há sentinela: nada carrega sozinho.
    const area = button.closest('[data-slot="list-end"]') as Element;
    expect(area).toHaveAttribute("aria-label", "Fim da lista");
    for (const element of document.querySelectorAll("[aria-hidden]")) intersect(element, true);
    expect(onEndReached).not.toHaveBeenCalled();

    await userEvent.click(button);
    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("o Carregar mais do slot que segue na tela mantém o foco depois da carga", async () => {
    stubIntersectionObserver();
    const more = [...orders, { id: "pd_4", name: "Pedido 4" }];
    const slots = {
      end: ({ retry }: { retry: () => void }) => (
        <button type="button" onClick={retry}>
          Carregar mais
        </button>
      ),
    };
    const { rerender } = render(<OrderList hasMore onEndReached={() => {}} slots={slots} />);
    const button = screen.getByRole("button", { name: "Carregar mais" });
    await userEvent.click(button);
    rerender(<OrderList hasMore loadingMore onEndReached={() => {}} slots={slots} />);
    rerender(
      <OrderList
        items={more}
        hasMore
        onEndReached={() => {}}
        slots={slots}
        render={(row) => ({ id: row.id, title: row.name, href: `/pedidos/${row.id}` })}
      />,
    );

    expect(screen.getByRole("button", { name: "Carregar mais" })).toHaveFocus();
  });

  it("slots.end pelo KitDefaults.List troca o fim de toda lista", () => {
    stubIntersectionObserver();
    render(
      <KitDefaults
        value={{ List: { slots: { end: ({ hasMore }) => hasMore && <p>Mais pedidos abaixo</p> } } }}
      >
        <OrderList hasMore onEndReached={() => {}} />
      </KitDefaults>,
    );

    expect(screen.getByText("Mais pedidos abaixo")).toBeInTheDocument();
  });

  it("slots.end com renderDefault mantém a carga automática", () => {
    const { intersect } = stubIntersectionObserver();
    const onEndReached = vi.fn();
    render(
      <OrderList
        hasMore
        onEndReached={onEndReached}
        slots={{
          // Só a sentinela (nada à vista): a área do fim não aparece.
          end: (_vars, renderDefault) => renderDefault(),
        }}
      />,
    );
    expect(document.querySelector('[data-slot="list-end"]')).toBeNull();
    // A sentinela fica fora da área do fim, logo depois da lista.
    intersect(sentinel(), true);

    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("hasMore sem onEndReached avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<OrderList hasMore />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("`onEndReached`"));
    error.mockRestore();
  });

  // A sentinela do começo é o irmão logo antes do `ul`.
  function startSentinel() {
    return screen.getByRole("list", { name: "Pedidos" }).previousElementSibling as Element;
  }

  it("onStartReached carrega a parte de antes, e nenhuma borda pede com outra em voo", () => {
    const { intersect } = stubIntersectionObserver();
    const onStartReached = vi.fn();
    const onEndReached = vi.fn();
    const { rerender } = render(
      <OrderList
        hasPrevious
        onStartReached={onStartReached}
        hasMore
        loadingMore
        onEndReached={onEndReached}
      />,
    );
    // O fim está carregando: o começo à vista espera.
    intersect(startSentinel(), true);
    expect(onStartReached).not.toHaveBeenCalled();

    rerender(
      <OrderList hasPrevious onStartReached={onStartReached} hasMore onEndReached={onEndReached} />,
    );
    expect(onStartReached).toHaveBeenCalledTimes(1);
    // Com a parte de antes em voo, o fim à vista também espera.
    rerender(
      <OrderList
        hasPrevious
        loadingPrevious
        onStartReached={onStartReached}
        hasMore
        onEndReached={onEndReached}
      />,
    );
    intersect(sentinel(), true);
    expect(onEndReached).not.toHaveBeenCalled();
    expect(screen.getByRole("list", { name: "Pedidos" })).toHaveAttribute("aria-busy", "true");
  });

  it("a promessa do onEndReached vale como carga em voo até terminar", async () => {
    const { intersect } = stubIntersectionObserver();
    let finish = () => {};
    const onEndReached = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const onStartReached = vi.fn();
    render(
      <OrderList hasMore onEndReached={onEndReached} hasPrevious onStartReached={onStartReached} />,
    );
    intersect(sentinel(), true);
    expect(onEndReached).toHaveBeenCalledTimes(1);
    const list = screen.getByRole("list", { name: "Pedidos" });
    expect(list).toHaveAttribute("aria-busy", "true");
    // Rolagem rápida: as bordas de novo à vista, sem outro pedido.
    intersect(startSentinel(), true);
    intersect(sentinel(), false);
    intersect(sentinel(), true);
    expect(onEndReached).toHaveBeenCalledTimes(1);
    expect(onStartReached).not.toHaveBeenCalled();

    await act(async () => finish());
    // Terminada a carga, só uma das bordas que seguem à vista pede a próxima.
    expect(onStartReached.mock.calls.length + onEndReached.mock.calls.length).toBe(2);
  });

  it("loadAhead muda a antecipação das duas bordas", () => {
    const { observing } = stubIntersectionObserver();
    render(
      <OrderList
        hasMore
        onEndReached={() => {}}
        hasPrevious
        onStartReached={() => {}}
        loadAhead={2}
      />,
    );
    expect(observing(sentinel()).map((fake) => fake.rootMargin)).toEqual(["0px 0px 200% 0px"]);
    expect(observing(startSentinel()).map((fake) => fake.rootMargin)).toEqual(["200% 0px 0px 0px"]);
  });

  it("loadMoreSkeleton={false} carrega sem esqueleto, ainda com aria-busy", () => {
    stubIntersectionObserver();
    render(<OrderList hasMore loadingMore loadMoreSkeleton={false} onEndReached={() => {}} />);

    expect(screen.getByRole("list", { name: "Pedidos" })).toHaveAttribute("aria-busy", "true");
    expect(document.querySelector('[data-slot="list-end"]')).toBeNull();
  });

  it("a parte de uma borda carregando não mostra a marca Atualizando", () => {
    stubIntersectionObserver();
    render(
      <OrderList
        query={{ status: "success", isFetching: true }}
        hasMore
        loadingMore
        onEndReached={() => {}}
      />,
    );
    expect(screen.queryByText("Atualizando")).not.toBeInTheDocument();
  });

  it("hasPrevious sem onStartReached avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<OrderList hasPrevious />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("`onStartReached`"));
    error.mockRestore();
  });
});

describe("List com animate", () => {
  // O setup zera as durações (movimento reduzido); aqui valem as do tema.
  let tokens: HTMLStyleElement;
  beforeEach(() => {
    tokens = document.createElement("style");
    tokens.textContent = ":root { --duration-base: 220ms; --duration-fast: 150ms; }";
    document.head.append(tokens);
  });
  afterEach(() => tokens.remove());

  function Animated({ rows, animate }: { rows: Row[]; animate?: boolean | "enter" }) {
    return (
      <List
        label="Clientes"
        items={rows}
        animate={animate}
        render={(row) => ({ id: row.id, title: row.name })}
      />
    );
  }

  it("por padrão o item novo entra animado", () => {
    const { rerender } = render(<Animated rows={[padaria]} />);
    rerender(<Animated rows={[padaria, livraria]} />);

    expect(items()[1]).toHaveAttribute("data-presence", "enter");
  });

  it("animate={false} troca os itens na hora: nem entrada nem saída", () => {
    const { rerender } = render(<Animated rows={[padaria, livraria]} animate={false} />);
    rerender(<Animated rows={[oficina, livraria]} animate={false} />);

    expect(names()).toEqual(["Oficina Rápida", "Livraria do Bairro"]);
    expect(items()[0]).not.toHaveAttribute("data-presence");
  });

  it('animate="enter" anima a entrada e tira o removido na hora', () => {
    const { rerender } = render(<Animated rows={[padaria, livraria]} animate="enter" />);
    rerender(<Animated rows={[oficina, livraria]} animate="enter" />);

    expect(names()).toEqual(["Oficina Rápida", "Livraria do Bairro"]);
    expect(items()[0]).toHaveAttribute("data-presence", "enter");
  });
});

describe("List com capa", () => {
  const cover = <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />;
  const media = <span>CN</span>;
  function slotsOf(layout: ListProps<Row>["layout"], withMedia: boolean) {
    const { container, unmount } = render(
      <List
        label="Clientes"
        layout={layout}
        items={[padaria]}
        render={(row) => ({
          id: row.id,
          title: row.name,
          cover,
          media: withMedia ? media : undefined,
        })}
      />,
    );
    const found = {
      cover: container.querySelector("[data-slot=list-item-cover]") !== null,
      media: container.querySelector("[data-slot=list-item-media]") !== null,
    };
    unmount();
    return found;
  }

  it("na grade, a capa aparece junto com a mídia", () => {
    expect(slotsOf("grid", true)).toEqual({ cover: true, media: true });
  });

  it("nas linhas, a capa vira a miniatura só sem mídia", () => {
    expect(slotsOf("media", true)).toEqual({ cover: false, media: true });
    expect(slotsOf("media", false)).toEqual({ cover: true, media: false });
    expect(slotsOf("simple", false)).toEqual({ cover: true, media: false });
  });
});
