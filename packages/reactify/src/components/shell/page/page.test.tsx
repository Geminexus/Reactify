import type { ReactNode } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Page } from "./page";
import { KitDefaults } from "../../../lib/kit-defaults";
import { stubIntersectionObserver } from "../../../test/intersection-observer";
import { stubMatchMedia } from "../../../test/match-media";
import { AppShell } from "../app-shell/app-shell";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// A barra de ações mede `width` px (o `ResizeObserver` falso responde já).
function stubBarWidth(width: number) {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) {
        this.callback(
          [{ target, contentRect: { width } } as unknown as ResizeObserverEntry],
          this as unknown as ResizeObserver,
        );
      }
      unobserve() {}
      disconnect() {}
    },
  );
}

function renderPage(saveBar: { dirty: boolean; saving?: boolean }) {
  const onSave = vi.fn();
  const onDiscard = vi.fn();
  const view = render(
    <Page title="Política de frete" saveBar={{ ...saveBar, onSave, onDiscard }}>
      <p>Regras de frete grátis</p>
    </Page>,
  );
  return { ...view, onSave, onDiscard };
}

describe("Page — cabeçalho componível", () => {
  it("sem título nem nada de cabeçalho, não há header e o conteúdo é o primeiro filho", () => {
    const { container } = render(
      <Page>
        <p>Só conteúdo</p>
      </Page>,
    );

    expect(container.querySelector("header")).toBeNull();
    const root = container.querySelector("[data-slot='page']");
    expect(root?.firstElementChild).toHaveTextContent("Só conteúdo");
  });

  it("breadcrumbsPlacement controla se a trilha vem antes ou depois do título", () => {
    const breadcrumbs = <nav aria-label="Trilha">Pedidos</nav>;
    const { rerender } = render(
      <Page title="Pedido 1042" breadcrumbs={breadcrumbs} breadcrumbsPlacement="top" />,
    );
    const order = () => {
      const trail = screen.getByRole("navigation", { name: "Trilha" });
      const heading = screen.getByRole("heading", { name: "Pedido 1042" });
      return trail.compareDocumentPosition(heading);
    };
    // O título vem depois da trilha.
    expect(order() & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    rerender(<Page title="Pedido 1042" breadcrumbs={breadcrumbs} breadcrumbsPlacement="bottom" />);
    expect(order() & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });

  it("slots.title em função embrulha o padrão e o h1 segue com o título", () => {
    render(
      <Page
        title="Pedido 1042"
        slots={{
          title: ({ title }, renderDefault) => (
            <div data-testid="wrap" data-title={String(title)}>
              {renderDefault()}
            </div>
          ),
        }}
      />,
    );

    const wrap = screen.getByTestId("wrap");
    expect(wrap).toHaveAttribute("data-title", "Pedido 1042");
    expect(within(wrap).getByRole("heading", { level: 1, name: "Pedido 1042" })).toBeVisible();
  });

  it("header (nome antigo) ainda vale e avisa uma vez", async () => {
    // Módulo novo: o aviso único não depende de outro teste já ter avisado.
    vi.resetModules();
    const { Page: FreshPage } = await import("./page");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container, rerender } = render(<FreshPage title="Pedido 1042" header="surface" />);
    expect(container.querySelector("header")).toHaveAttribute("data-header-variant", "surface");
    rerender(<FreshPage title="Pedido 1042" header="surface" />);

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("Page: `header` foi renomeada para `headerVariant`.");
  });

  it("headerVariant vence header", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Page title="Pedido 1042" header="surface" headerVariant="plain" />,
    );
    expect(container.querySelector("header")).toHaveAttribute("data-header-variant", "plain");
  });

  it("a instância vence o KitDefaults, nos dois nomes", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container, rerender } = render(
      <KitDefaults value={{ Page: { headerVariant: "surface" } }}>
        <Page title="Pedido 1042" header="plain" />
      </KitDefaults>,
    );
    const variant = () => container.querySelector("header")?.getAttribute("data-header-variant");
    expect(variant()).toBe("plain");

    rerender(
      <KitDefaults value={{ Page: { headerVariant: "surface" } }}>
        <Page title="Pedido 1042" headerVariant="plain" />
      </KitDefaults>,
    );
    expect(variant()).toBe("plain");

    rerender(
      <KitDefaults value={{ Page: { headerVariant: "surface" } }}>
        <Page title="Pedido 1042" />
      </KitDefaults>,
    );
    expect(variant()).toBe("surface");
  });

  it("KitDefaults Page.width vale para a Page sem width", () => {
    const { rerender, container } = render(
      <KitDefaults value={{ Page: { width: "narrow" } }}>
        <Page title="Ajustes" />
      </KitDefaults>,
    );
    const root = () => container.querySelector("[data-slot='page']");
    expect(root()).toHaveAttribute("data-width", "narrow");

    rerender(
      <KitDefaults value={{ Page: { width: "narrow" } }}>
        <Page title="Ajustes" width="contained" />
      </KitDefaults>,
    );
    expect(root()).toHaveAttribute("data-width", "contained");
  });
});

describe("Page — ações do cabeçalho", () => {
  it("sem layout (jsdom), a ação secundária fica à vista, fora do Mais ações", () => {
    render(
      <Page
        title="Pedido 4521"
        primaryAction={{ id: "invoice", label: "Faturar pedido", onSelect: () => {} }}
        actions={[{ id: "export", label: "Exportar", onSelect: () => {} }]}
      />,
    );

    expect(screen.getByRole("button", { name: "Exportar" })).toBeInTheDocument();
  });

  it("na linha do título a barra não recolhe pela largura; abaixo, recolhe", () => {
    // A barra mede 300 px (abaixo dos 360 do padrão do `overflowBelow`).
    stubBarWidth(300);
    const props = {
      title: "Pedido 4521",
      primaryAction: { id: "invoice", label: "Faturar pedido", onSelect: () => {} },
      actions: [{ id: "export", label: "Exportar", onSelect: () => {} }],
    };
    const bar = () => document.querySelector("[data-slot='action-bar']");
    const { rerender } = render(<Page {...props} />);
    expect(bar()).toHaveAttribute("data-overflow", "none");

    rerender(<Page {...props} actionsPlacement="below" />);
    expect(bar()).toHaveAttribute("data-overflow", "collapsed");
  });

  it("no celular, ao lado do título a barra ocupa a linha e recolhe como sempre", () => {
    stubMatchMedia(false);
    stubBarWidth(300);
    render(
      <Page
        title="Pedido 4521"
        primaryAction={{ id: "invoice", label: "Faturar pedido", onSelect: () => {} }}
        actions={[{ id: "export", label: "Exportar", onSelect: () => {} }]}
      />,
    );
    expect(document.querySelector("[data-slot='action-bar']")).toHaveAttribute(
      "data-overflow",
      "collapsed",
    );
  });
});

describe("Page — título e fio do cabeçalho", () => {
  it("o h1 usa o papel display; o título rebaixado, o heading", () => {
    const { rerender } = render(<Page title="Pedidos" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-display");

    rerender(<Page title="Pedidos" headingLevel={2} />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveClass("text-heading");
    expect(heading).not.toHaveClass("text-display");
  });

  it("divider none tira o fio do cabeçalho plain", () => {
    const header = () => document.querySelector("[data-slot='page-header']");
    const { rerender } = render(<Page title="Pedidos" />);
    expect(header()).toHaveClass("border-b");

    rerender(<Page title="Pedidos" divider="none" />);
    expect(header()).not.toHaveClass("border-b");
  });

  it("KitDefaults Page.divider vale para a Page sem divider", () => {
    render(
      <KitDefaults value={{ Page: { divider: "none" } }}>
        <Page title="Pedidos" />
      </KitDefaults>,
    );
    expect(document.querySelector("[data-slot='page-header']")).not.toHaveClass("border-b");
  });
});

describe("Page — barra de salvar", () => {
  it("não aparece sem alteração pendente", () => {
    renderPage({ dirty: false });

    expect(screen.queryByRole("button", { name: "Descartar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("aparece com alteração pendente e some quando ela é resolvida", () => {
    const { rerender, onSave, onDiscard } = renderPage({ dirty: true });
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();

    rerender(
      <Page title="Política de frete" saveBar={{ dirty: false, onSave, onDiscard }}>
        <p>Regras de frete grátis</p>
      </Page>,
    );
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("placement top põe a barra antes do conteúdo e bottom depois", () => {
    const view = (placement: "top" | "bottom") => (
      <Page title="Política de frete" saveBar={{ dirty: true, placement, onSave, onDiscard }}>
        <p>Regras de frete grátis</p>
      </Page>
    );
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    const { rerender } = render(view("top"));
    const bar = () => screen.getByRole("region", { name: "Alterações não salvas" });
    const content = () => screen.getByText("Regras de frete grátis");

    expect(
      bar().compareDocumentPosition(content()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    rerender(view("bottom"));
    expect(
      bar().compareDocumentPosition(content()) & Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
  });

  it("KitDefaults SaveBar.placement top, sem placement na instância, põe a barra antes do conteúdo", () => {
    render(
      <KitDefaults value={{ SaveBar: { placement: "top" } }}>
        <Page
          title="Política de frete"
          saveBar={{ dirty: true, onSave: vi.fn(), onDiscard: vi.fn() }}
        >
          <p>Regras de frete grátis</p>
        </Page>
      </KitDefaults>,
    );
    const bar = screen.getByRole("region", { name: "Alterações não salvas" });
    const content = screen.getByText("Regras de frete grátis");

    expect(bar.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("Descartar chama onDiscard e Salvar chama onSave", async () => {
    const user = userEvent.setup();
    const { onSave, onDiscard } = renderPage({ dirty: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("salvando, não deixa descartar nem salvar de novo", async () => {
    const user = userEvent.setup();
    const { onSave, onDiscard } = renderPage({ dirty: true, saving: true });

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    await user.click(screen.getByRole("button", { name: /Salvar|Salvando/ }));
    expect(onDiscard).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("Page — slots.header", () => {
  it("sem title, o slot sozinho monta o cabeçalho", () => {
    const { container } = render(
      <Page slots={{ header: <p>Resumo do estoque</p> }}>
        <p>Produtos</p>
      </Page>,
    );

    const header = container.querySelector("header[data-slot='page-header']");
    expect(header).toHaveTextContent("Resumo do estoque");
  });

  it("renderDefault devolve o cabeçalho padrão, com título e ações", async () => {
    const onSelect = vi.fn();
    render(
      <Page
        title="Pedido 1042"
        primaryAction={{ id: "ship", label: "Despachar", onSelect }}
        slots={{ header: ({ renderDefault }) => <div data-testid="wrap">{renderDefault()}</div> }}
      />,
    );

    const wrap = screen.getByTestId("wrap");
    expect(within(wrap).getByRole("heading", { level: 1, name: "Pedido 1042" })).toBeVisible();
    await userEvent.click(within(wrap).getByRole("button", { name: "Despachar" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("com stickyHeader, o slot fica no invólucro preso e a altura dele vai a --page-header-height", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(72);
    const header = ({ title }: { title?: ReactNode }) => <h1>{title}</h1>;
    const { container, rerender } = render(
      <Page stickyHeader slots={{ header }} title="Clientes" />,
    );

    const wrapper = container.querySelector<HTMLElement>("[data-slot='page-header']");
    expect(wrapper).toContainElement(screen.getByRole("heading", { name: "Clientes" }));
    const root = container.querySelector<HTMLElement>("[data-slot='page']");
    expect(root?.style.getPropertyValue("--page-header-height")).toBe("72px");

    // Sem `stickyHeader`, o cabeçalho rola com a página: a altura sai da conta.
    rerender(<Page slots={{ header }} title="Clientes" />);
    expect(root?.style.getPropertyValue("--page-header-height")).toBe("0px");
  });

  it("stuck vira verdadeiro quando o cabeçalho gruda no topo", () => {
    const { intersect, observing } = stubIntersectionObserver();
    const { container } = render(
      <Page
        stickyHeader
        title="Faturas"
        slots={{ header: ({ title, stuck }) => <h1 data-testid="t">{stuck ? "preso" : title}</h1> }}
      />,
    );
    const header = container.querySelector<HTMLElement>("[data-slot='page-header']")!;
    expect(screen.getByTestId("t")).toHaveTextContent("Faturas");

    // Inteiro à vista, depois cortado em cima pela faixa do topo: preso.
    intersect(header, true);
    const [observer] = observing(header);
    const stuckEntry = {
      target: header,
      isIntersecting: true,
      intersectionRatio: 0.95,
      boundingClientRect: { top: -1 },
      rootBounds: { top: 1 },
    } as unknown as IntersectionObserverEntry;
    act(() => observer!.callback([stuckEntry], {} as IntersectionObserver));

    expect(screen.getByTestId("t")).toHaveTextContent("preso");
    expect(header).toHaveAttribute("data-stuck");
  });
});

describe("Page — slotProps e padrões do cabeçalho", () => {
  it("slotProps.actionBar chega à barra: o itemProps marca cada ação", () => {
    render(
      <Page
        title="Pedido 1042"
        primaryAction={{ id: "ship", label: "Despachar", onSelect: () => {} }}
        slotProps={{
          actionBar: { itemProps: (action) => ({ "data-testid": `acao-${action.id}` }) },
        }}
      />,
    );

    expect(screen.getByTestId("acao-ship")).toHaveAccessibleName("Despachar");
  });

  it("slots.header pelo KitDefaults.Page vale em toda página", () => {
    render(
      <KitDefaults
        value={{
          Page: { slots: { header: ({ title }) => <h1 data-testid="padrao">{title}</h1> } },
        }}
      >
        <Page title="Clientes" />
      </KitDefaults>,
    );

    expect(screen.getByTestId("padrao")).toHaveTextContent("Clientes");
  });

  it("a geometria da casca muda sem o cabeçalho mudar: a faixa do stuck é refeita", () => {
    const setMedia = stubMatchMedia(true);
    const { observing } = stubIntersectionObserver();
    // O `top` computado do cabeçalho: 0 com o `main` rolando, a app bar no documento.
    let top = 0;
    const original = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) =>
      element instanceof HTMLElement && element.dataset.slot === "page-header"
        ? ({ top: `${top}px` } as CSSStyleDeclaration)
        : original(element, pseudo),
    );
    const { container } = render(
      <AppShell scroll="document">
        <Page stickyHeader title="Faturas" />
      </AppShell>,
    );
    const header = container.querySelector<HTMLElement>("[data-slot='page-header']")!;
    const margins = () => observing(header).map((observer) => observer.rootMargin);
    expect(margins()).toEqual(["-1px 0px 0px 0px"]);

    // No celular, o documento rola e o cabeçalho fica abaixo da app bar presa.
    top = 56;
    act(() => setMedia(false));

    expect(margins()).toEqual(["-57px 0px 0px 0px"]);
  });
});
