import { memo, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { enUS } from "react-day-picker/locale";

import { Calendar } from "../primitives/calendar";
import { ScrollArea } from "../primitives/scroll-area";
import { KitProvider, useKit, type LinkRenderer, type LinkRenderProps } from "./kit-provider";
import { useFormat } from "./use-format";
import type { DataState } from "./data-state";
import type { KitMessages } from "./messages";
import { QueryState } from "../components/feedback/query-state/query-state";
import { ActionBar } from "../components/actions/action-bar/action-bar";

const empty = { title: "Nenhum pedido ainda" };

function failed(error: unknown): DataState<string[]> {
  return { status: "error", data: undefined, error, isFetching: false, refetch: vi.fn() };
}

function renderFailed(error: unknown) {
  return (
    <QueryState query={failed(error)} empty={empty}>
      {() => null}
    </QueryState>
  );
}

describe("KitProvider", () => {
  it("sem provider, o botão de tentar de novo usa o texto padrão", () => {
    render(renderFailed(new Error("Failed to fetch")));
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("a mensagem passada ao provider substitui a padrão", () => {
    render(
      <KitProvider messages={{ retry: "Recarregar" }}>
        {renderFailed(new Error("Failed to fetch"))}
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Recarregar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });

  it("mensagem passada como undefined mantém a padrão", () => {
    render(
      <KitProvider messages={{ retry: undefined }}>
        {renderFailed(new Error("Failed to fetch"))}
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("sem provider, a ação com href do ActionBar vira um <a href> comum", () => {
    render(<ActionBar actions={[{ id: "history", label: "Ver pedidos", href: "/orders" }]} />);
    expect(screen.getByRole("link", { name: "Ver pedidos" })).toHaveAttribute("href", "/orders");
  });
});

describe("QueryState com DataState", () => {
  it("erro 403 em objeto simples mostra sem acesso e não oferece tentar de novo", () => {
    render(renderFailed({ status: 403 }));
    expect(screen.getByText(/sem acesso/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });
});

function routerLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a href={href} data-router="" {...props}>
      {children}
    </a>
  );
}

function FormattedTotal() {
  const { formatNumber } = useFormat();
  return <p>total: {formatNumber("integer", 1234)}</p>;
}

function MessagesProbe() {
  const { messages } = useKit();
  return (
    <p>
      {messages.retry} | {messages.cancel}
    </p>
  );
}

describe("KitProvider: o locale escolhe os textos", () => {
  afterEach(() => vi.restoreAllMocks());

  it("locale en-US sem messages mostra o texto do kit em inglês", () => {
    render(<KitProvider locale="en-US">{renderFailed(new Error("Failed to fetch"))}</KitProvider>);
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("mapa por locale usa o do mapa e cai no pt-BR por chave faltante", () => {
    render(
      <KitProvider locale="es-ES" messages={{ "es-ES": { retry: "Reintentar" } }}>
        <MessagesProbe />
      </KitProvider>,
    );
    expect(screen.getByText("Reintentar | Cancelar")).toBeInTheDocument();
  });

  it("mapa com a região do locale cai na chave da língua", () => {
    render(
      <KitProvider locale="en-GB" messages={{ en: { retry: "Have another go" } }}>
        <MessagesProbe />
      </KitProvider>,
    );
    expect(screen.getByText("Have another go | Cancel")).toBeInTheDocument();
  });

  it("objeto parcial com locale vai sobre o embutido do locale", () => {
    render(
      <KitProvider locale="en-US" messages={{ retry: "Reload" }}>
        <MessagesProbe />
      </KitProvider>,
    );
    expect(screen.getByText("Reload | Cancel")).toBeInTheDocument();
  });

  it("locale sem catálogo: textos em pt-BR, calendário na língua e um aviso só", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(
      <KitProvider locale="es-MX">
        <MessagesProbe />
        <Calendar defaultMonth={new Date(2026, 2, 1)} />
      </KitProvider>,
    );
    rerender(
      <KitProvider locale="es-MX">
        <MessagesProbe />
        <Calendar defaultMonth={new Date(2026, 2, 1)} />
      </KitProvider>,
    );
    expect(screen.getByText("Tentar de novo | Cancelar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /marzo/i })).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("o mapa do provider de fora vale no aninhado com outro locale", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitProvider
        locale="pt-BR"
        messages={{ es: { retry: "Reintentar" }, "en-US": { retry: "Reload" } }}
      >
        <KitProvider locale="es-MX">
          <section aria-label="es">
            <MessagesProbe />
          </section>
        </KitProvider>
        <KitProvider locale="en-US">
          <section aria-label="en">
            <MessagesProbe />
          </section>
        </KitProvider>
      </KitProvider>,
    );
    expect(screen.getByLabelText("es")).toHaveTextContent("Reintentar | Cancelar");
    expect(screen.getByLabelText("en")).toHaveTextContent("Reload | Cancel");
    expect(spy).not.toHaveBeenCalled();
  });

  it("messages sem chave de mensagem nem de locale avisa como corrigir", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    // Chave com erro de digitação: o objeto vira um mapa por locale sem locale.
    const typo = { retyr: "Recarregar" } as unknown as Partial<KitMessages>;
    render(
      <KitProvider messages={typo}>
        <MessagesProbe />
      </KitProvider>,
    );
    expect(screen.getByText("Tentar de novo | Cancelar")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(String(spy.mock.calls[0]?.[0])).toContain("retyr");
  });

  it("messages com mensagem e locale misturados avisa que o locale é ignorado", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const mixed = {
      cancel: "Desistir",
      "en-US": { retry: "Reload" },
    } as unknown as Partial<KitMessages>;
    render(
      <KitProvider locale="en-US" messages={mixed}>
        <MessagesProbe />
      </KitProvider>,
    );
    expect(spy).toHaveBeenCalledTimes(1);
    expect(String(spy.mock.calls[0]?.[0])).toContain('"en-US"');
  });

  it("dateLocale do provider vence o locale no calendário", () => {
    render(
      <KitProvider locale="pt-BR" dateLocale={enUS}>
        <Calendar defaultMonth={new Date(2026, 2, 1)} />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: /march/i })).toBeInTheDocument();
  });
});

const countingChildRenders = vi.fn();

// Filho `memo`: só renderiza de novo se o contexto do kit mudar de referência.
const ContextReader = memo(function ContextReader() {
  const { messages } = useKit();
  countingChildRenders();
  return <p>{messages.retry}</p>;
});

describe("KitProvider: contexto estável", () => {
  it("messages, icons e defaults inline e iguais, com linkRenderer estável, não redesenham quem lê o kit", () => {
    countingChildRenders.mockClear();
    const tree = () => (
      <KitProvider
        messages={{ retry: "Recarregar" }}
        icons={{ close: <svg data-testid="close" /> }}
        defaults={{ Button: { variant: "text" } }}
        linkRenderer={routerLink}
        display={{ mobileBreakpoint: "lg" }}
      >
        <ContextReader />
      </KitProvider>
    );
    const { rerender } = render(tree());
    rerender(tree());
    rerender(tree());
    expect(countingChildRenders).toHaveBeenCalledTimes(1);
  });

  it("mapa de messages por locale inline e igual não redesenha quem lê o kit", () => {
    countingChildRenders.mockClear();
    const tree = () => (
      <KitProvider locale="es-ES" messages={{ "es-ES": { retry: "Reintentar" } }}>
        <ContextReader />
      </KitProvider>
    );
    const { rerender } = render(tree());
    rerender(tree());
    expect(countingChildRenders).toHaveBeenCalledTimes(1);
  });

  it("o linkRenderer novo vale já no render seguinte", () => {
    const first: LinkRenderer = (href, children) => <a href={`/a${href}`}>primeiro {children}</a>;
    const second: LinkRenderer = (href, children) => <a href={`/b${href}`}>segundo {children}</a>;
    const actions = [{ id: "orders", label: "Ver pedidos", href: "/orders" }];
    const tree = (link: LinkRenderer) => (
      <KitProvider linkRenderer={link}>
        <ActionBar actions={actions} />
      </KitProvider>
    );
    const { rerender } = render(tree(first));
    expect(screen.getByRole("link")).toHaveTextContent("primeiro Ver pedidos");
    rerender(tree(second));
    expect(screen.getByRole("link")).toHaveTextContent("segundo Ver pedidos");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/b/orders");
  });

  it("o ícone passado perde as classes de tamanho e guarda as demais", () => {
    let closeIcon: ReactNode = null;
    function Probe() {
      closeIcon = useKit().icons.close;
      return null;
    }
    render(
      <KitProvider
        icons={{ close: <svg className="size-8 md:w-6 h-4 text-state-info-foreground" /> }}
      >
        <Probe />
      </KitProvider>,
    );
    const { container } = render(<>{closeIcon}</>);
    expect(container.querySelector("svg")).toHaveAttribute("class", "text-state-info-foreground");
  });
});

describe("KitProvider aninhado", () => {
  it("herda do provider de fora o link, as mensagens e o locale que não passa", () => {
    render(
      <KitProvider linkRenderer={routerLink} messages={{ retry: "Recarregar" }} locale="en-US">
        <KitProvider currency="USD">
          {renderFailed(new Error("Failed to fetch"))}
          <ActionBar actions={[{ id: "orders", label: "Ver pedidos", href: "/orders" }]} />
          <FormattedTotal />
        </KitProvider>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Recarregar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver pedidos" })).toHaveAttribute("data-router");
    expect(screen.getByText("total: 1,234")).toBeInTheDocument();
  });

  it("o que o provider de dentro passa vale só dentro dele", () => {
    render(
      <KitProvider messages={{ retry: "Recarregar" }}>
        <FormattedTotal />
        <section aria-label="dentro">
          <KitProvider locale="en-US" messages={{ dismissAlert: "Close" }}>
            <FormattedTotal />
            {renderFailed(new Error("Failed to fetch"))}
          </KitProvider>
        </section>
      </KitProvider>,
    );
    expect(screen.getByText("total: 1.234")).toBeInTheDocument();
    expect(screen.getByText("total: 1,234")).toBeInTheDocument();
    // O quadro em en-US usa o catálogo dele, não a troca em pt-BR de fora.
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});

describe("KitProvider nonce e CSP do Base UI", () => {
  it("o ScrollArea não injeta o <style> do Base UI e leva a classe que o theme.css esconde", () => {
    const { container } = render(
      <KitProvider>
        <ScrollArea>conteúdo</ScrollArea>
      </KitProvider>,
    );
    expect(document.querySelector('style[data-href="base-ui-disable-scrollbar"]')).toBeNull();
    const styles = [...document.querySelectorAll("style")];
    expect(styles.some((style) => style.textContent?.includes(".base-ui-disable-scrollbar"))).toBe(
      false,
    );
    expect(container.querySelector(".base-ui-disable-scrollbar")).not.toBeNull();
  });
});

describe("KitProvider nonce aninhado", () => {
  it("avisa em dev que só o nonce da raiz vale", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <KitProvider>
        <KitProvider nonce="n9">x</KitProvider>
      </KitProvider>,
    );
    const messages = [...error.mock.calls, ...warn.mock.calls].flat().join(" ");
    expect(messages).toContain("`nonce` só vale no provider da raiz");
  });
});
