import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { Fab } from "./fab";

const plus = <span aria-hidden>+</span>;

const root = (container: HTMLElement) =>
  container.querySelector('[data-slot="fab"]') as HTMLElement;

describe("Fab", () => {
  it("o `label` é o nome do botão mesmo sem aparecer, e o clique roda a ação", async () => {
    const onClick = vi.fn();
    render(<Fab icon={plus} label="Novo pedido" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Novo pedido" });
    expect(button).not.toHaveTextContent("Novo pedido");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("`extended` mostra o rótulo ao lado do ícone", () => {
    const { container } = render(<Fab icon={plus} label="Novo pedido" extended />);
    expect(screen.getByRole("button", { name: "Novo pedido" })).toHaveTextContent("Novo pedido");
    expect(root(container)).toHaveAttribute("data-extended");
  });

  it("com `href`, o botão é um link pelo `linkRenderer`", () => {
    const linkRenderer = vi.fn((href: string, children: React.ReactNode, props: object) => (
      <a data-router="" href={href} {...props}>
        {children}
      </a>
    ));
    render(
      <KitProvider linkRenderer={linkRenderer} toaster={false}>
        <Fab icon={plus} label="Novo pedido" href="/pedidos/novo" />
      </KitProvider>,
    );
    const link = screen.getByRole("link", { name: "Novo pedido" });
    expect(link).toHaveAttribute("href", "/pedidos/novo");
    expect(link).toHaveAttribute("data-router");
  });

  it("a posição e a âncora saem em `data-*` na raiz", () => {
    const { container } = render(
      <Fab icon={plus} label="Novo pedido" position="bottom-start" anchor="container" />,
    );
    expect(root(container)).toHaveAttribute("data-position", "bottom-start");
    expect(root(container)).toHaveAttribute("data-anchor", "container");
  });

  it("sem `label`, avisa em dev como corrigir", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Fab icon={plus} label="" />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Fab: sem `label`"));
    error.mockRestore();
  });

  it("desabilitado com motivo: não aciona e o motivo é a descrição", async () => {
    const onClick = vi.fn();
    render(
      <Fab icon={plus} label="Novo pedido" disabled="O caixa está fechado" onClick={onClick} />,
    );
    const button = screen.getByRole("button", { name: "Novo pedido" });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button).toHaveAccessibleDescription("O caixa está fechado");
  });
});

describe("Fab com ações (a pilha)", () => {
  function setup(props: Partial<Parameters<typeof Fab>[0]> = {}) {
    const onOrder = vi.fn();
    const onOpenChange = vi.fn();
    const view = render(
      <Fab
        icon={plus}
        label="Criar"
        onOpenChange={onOpenChange}
        actions={[
          { id: "pedido", label: "Novo pedido", icon: plus, onSelect: onOrder },
          { id: "cliente", label: "Novo cliente", icon: plus, href: "/clientes/novo" },
          {
            id: "fila",
            label: "Limpar a fila",
            disabled: "A fila já está vazia",
            onSelect: () => {},
          },
          { id: "oculta", label: "Importar", show: false, onSelect: () => {} },
        ]}
        {...props}
      />,
    );
    return { onOrder, onOpenChange, ...view };
  }

  it("o botão diz que abre um menu, e o clique abre a pilha com as ações à vista", async () => {
    const { container, onOpenChange } = setup();
    const button = screen.getByRole("button", { name: "Criar" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    const menu = await screen.findByRole("menu");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(root(container)).toHaveAttribute("data-open");
    expect(within(menu).getByRole("menuitem", { name: "Novo pedido" })).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "Novo cliente" })).toHaveAttribute(
      "href",
      "/clientes/novo",
    );
    expect(within(menu).queryByRole("menuitem", { name: "Importar" })).not.toBeInTheDocument();
  });

  it("pelo teclado: Enter abre, a seta anda, Enter escolhe e a pilha fecha", async () => {
    const { onOrder } = setup();
    const user = userEvent.setup();
    await user.tab();
    expect(screen.getByRole("button", { name: "Criar" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
    expect(onOrder).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("Esc fecha a pilha e devolve o foco ao botão", async () => {
    setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Criar" }));
    await screen.findByRole("menu");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Criar" })).toHaveFocus();
  });

  it("a ação desabilitada com motivo não roda, e o motivo entra no nome dela", async () => {
    setup({ defaultOpen: true });
    const item = await screen.findByRole("menuitem", {
      // O jsdom junta os dois textos sem espaço; o navegador põe um (a story confere).
      name: /^Limpar a fila\s*A fila já está vazia$/,
    });
    expect(item).toHaveAttribute("aria-disabled", "true");
  });

  it("sem ação à vista, o botão não aparece", () => {
    render(
      <Fab
        icon={plus}
        label="Criar"
        actions={[{ id: "oculta", label: "Importar", show: false, onSelect: () => {} }]}
      />,
    );
    expect(screen.queryByRole("button", { name: "Criar" })).not.toBeInTheDocument();
  });
});

describe("Fab arrastável", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  const box = (left: number, top: number, width: number, height: number) =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
    }) as DOMRect;

  function drag(button: HTMLElement, from: [number, number], to: [number, number]) {
    const touch = { pointerId: 1, pointerType: "touch" };
    fireEvent.pointerDown(button, { ...touch, clientX: from[0], clientY: from[1] });
    fireEvent.pointerMove(button, { ...touch, clientX: to[0], clientY: to[1] });
    fireEvent.pointerUp(button, { ...touch, clientX: to[0], clientY: to[1] });
    // O navegador manda o clique depois de soltar, também no fim de um arrasto.
    fireEvent.click(button);
  }

  it("arrastar além do limiar não aciona; o toque curto segue acionando", () => {
    const onClick = vi.fn();
    const { container } = render(
      <Fab icon={plus} label="Novo pedido" draggable onClick={onClick} />,
    );
    const button = screen.getByRole("button", { name: "Novo pedido" });

    fireEvent.pointerDown(button, {
      pointerId: 1,
      pointerType: "touch",
      clientX: 300,
      clientY: 300,
    });
    fireEvent.pointerMove(button, {
      pointerId: 1,
      pointerType: "touch",
      clientX: 240,
      clientY: 280,
    });
    expect(root(container)).toHaveAttribute("data-dragging");
    fireEvent.pointerUp(button, { pointerId: 1, pointerType: "touch", clientX: 240, clientY: 280 });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(root(container)).not.toHaveAttribute("data-dragging");

    // Abaixo do limiar, é clique.
    drag(button, [300, 300], [303, 302]);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("solto na metade esquerda, encaixa no início, e `storageKey` guarda a posição", () => {
    const { container, unmount } = render(
      <Fab icon={plus} label="Novo pedido" draggable storageKey="fab-pedidos" />,
    );
    const button = screen.getByRole("button", { name: "Novo pedido" });
    // A camada tem 400 por 800; o botão é solto à esquerda, 244px acima do pé.
    vi.spyOn(root(container), "getBoundingClientRect").mockReturnValue(box(0, 0, 400, 800));
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue(box(20, 500, 56, 56));
    drag(button, [350, 760], [48, 528]);
    expect(root(container)).toHaveAttribute("data-position", "bottom-start");
    expect(JSON.parse(window.localStorage.getItem("fab-pedidos") ?? "{}")).toEqual({
      side: "start",
      lift: 244,
    });

    // Na volta à tela, o botão nasce onde ficou.
    unmount();
    const again = render(
      <Fab icon={plus} label="Novo pedido" draggable storageKey="fab-pedidos" />,
    );
    expect(root(again.container)).toHaveAttribute("data-position", "bottom-start");
  });

  it("com a pilha, o arrasto não a abre", () => {
    render(
      <Fab
        icon={plus}
        label="Criar"
        draggable
        actions={[{ id: "pedido", label: "Novo pedido", icon: plus, onSelect: () => {} }]}
      />,
    );
    const button = screen.getByRole("button", { name: "Criar" });
    drag(button, [300, 300], [200, 200]);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
  });
});
