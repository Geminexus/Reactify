import { createRef, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { matchesWidth, stubMatchMedia } from "../../../test/match-media";
import { Tabs, type TabConfig, type TabsProps } from "./tabs";

/**
 * O jsdom não faz layout: as medidas da lista (largura visível, largura do
 * conteúdo e posição da rolagem) entram por dublê dos getters do elemento.
 */
function stubListMetrics({
  clientWidth,
  scrollWidth,
  scrollLeft = 0,
}: {
  clientWidth: number;
  scrollWidth: number;
  scrollLeft?: number;
}) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
  return vi.spyOn(HTMLElement.prototype, "scrollLeft", "get").mockReturnValue(scrollLeft);
}

// O jsdom não implementa a rolagem programática: os testes que a observam
// trocam os métodos, e eles voltam ao original depois.
const originalScrollBy = HTMLElement.prototype.scrollBy;
const originalScrollIntoView = Element.prototype.scrollIntoView;

afterEach(() => {
  HTMLElement.prototype.scrollBy = originalScrollBy;
  Element.prototype.scrollIntoView = originalScrollIntoView;
  vi.restoreAllMocks();
});

const orderTabs: TabConfig[] = [
  { value: "summary", label: "Resumo" },
  { value: "items", label: "Itens", count: 1284 },
  { value: "payment", label: "Pagamento" },
  { value: "shipping", label: "Entrega" },
  { value: "history", label: "Histórico" },
];

describe("Tabs", () => {
  it("com a lista maior que o contêiner, mostra só o botão de próximas abas no início", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.getByRole("button", { name: "Próximas abas" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Abas anteriores" })).not.toBeInTheDocument();
  });

  it("sem estouro, não mostra botões de rolar", () => {
    stubListMetrics({ clientWidth: 800, scrollWidth: 800 });
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.queryByRole("button", { name: "Próximas abas" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Abas anteriores" })).not.toBeInTheDocument();
  });

  it("abas novas que passam a não caber fazem o botão de próximas aparecer", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 390 });
    const { rerender } = render(<Tabs label="Seções do pedido" tabs={orderTabs.slice(0, 2)} />);
    expect(screen.queryByRole("button", { name: "Próximas abas" })).not.toBeInTheDocument();

    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(800);
    rerender(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.getByRole("button", { name: "Próximas abas" })).toBeInTheDocument();
  });

  it("rolada até o fim, troca o botão de próximas pelo de anteriores", () => {
    const scrollLeft = stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    scrollLeft.mockReturnValue(410);
    fireEvent.scroll(screen.getByRole("tablist", { name: "Seções do pedido" }));

    expect(screen.getByRole("button", { name: "Abas anteriores" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Próximas abas" })).not.toBeInTheDocument();
  });

  it("o botão de próximas abas rola a lista para a frente", async () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    await user.click(screen.getByRole("button", { name: "Próximas abas" }));

    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: expect.any(Number) }));
    expect(scrollBy.mock.calls[0][0].left).toBeGreaterThan(0);
  });

  // Abas de 100px lado a lado numa lista de 0 a 390 (em RTL, a partir da
  // direita): "Entrega", a quarta (300 a 400), é a primeira cortada no fim.
  function stubTabRects({ rtl = false } = {}) {
    const real = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
      const style = real(element, pseudo);
      return new Proxy(style, {
        get: (target, key) => (key === "direction" && rtl ? "rtl" : Reflect.get(target, key)),
      });
    });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const tabs = [...(this.parentElement?.querySelectorAll('[role="tab"]') ?? [])];
      const index = tabs.indexOf(this);
      const [left, right] =
        this.getAttribute("role") === "tablist"
          ? [0, 390]
          : rtl
            ? [390 - 100 * (index + 1), 390 - 100 * index]
            : [100 * index, 100 * (index + 1)];
      return DOMRect.fromRect({ x: left, y: 0, width: right - left, height: 0 });
    });
  }

  it("o passo das setas leva a primeira aba cortada à outra ponta, não 80% da largura", async () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 500 });
    stubTabRects();
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    await user.click(screen.getByRole("button", { name: "Próximas abas" }));

    expect(scrollBy).toHaveBeenLastCalledWith({ left: 300 });
  });

  it("em RTL, o passo de próximas abas rola para a esquerda", async () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 500 });
    stubTabRects({ rtl: true });
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    await user.click(screen.getByRole("button", { name: "Próximas abas" }));

    expect(scrollBy).toHaveBeenLastCalledWith({ left: -300 });
  });

  it("o contador, formatado, entra no nome acessível da aba", () => {
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(screen.getByRole("tab", { name: "Itens, 1.284" })).toBeInTheDocument();
  });

  it("traz a aba ativa para a vista rolando só a lista, sem scrollIntoView", async () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    // Lista de 0 a 390; "Histórico" começa depois da borda direita.
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const isHistory = this.getAttribute("role") === "tab" && this.textContent === "Histórico";
      const [left, right] =
        this.getAttribute("role") === "tablist" ? [0, 390] : isHistory ? [500, 600] : [0, 100];
      return {
        left,
        right,
        top: 0,
        bottom: 0,
        width: right - left,
        height: 0,
        x: left,
        y: 0,
        toJSON() {},
      };
    });
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    await user.click(screen.getByRole("tab", { name: "Histórico" }));

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 210 });
    expect(scrollBy.mock.contexts.at(-1)).toBe(
      screen.getByRole("tablist", { name: "Seções do pedido" }),
    );
  });

  it("a margem vem do scroll-padding-inline-end computado da lista", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    const real = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
      const style = real(element, pseudo);
      return new Proxy(style, {
        get: (target, key) =>
          key === "scrollPaddingInlineEnd" ? "24px" : Reflect.get(target, key),
      });
    });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const selected = this.getAttribute("aria-selected") === "true";
      const [left, right] =
        this.getAttribute("role") === "tablist" ? [0, 390] : selected ? [500, 600] : [0, 100];
      return {
        left,
        right,
        top: 0,
        bottom: 0,
        width: right - left,
        height: 0,
        x: left,
        y: 0,
        toJSON() {},
      };
    });

    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(scrollBy).toHaveBeenCalledWith({ left: 234, behavior: "instant" });
  });

  it("revela a aba ativa na montagem, sem scrollIntoView", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const selected = this.getAttribute("aria-selected") === "true";
      const [left, right] =
        this.getAttribute("role") === "tablist" ? [0, 390] : selected ? [500, 600] : [0, 100];
      return {
        left,
        right,
        top: 0,
        bottom: 0,
        width: right - left,
        height: 0,
        x: left,
        y: 0,
        toJSON() {},
      };
    });

    render(<Tabs label="Seções do pedido" tabs={orderTabs} />);

    expect(scrollIntoView).not.toHaveBeenCalled();
    // Na montagem, sem animar: a página não abre com a lista deslizando.
    expect(scrollBy).toHaveBeenCalledWith({ left: 210, behavior: "instant" });
  });
});

describe("Tabs aba ativa", () => {
  it("com a primeira aba desabilitada, a primeira habilitada começa ativa", () => {
    render(
      <Tabs
        label="Seções do pedido"
        tabs={[
          { value: "summary", label: "Resumo", disabled: true },
          { value: "items", label: "Itens" },
        ]}
      />,
    );

    expect(screen.getByRole("tab", { name: "Itens" })).toHaveAttribute("aria-selected", "true");
  });

  it("defaultValue abre na aba pedida e a pessoa segue podendo trocar", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    render(<Tabs label="Seções do pedido" tabs={orderTabs} defaultValue="payment" />);
    expect(screen.getByRole("tab", { name: "Pagamento" })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("tab", { name: "Entrega" }));

    expect(screen.getByRole("tab", { name: "Entrega" })).toHaveAttribute("aria-selected", "true");
  });

  it("defaultValue de aba desabilitada ou inexistente avisa e cai na primeira habilitada", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Tabs
        label="Seções do pedido"
        defaultValue="no-such-tab"
        tabs={[
          { value: "summary", label: "Resumo", disabled: true },
          { value: "items", label: "Itens" },
        ]}
      />,
    );

    expect(screen.getByRole("tab", { name: "Itens" })).toHaveAttribute("aria-selected", "true");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Tabs.defaultValue"));
  });
});

const linkTabs: TabConfig[] = [
  { value: "summary", label: "Resumo", href: "/pedidos/42", exact: true },
  { value: "items", label: "Itens", href: "/pedidos/42/itens" },
  { value: "payment", label: "Pagamento", href: "/pedidos/42/pagamento" },
];

describe("Tabs com href", () => {
  it("ativa a aba pela rota do KitProvider", () => {
    Element.prototype.scrollIntoView = vi.fn();
    const { rerender } = render(
      <KitProvider currentPath="/pedidos/42/itens">
        <Tabs label="Seções do pedido" tabs={linkTabs} />
      </KitProvider>,
    );
    expect(screen.getByRole("tab", { name: "Itens" })).toHaveAttribute("aria-selected", "true");

    rerender(
      <KitProvider currentPath="/pedidos/42">
        <Tabs label="Seções do pedido" tabs={linkTabs} />
      </KitProvider>,
    );
    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveAttribute("aria-selected", "true");
  });

  it("com a rota numa aba que não é a primeira, clicar na primeira avisa onValueChange", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <KitProvider
        currentPath="/pedidos/42/itens"
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              props.onClick?.(event);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tabs label="Seções do pedido" tabs={linkTabs} onValueChange={onValueChange} />
      </KitProvider>,
    );

    await user.click(screen.getByRole("tab", { name: "Resumo" }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("summary");
  });

  it("value controlado vence a rota", () => {
    render(
      <KitProvider currentPath="/pedidos/42/itens">
        <Tabs label="Seções do pedido" tabs={linkTabs} value="payment" />
      </KitProvider>,
    );

    expect(screen.getByRole("tab", { name: "Pagamento" })).toHaveAttribute("aria-selected", "true");
  });

  it("sem currentPath, clicar troca a aba e desenha o link pelo linkRenderer", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const linkRenderer = vi.fn((href: string, children: ReactNode, props: LinkRenderProps) => (
      <a
        href={href}
        data-router="1"
        {...props}
        onClick={(event) => {
          event.preventDefault();
          props.onClick?.(event);
        }}
      >
        {children}
      </a>
    ));
    render(
      <KitProvider linkRenderer={linkRenderer}>
        <Tabs label="Seções do pedido" tabs={linkTabs} onValueChange={onValueChange} />
      </KitProvider>,
    );

    expect(linkRenderer).toHaveBeenCalledWith(
      "/pedidos/42/itens",
      expect.anything(),
      expect.anything(),
    );
    const items = screen.getByRole("tab", { name: "Itens" });
    expect(items).toHaveAttribute("href", "/pedidos/42/itens");
    expect(items).toHaveAttribute("data-router", "1");

    await user.click(items);

    expect(items).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenCalledWith("items");
  });

  it("no teclado, as setas percorrem as abas com link e Enter ou Espaço escolhem a aba", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              props.onClick?.(event);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tabs label="Seções do pedido" tabs={linkTabs} onValueChange={onValueChange} />
      </KitProvider>,
    );

    await user.tab();
    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    const items = screen.getByRole("tab", { name: "Itens" });
    expect(items).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(items).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("items");

    // Espaço ativa a aba como em qualquer aba; num `<a>` tratado como botão
    // nativo, o navegador não faz nada com ele.
    await user.keyboard("{ArrowRight}");
    const payment = screen.getByRole("tab", { name: "Pagamento" });
    expect(payment).toHaveFocus();
    await user.keyboard(" ");
    expect(payment).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("payment");
  });
});

const formTabs: TabConfig[] = [
  {
    value: "customer",
    label: "Cliente",
    content: <input aria-label="Nome do cliente" />,
  },
  { value: "items", label: "Itens", content: <p>Lista de itens</p> },
  { value: "notes", label: "Observações", content: <p>Notas da entrega</p> },
];

describe("Tabs painéis montados", () => {
  it("aba com href não mantém o painel ao sair: ela segue a rota", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              props.onClick?.(event);
            }}
          >
            {children}
          </a>
        )}
      >
        <Tabs
          label="Cadastro do pedido"
          tabs={[
            {
              value: "customer",
              label: "Cliente",
              href: "/pedidos/42",
              content: <input aria-label="Nome do cliente" />,
            },
            { value: "items", label: "Itens", href: "/pedidos/42/itens", content: <p>Itens</p> },
          ]}
        />
      </KitProvider>,
    );

    await user.type(screen.getByRole("textbox", { name: "Nome do cliente" }), "Mercado Central");
    await user.click(screen.getByRole("tab", { name: "Itens" }));

    expect(screen.queryByRole("textbox", { name: "Nome do cliente", hidden: true })).toBeNull();
  });

  it("o painel visitado mantém o que foi digitado", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} />);

    await user.type(screen.getByRole("textbox", { name: "Nome do cliente" }), "Mercado Central");
    await user.click(screen.getByRole("tab", { name: "Itens" }));
    await user.click(screen.getByRole("tab", { name: "Cliente" }));

    expect(screen.getByRole("textbox", { name: "Nome do cliente" })).toHaveValue("Mercado Central");
  });

  it("o painel nunca visitado não monta", () => {
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} />);

    expect(screen.queryByText("Notas da entrega")).not.toBeInTheDocument();
  });

  it("keepMounted false desmonta o inativo", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} keepMounted={false} />);

    await user.type(screen.getByRole("textbox", { name: "Nome do cliente" }), "Mercado Central");
    await user.click(screen.getByRole("tab", { name: "Itens" }));

    expect(screen.queryByRole("textbox", { name: "Nome do cliente" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Cliente" }));
    expect(screen.getByRole("textbox", { name: "Nome do cliente" })).toHaveValue("");
  });

  it("keepMounted true monta todos os painéis desde o início", () => {
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} keepMounted />);

    expect(screen.getByText("Notas da entrega")).not.toBeVisible();
  });
});

/**
 * Troca o `ResizeObserver` (o do setup não avisa nada) por um que o teste
 * dispara: cada chamada avisa todos os elementos observados com a largura dada.
 */
function stubResizeObserver() {
  const observers: Array<{ callback: ResizeObserverCallback; targets: Element[] }> = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private entry: { callback: ResizeObserverCallback; targets: Element[] };
      constructor(callback: ResizeObserverCallback) {
        this.entry = { callback, targets: [] };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.targets.push(target);
      }
      unobserve() {}
      disconnect() {
        this.entry.targets = [];
      }
    },
  );
  return (width: number) => {
    for (const { callback, targets } of observers) {
      const entries = targets.map(
        (target) => ({ target, contentRect: new DOMRect(0, 0, width, 40) }) as ResizeObserverEntry,
      );
      act(() => callback(entries, {} as ResizeObserver));
    }
  };
}

describe("Tabs direção e slots", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("direction vertical num contêiner largo, mesmo em tela estreita, fica na vertical e as setas de cima e de baixo andam", async () => {
    stubMatchMedia((query) => matchesWidth(query, 390));
    const resize = stubResizeObserver();
    const user = userEvent.setup();
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} direction="vertical" />);
    resize(1024);

    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Itens" })).toHaveFocus();
  });

  it("direction vertical num contêiner abaixo de md volta à horizontal, mesmo em tela larga", () => {
    stubMatchMedia((query) => matchesWidth(query, 1440));
    const resize = stubResizeObserver();
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} direction="vertical" />);
    resize(360);

    expect(screen.getByRole("tablist")).not.toHaveAttribute("aria-orientation", "vertical");
  });

  it("direction por breakpoint troca a orientação e as setas quando a tela cruza o breakpoint", async () => {
    const setScreen = stubMatchMedia((query) => matchesWidth(query, 900));
    const resize = stubResizeObserver();
    const user = userEvent.setup();
    render(
      <Tabs
        label="Cadastro do pedido"
        tabs={formTabs}
        direction={{ base: "horizontal", lg: "vertical" }}
      />,
    );
    resize(1200);
    expect(screen.getByRole("tablist")).not.toHaveAttribute("aria-orientation", "vertical");

    act(() => setScreen((query) => matchesWidth(query, 1280)));
    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Itens" })).toHaveFocus();
  });

  it("direction por breakpoint que só pede a vertical abaixo de md avisa em dev; a partir de md, não", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Tabs
        label="Cadastro do pedido"
        tabs={formTabs}
        direction={{ base: "horizontal", lg: "vertical" }}
      />,
    );
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining("Tabs.direction"));

    render(
      <Tabs
        label="Cadastro do pedido"
        tabs={formTabs}
        direction={{ base: "vertical", md: "horizontal" }}
      />,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Tabs.direction"));
    error.mockRestore();
  });

  it("align com grow avisa em desenvolvimento que não tem efeito; na vertical, não", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Tabs label="Visões" tabs={formTabs} align="end" direction="vertical" />);
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining("Tabs.align"));

    render(<Tabs label="Cadastro do pedido" tabs={formTabs} align="center" grow />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Tabs.align"));
    error.mockRestore();
  });

  it("slots.tab recebe a aba e se está ativa, e embrulha o conteúdo padrão", () => {
    const tab = vi.fn(
      (
        { tab: config, active }: { tab: TabConfig; active: boolean },
        renderDefault: () => ReactNode,
      ) => (
        <>
          {renderDefault()}
          {config.value === "notes" && " "}
          {config.value === "notes" && <span>{active ? "ativa" : "Novo"}</span>}
        </>
      ),
    );
    render(<Tabs label="Cadastro do pedido" tabs={formTabs} slots={{ tab }} />);

    expect(tab).toHaveBeenCalledWith({ tab: formTabs[0], active: true }, expect.any(Function));
    expect(screen.getByRole("tab", { name: "Observações Novo" })).toBeInTheDocument();
  });
});

describe("Tabs classNames", () => {
  it("classNames.listFrame chega na moldura que envolve a lista", () => {
    render(<Tabs label="Seções" tabs={orderTabs} classNames={{ listFrame: "moldura-do-app" }} />);
    const frame = screen.getByRole("tablist").closest("[data-slot='tabs-list-frame']");
    expect(frame).toHaveClass("moldura-do-app");
  });

  it("classNames.tab chega em cada aba e defaults.Tabs.classNames.panel no painel ativo", () => {
    render(
      <KitDefaults value={{ Tabs: { classNames: { panel: "custom-panel-defaults" } } }}>
        <Tabs
          label="Seções do pedido"
          tabs={[
            { value: "summary", label: "Resumo", content: "Dados do pedido" },
            { value: "items", label: "Itens", content: "Lista de itens" },
          ]}
          classNames={{ tab: "custom-tab" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveClass("custom-tab");
    expect(screen.getByRole("tab", { name: "Itens" })).toHaveClass("custom-tab");
    expect(screen.getByRole("tabpanel")).toHaveClass("custom-panel-defaults");
  });

  it("classNames.count chega só na contagem e className na raiz", () => {
    render(
      <Tabs
        label="Seções do pedido"
        tabs={[{ value: "items", label: "Itens", count: 12, content: "Lista de itens" }]}
        className="custom-root"
        classNames={{ count: "custom-count", list: "custom-list" }}
      />,
    );

    expect(screen.getByText("12")).toHaveClass("custom-count");
    expect(screen.getByRole("tablist")).toHaveClass("custom-list");
    expect(screen.getByRole("tabpanel").parentElement).toHaveClass("custom-root");
  });
});

describe("Tabs com estado nas classes", () => {
  it("cada parte recebe { orientation, active, disabled } e a troca de aba move a classe", async () => {
    const user = userEvent.setup();
    Element.prototype.scrollIntoView = vi.fn();
    const stateTabs: TabConfig[] = [
      { value: "resumo", label: "Resumo", content: "Resumo do pedido" },
      { value: "faturas", label: "Faturas", disabled: true, content: "Faturas do pedido" },
      { value: "entregas", label: "Entregas", count: 2, content: "Entregas do pedido" },
    ];
    const classNames: TabsProps["classNames"] = {
      list: ({ orientation }) => `lista-${orientation}`,
      tab: ({ active, disabled }) =>
        active ? "aba-ativa" : disabled ? "aba-bloqueada" : "aba-solta",
      count: ({ active }) => (active ? "contagem-ativa" : "contagem-solta"),
      panel: ({ active }) => (active ? "painel-ativo" : undefined),
    };
    render(<Tabs label="Seções do pedido" tabs={stateTabs} classNames={classNames} />);

    expect(screen.getByRole("tablist")).toHaveClass("lista-horizontal");
    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveClass("aba-ativa");
    expect(screen.getByRole("tab", { name: "Faturas" })).toHaveClass("aba-bloqueada");
    expect(screen.getByText("2")).toHaveClass("contagem-solta");
    expect(screen.getByRole("tabpanel")).toHaveClass("painel-ativo");

    await user.click(screen.getByRole("tab", { name: /Entregas/ }));
    expect(screen.getByRole("tab", { name: "Resumo" })).toHaveClass("aba-solta");
    expect(screen.getByRole("tab", { name: /Entregas/ })).toHaveClass("aba-ativa");
    expect(screen.getByText("2")).toHaveClass("contagem-ativa");
    expect(screen.getByRole("tabpanel", { name: /Entregas/ })).toHaveClass("painel-ativo");
  });
});

describe("Tabs com motivo, nó e props nativas", () => {
  const reasonTabs: TabConfig[] = [
    { value: "summary", label: "Resumo" },
    { value: "payment", label: "Pagamento", disabled: "Disponível após a confirmação" },
    { value: "shipping", label: "Entrega" },
  ];

  it("aba com motivo fica nas setas, é descrita pelo motivo e não troca no clique nem no Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Tabs label="Seções" tabs={reasonTabs} onValueChange={onValueChange} />);

    const payment = screen.getByRole("tab", { name: "Pagamento" });
    expect(payment).toHaveAccessibleDescription("Indisponível: Disponível após a confirmação");
    await user.click(payment);
    expect(payment).toHaveAttribute("aria-selected", "false");

    await user.click(screen.getByRole("tab", { name: "Resumo" }));
    await user.keyboard("{ArrowRight}");
    expect(payment).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(payment).toHaveAttribute("aria-selected", "false");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("o motivo abre numa dica ao focar com o teclado, e Espaço também não troca a aba", async () => {
    const user = userEvent.setup();
    render(<Tabs label="Seções" tabs={reasonTabs} />);

    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByText("Disponível após a confirmação")).toBeInTheDocument();
    await user.keyboard(" ");
    expect(screen.getByRole("tab", { name: "Pagamento" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("slotProps.tooltip chega à dica do motivo", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="Seções"
        tabs={reasonTabs}
        slotProps={{ tooltip: { className: "dica-do-app" } }}
      />,
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    const tip = await screen.findByText("Disponível após a confirmação");
    expect(tip.closest(".dica-do-app")).not.toBeNull();
  });

  it("slotProps.scrollButton chega ao botão de rolar", () => {
    stubListMetrics({ clientWidth: 390, scrollWidth: 800 });
    render(
      <Tabs
        label="Seções"
        tabs={orderTabs}
        slotProps={{ scrollButton: { className: "rolar-do-app" } }}
      />,
    );
    expect(screen.getByRole("button", { name: "Próximas abas" })).toHaveClass("rolar-do-app");
  });

  it("aba com motivo e href não navega", () => {
    render(
      <Tabs
        label="Seções"
        tabs={[
          { value: "a", label: "A", href: "/a" },
          { value: "b", label: "B", href: "/b", disabled: "Sem acesso" },
        ]}
      />,
    );
    expect(screen.getByRole("tab", { name: "B" })).not.toHaveAttribute("href");
  });

  it("label em nó com textValue dá o nome acessível e entra no nome com contagem", () => {
    render(
      <Tabs
        label="Seções"
        tabs={[
          { value: "a", label: <b>Itens</b>, textValue: "Itens", count: 3 },
          { value: "b", label: <i>Notas</i>, textValue: "Notas do pedido" },
        ]}
      />,
    );
    expect(screen.getByRole("tab", { name: "Itens, 3" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Notas do pedido" })).toBeInTheDocument();
  });

  it("itemProps chega à aba, soma a classe e encadeia o clique depois do kit", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Tabs
        label="Seções"
        tabs={orderTabs}
        onValueChange={onValueChange}
        itemProps={(tab, state) => ({
          "data-testid": `tab-${tab.value}-${state.active ? "on" : "off"}`,
          className: "app-tab",
          role: "button",
          onClick,
        })}
      />,
    );
    const items = screen.getByTestId("tab-items-off");
    expect(items).toHaveClass("app-tab");
    expect(items).toHaveAttribute("role", "tab");
    await user.click(items);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("items");
  });

  it("o onClick do itemProps roda depois da seleção (onValueChange já chamado)", async () => {
    const user = userEvent.setup();
    const order: string[] = [];
    render(
      <Tabs
        label="Seções"
        tabs={orderTabs}
        onValueChange={(value) => order.push(`value:${value}`)}
        itemProps={(tab) => ({ onClick: () => order.push(`click:${tab.value}`) })}
      />,
    );
    await user.click(screen.getByRole("tab", { name: /Itens/ }));
    expect(order).toEqual(["value:items", "click:items"]);
  });

  it("props nativas e ref chegam à raiz", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Tabs label="Seções" tabs={orderTabs} id="abas" data-testid="raiz" ref={ref} />);
    expect(screen.getByTestId("raiz")).toHaveAttribute("id", "abas");
    expect(ref.current).toBe(screen.getByTestId("raiz"));
  });
});

describe("Tabs: slot end e color", () => {
  it("slots.end fica na faixa, depois das abas, e recebe a aba ativa", async () => {
    render(
      <Tabs
        label="Pedido"
        tabs={orderTabs}
        slots={{ end: ({ value }) => <span>Ordem de {value}</span> }}
      />,
    );
    const end = screen.getByText(`Ordem de ${orderTabs[0].value}`);
    expect(end.closest("[data-slot=tabs-list-frame]")).not.toBeNull();
    expect(screen.getByRole("tablist").contains(end)).toBe(false);

    await userEvent.click(screen.getByRole("tab", { name: "Pagamento" }));
    expect(screen.getByText("Ordem de payment")).toBeInTheDocument();
  });

  it("color pinta só a aba ativa; neutral mantém o desenho sem cor", () => {
    const { rerender } = render(
      <Tabs label="Pedido" tabs={orderTabs} variant="pill" color="success" />,
    );
    const [first, second] = screen.getAllByRole("tab");
    expect(first).toHaveClass("data-active:text-state-success-solid-foreground");
    expect(second).not.toHaveClass("data-active:text-state-success-solid-foreground");

    rerender(<Tabs label="Pedido" tabs={orderTabs} variant="pill" color="neutral" />);
    expect(screen.getAllByRole("tab")[0].className).not.toMatch(/data-active:text-state/);
  });

  it("sem color, a aba ativa usa o primary (o padrão do kit)", () => {
    render(<Tabs label="Pedido" tabs={orderTabs} />);
    expect(screen.getAllByRole("tab")[0]).toHaveClass("data-active:text-primary-outline");
  });
});
