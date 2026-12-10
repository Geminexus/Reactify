import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Card } from "./card";
import { ActionBar } from "../../actions/action-bar/action-bar";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Card como seção", () => {
  it("com headingLevel, expõe region nomeada e heading do nível", () => {
    render(
      <Card title="Itens" headingLevel={3}>
        conteúdo
      </Card>,
    );
    expect(screen.getByRole("region", { name: "Itens" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Itens" })).toBeInTheDocument();
  });

  it.each([1, 6] as const)(
    "headingLevel %i dá o heading do nível e o ref recebe a seção",
    (level) => {
      const ref = createRef<HTMLElement>();
      render(
        <Card ref={ref} title="Pedidos do dia" headingLevel={level}>
          conteúdo
        </Card>,
      );
      expect(screen.getByRole("heading", { level, name: "Pedidos do dia" })).toBeInTheDocument();
      expect(ref.current?.tagName).toBe("SECTION");
    },
  );

  it("sem headingLevel, não há region", () => {
    render(<Card title="Itens">conteúdo</Card>);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("headerActions fica no cabeçalho e recebe classNames.headerActions", () => {
    render(
      <Card
        title="Itens"
        headerActions={<button>Adicionar item</button>}
        classNames={{ headerActions: "custom-header-actions" }}
      >
        conteúdo
      </Card>,
    );
    const button = screen.getByRole("button", { name: "Adicionar item" });
    const container = button.parentElement as HTMLElement;
    expect(container).toHaveClass("custom-header-actions");
    expect(within(container.parentElement as HTMLElement).getByText("Itens")).toBeInTheDocument();
  });

  it("ActionBar no headerActions não recolhe: a caixa das ações tem o tamanho delas", () => {
    // A caixa do cabeçalho mede o conteúdo: a barra se vê estreita (200px) e,
    // com o padrão 360, recolheria sempre.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        callback: ResizeObserverCallback;
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback;
        }
        observe(target: Element) {
          this.callback(
            [{ target, contentRect: { width: 200 } } as unknown as ResizeObserverEntry],
            this as unknown as ResizeObserver,
          );
        }
        unobserve() {}
        disconnect() {}
      },
    );
    render(
      <Card
        title="Pedido PED-1042"
        headerActions={
          <ActionBar
            primaryAction={{ id: "invoice", label: "Faturar", onSelect: vi.fn() }}
            actions={[{ id: "edit", label: "Editar", onSelect: vi.fn() }]}
          />
        }
      >
        conteúdo
      </Card>,
    );

    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mais ações" })).not.toBeInTheDocument();
  });

  it("sem headingLevel, preserva o aria-labelledby do consumidor", () => {
    render(
      <Card title="Itens" aria-labelledby="externo" data-testid="raiz">
        conteúdo
      </Card>,
    );
    expect(screen.getByTestId("raiz")).toHaveAttribute("aria-labelledby", "externo");
  });

  it("color pinta a superfície pelo vocabulário, com a cor livre na variável", () => {
    render(
      <Card variant="flat" color="hsl(250 38% 24%)" title="Nº 1" data-testid="raiz">
        destaque
      </Card>,
    );
    const root = screen.getByTestId("raiz");
    expect(root).toHaveAttribute("data-color", "hsl(250 38% 24%)");
    expect(root).toHaveClass("bg-(--kit-color)");
    expect(root).not.toHaveClass("bg-card");
    expect(root.style.getPropertyValue("--kit-color")).toBe("hsl(250 38% 24%)");
  });

  it("cor livre no tonal tinge a folha e deixa o texto o do cartão", () => {
    render(
      <Card variant="tonal" color="hsl(250 38% 24%)" title="Nº 1" data-testid="raiz">
        destaque
      </Card>,
    );
    const root = screen.getByTestId("raiz");
    expect(root).toHaveClass("text-card-foreground");
    expect(root).not.toHaveClass("text-(--kit-color)");
  });

  it("align center centra o conteúdo e põe o cabeçalho em coluna", () => {
    render(
      <Card
        align="center"
        title="Ana Souza"
        subtitle="Cliente desde 2021"
        headerActions={<button type="button">Seguir</button>}
        data-testid="raiz"
      >
        12 pedidos
      </Card>,
    );
    const root = screen.getByTestId("raiz");
    expect(root).toHaveAttribute("data-align", "center");
    expect(root).toHaveClass("text-center");
    const header = screen.getByText("Ana Souza").closest("div.flex-col")!.parentElement!;
    expect(header).toHaveClass("items-center");
    expect(header).not.toHaveClass("sm:flex-row");
  });

  it("repassa props nativas à raiz", () => {
    render(<Card data-testid="raiz">conteúdo</Card>);
    expect(screen.getByTestId("raiz")).toHaveTextContent("conteúdo");
  });
});

describe("Card clicável e carregando", () => {
  it("href vira um link só, nomeado pelo título", () => {
    render(
      <Card title="Caneca de cerâmica 350 ml" subtitle="R$ 39,90" href="/produtos/caneca">
        Cerâmica terracota, vai ao micro-ondas.
      </Card>,
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Caneca de cerâmica 350 ml");
    expect(links[0]).toHaveAttribute("href", "/produtos/caneca");
  });

  it("o link do cartão sai do linkRenderer do KitProvider", () => {
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a href={href} data-router="1" {...props}>
            {children}
          </a>
        )}
      >
        <Card title="Caneca de cerâmica 350 ml" href="/produtos/caneca">
          Cerâmica terracota.
        </Card>
      </KitProvider>,
    );
    const link = screen.getByRole("link", { name: "Caneca de cerâmica 350 ml" });
    expect(link).toHaveAttribute("data-router", "1");
    expect(link).toHaveAttribute("href", "/produtos/caneca");
  });

  // O empilhamento (ação acima do link esticado) é de layout: a story `Clicavel`
  // o mede com `elementFromPoint`. Aqui, só que as ações não entram no link.
  it("com href, as ações ficam fora do link", () => {
    render(
      <Card
        title="Caneca de cerâmica 350 ml"
        href="/produtos/caneca"
        headerActions={<button type="button">Favoritar</button>}
        actions={<button type="button">Adicionar</button>}
      >
        conteúdo
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Caneca de cerâmica 350 ml" });
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(link).not.toContainElement(screen.getByRole("button", { name: "Adicionar" }));
    expect(link).not.toContainElement(screen.getByRole("button", { name: "Favoritar" }));
  });

  it("slotProps.progress chega à barra do loading, com o padrão do kit por baixo", () => {
    render(
      <Card
        title="Entregas de hoje"
        loading
        slotProps={{ progress: { className: "slot-bar", classNames: { track: "slot-track" } } }}
      >
        42
      </Card>,
    );

    const bar = screen.getByRole("progressbar", { name: "Carregando" });
    expect(bar).toHaveClass("slot-bar", "gap-0");
    expect(bar.querySelector("[data-slot=progress-track]")).toHaveClass(
      "slot-track",
      "rounded-none",
    );
  });

  it("loading marca aria-busy e expõe a barra nomeada", () => {
    const { rerender } = render(
      <Card title="Entregas de hoje" data-testid="raiz" loading>
        42
      </Card>,
    );
    expect(screen.getByTestId("raiz")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("progressbar", { name: "Carregando" })).toBeInTheDocument();

    rerender(
      <Card title="Entregas de hoje" data-testid="raiz">
        42
      </Card>,
    );
    expect(screen.getByTestId("raiz")).not.toHaveAttribute("aria-busy");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("onClick vira um botão só, nomeado pelo título, que age no cartão inteiro", async () => {
    const onClick = vi.fn();
    render(
      <Card title="Pedido 1042" subtitle="3 itens" onClick={onClick} data-testid="raiz">
        Entrega na terça.
      </Card>,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveAccessibleName("Pedido 1042");
    await userEvent.click(buttons[0]!);
    expect(onClick).toHaveBeenCalledTimes(1);
    // O botão se estica sobre o cartão: o clique fora do texto também chega a ele.
    expect(buttons[0]).toHaveClass("after:absolute", "after:inset-0");
  });

  it("href e onClick juntos: vale o href, com aviso em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Card title="Pedido 1042" href="/pedidos/1042" onClick={() => {}} />);
    expect(screen.getByRole("link", { name: "Pedido 1042" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`href` e `onClick` juntos"));
    error.mockRestore();
  });

  it("href sem title avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Card href="/produtos/caneca">conteúdo</Card>);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`href` sem `title`"));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    error.mockRestore();
  });
});

describe("Card com slots e layout", () => {
  it("o slot title troca o texto e o link do cartão continua nomeado por ele", () => {
    render(
      <Card
        title="Caneca de cerâmica"
        href="/produtos/caneca"
        slots={{ title: ({ title }) => <>Produto: {title}</> }}
      />,
    );
    const link = screen.getByRole("link", { name: "Produto: Caneca de cerâmica" });
    expect(link).toHaveAttribute("href", "/produtos/caneca");
  });

  it("o slot header desenha o cabeçalho sem title, e null o tira", () => {
    const { rerender } = render(<Card slots={{ header: <span>Resumo do pedido</span> }} />);
    expect(screen.getByText("Resumo do pedido")).toBeInTheDocument();

    rerender(<Card title="Pedido 2026-0457" subtitle="Mercado Central" slots={{ header: null }} />);
    expect(screen.queryByText("Pedido 2026-0457")).not.toBeInTheDocument();
    expect(screen.queryByText("Mercado Central")).not.toBeInTheDocument();
  });

  it("o slot actions embrulha o rodapé padrão, desenha sem actions e null o tira", () => {
    const { rerender } = render(
      <Card
        title="Fatura 0457"
        actions={<button type="button">Pagar</button>}
        slots={{
          actions: ({ actions }, renderDefault) => (
            <>
              <span>{actions ? "Com ações" : "Sem ações"}</span>
              {renderDefault()}
            </>
          ),
        }}
      />,
    );
    expect(screen.getByText("Com ações")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pagar" })).toBeInTheDocument();

    rerender(<Card title="Fatura 0457" slots={{ actions: <button type="button">Ver</button> }} />);
    expect(screen.getByRole("button", { name: "Ver" })).toBeInTheDocument();

    rerender(
      <Card
        title="Fatura 0457"
        actions={<button type="button">Pagar</button>}
        slots={{ actions: null }}
      />,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("os slots dos padrões (chave Card) valem, e o da instância vence", () => {
    const defaults = {
      Card: { slots: { body: <p>Sem itens</p>, media: <span>Sem foto</span> } },
    };
    render(
      <KitDefaults value={defaults}>
        <Card title="Pedido A">itens de A</Card>
        <Card title="Pedido B" slots={{ body: ({ children }) => <p>Lista: {children}</p> }}>
          itens de B
        </Card>
      </KitDefaults>,
    );
    expect(screen.queryByText("itens de A")).not.toBeInTheDocument();
    expect(screen.getByText("Lista: itens de B")).toBeInTheDocument();
    expect(screen.getAllByText("Sem foto")).toHaveLength(2);
  });

  it("data-layout diz o layout em vigor, vertical por padrão", () => {
    render(
      <>
        <Card title="Pedido A" data-testid="a" />
        <Card title="Pedido B" data-testid="b" layout="horizontal" />
      </>,
    );
    expect(screen.getByTestId("a")).toHaveAttribute("data-layout", "vertical");
    expect(screen.getByTestId("b")).toHaveAttribute("data-layout", "horizontal");
  });
});

describe("Card horizontal e a ordem de Tab", () => {
  it("no horizontal, o Tab segue a ordem visual: mídia, corpo e ações", () => {
    render(
      <Card
        layout="horizontal"
        title="Pedido 1042"
        media={<img src="/pedido.png" alt="Foto do pedido" />}
        actions={
          <>
            <button type="button">Ver detalhes</button>
            <button type="button">Aprovar</button>
          </>
        }
      >
        <a href="/clientes/12">Cliente 12</a>
      </Card>,
    );
    const media = screen.getByRole("img", { name: "Foto do pedido" });
    const body = screen.getByRole("link", { name: "Cliente 12" });
    const details = screen.getByRole("button", { name: "Ver detalhes" });
    const approve = screen.getByRole("button", { name: "Aprovar" });
    const before = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(before(media, body)).toBe(true);
    expect(before(body, details)).toBe(true);
    // A ação principal é a última, como na tela.
    expect(before(details, approve)).toBe(true);
  });
});
