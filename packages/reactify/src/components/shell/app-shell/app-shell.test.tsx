import { useState, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileTextIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell, type AppShellProps } from "./app-shell";
import { useAppShell } from "./app-shell-context";
import { AppBar } from "../app-bar/app-bar";
import { BottomNav } from "../bottom-nav/bottom-nav";
import { Drawer } from "../drawer/drawer";
import type { NavConfig } from "../nav/nav";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { BOTTOM_NAV_INSET } from "../../../lib/shell-geometry";
import { stubMatchMedia } from "../../../test/match-media";

const nav: NavConfig = [
  {
    id: "sales",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "/pedidos",
        mobile: true,
      },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes", mobile: true },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas" },
    ],
  },
];

// Link sem router: o clique não navega (jsdom).
function renderLink(href: string, children: ReactNode, props: LinkRenderProps) {
  return (
    <a href={href} {...props} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  );
}

function RouterLinks({ children }: { children: ReactNode }) {
  return <KitProvider linkRenderer={renderLink}>{children}</KitProvider>;
}

// A troca de página rola sempre sem animação.
const TOP = { top: 0, behavior: "instant" };

const desktop = () => true;
const phone = () => false;

type ShellProps = { mobileNav?: boolean } & Omit<Partial<AppShellProps>, "mobileNav">;

function Shell({ mobileNav = true, ...props }: ShellProps) {
  return (
    <AppShell
      appBar={<AppBar brand="Acme" />}
      start={<Drawer nav={nav} activeId="orders" label="Navegação da loja" />}
      mobileNav={mobileNav ? <BottomNav nav={nav} activeId="orders" label="Atalhos" /> : undefined}
      data-testid="casca"
      {...props}
    >
      <p>Lista de pedidos</p>
    </AppShell>
  );
}

describe("AppShell", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tem a app bar como banner, o main#conteudo e o link para pular até ele", () => {
    stubMatchMedia(desktop);
    render(<Shell />, { wrapper: RouterLinks });

    expect(screen.getByRole("banner")).toHaveTextContent("Acme");
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "conteudo");
    expect(main).toHaveTextContent("Lista de pedidos");
    expect(screen.getByRole("link", { name: "Pular para o conteúdo" })).toHaveAttribute(
      "href",
      "#conteudo",
    );
  });

  it("com nav na casca, Drawer e BottomNav sem nav marcam o ativo pelo currentPath", async () => {
    stubMatchMedia(phone);
    const user = userEvent.setup();
    render(
      <KitProvider linkRenderer={renderLink} currentPath="/clientes/9">
        <AppShell
          nav={nav}
          appBar={<AppBar brand="Acme" />}
          start={<Drawer label="Navegação da loja" />}
          mobileNav={<BottomNav label="Atalhos" />}
        >
          <p>Conteúdo</p>
        </AppShell>
      </KitProvider>,
    );

    const bottom = screen.getByRole("navigation", { name: "Atalhos" });
    expect(within(bottom).getByRole("link", { name: "Clientes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const drawer = await screen.findByRole("dialog", { name: "Navegação da loja" });
    expect(
      within(drawer)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Pedidos", "Clientes", "Faturas"]);
    expect(within(drawer).getByRole("link", { name: "Clientes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("o activeId do AppShell vence o currentPath", () => {
    stubMatchMedia(desktop);
    render(
      <KitProvider linkRenderer={renderLink} currentPath="/clientes">
        <AppShell nav={nav} activeId="invoices" start={<Drawer label="Navegação da loja" />}>
          <p>Conteúdo</p>
        </AppShell>
      </KitProvider>,
    );
    expect(screen.getByRole("link", { name: "Faturas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Clientes" })).not.toHaveAttribute("aria-current");
  });

  it("no desktop, a drawer start é complementar e a mobileNav não aparece", () => {
    stubMatchMedia(desktop);
    render(<Shell />, { wrapper: RouterLinks });

    expect(
      within(screen.getByRole("complementary")).getByRole("navigation", {
        name: "Navegação da loja",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Atalhos" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Abrir menu" })).toBeNull();
    expect(screen.getByTestId("casca").style.getPropertyValue("--shell-bottom-inset")).toBe("0px");
  });

  it("no celular, a drawer só abre pelo botão da app bar e a mobileNav reserva a folga", async () => {
    stubMatchMedia(phone);
    const user = userEvent.setup();
    render(<Shell />, { wrapper: RouterLinks });

    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Atalhos" })).toBeInTheDocument();
    expect(screen.getByTestId("casca").style.getPropertyValue("--shell-bottom-inset")).toBe(
      BOTTOM_NAV_INSET,
    );

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(await screen.findByRole("dialog", { name: "Navegação da loja" })).toBeInTheDocument();
  });

  it("no servidor (SSR), desenha o desktop: drawer permanente e sem botão de menu", () => {
    const html = renderToString(
      <RouterLinks>
        <Shell />
      </RouterLinks>,
    );
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    expect(within(container).getByRole("complementary")).toBeInTheDocument();
    expect(within(container).queryByRole("button", { name: "Abrir menu" })).toBeNull();
    container.remove();
  });

  it("no celular, Esc fecha a drawer e o foco volta ao botão de menu", async () => {
    stubMatchMedia(phone);
    const user = userEvent.setup();
    render(<Shell />, { wrapper: RouterLinks });
    const menu = screen.getByRole("button", { name: "Abrir menu" });

    await user.click(menu);
    await screen.findByRole("dialog", { name: "Navegação da loja" });
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(menu).toHaveFocus());
  });

  it("no celular sem mobileNav, a folga de baixo é 0px", () => {
    stubMatchMedia(phone);
    render(<Shell mobileNav={false} />, { wrapper: RouterLinks });

    expect(screen.getByTestId("casca").style.getPropertyValue("--shell-bottom-inset")).toBe("0px");
  });

  it("do celular para o desktop com a drawer aberta, o diálogo some e a complementar volta", async () => {
    const change = stubMatchMedia(phone);
    const user = userEvent.setup();
    render(<Shell />, { wrapper: RouterLinks });
    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    await screen.findByRole("dialog");

    act(() => change(desktop));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(
      within(screen.getByRole("complementary")).getByRole("navigation", {
        name: "Navegação da loja",
      }),
    ).toBeInTheDocument();

    // De volta ao celular, a drawer continua fechada.
    act(() => change(phone));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("mobileBreakpoint escolhe o breakpoint: com lg, 800px de tela ainda é celular", () => {
    // 800px: casa `md` (48rem) e não casa `lg` (64rem).
    stubMatchMedia((query) => query === "(min-width: 48rem)");
    render(<Shell mobileBreakpoint="lg" />, { wrapper: RouterLinks });

    expect(screen.getByRole("button", { name: "Abrir menu" })).toBeInTheDocument();
    expect(screen.queryByRole("complementary")).toBeNull();
  });

  it("start sem conteúdo (false) não conta como drawer: no celular, sem botão de menu", () => {
    stubMatchMedia(phone);
    render(<Shell start={false} />, { wrapper: RouterLinks });

    expect(screen.queryByRole("button", { name: "Abrir menu" })).toBeNull();
  });

  it('scroll="document" no celular: a raiz não prende a altura e o main deixa de ser o scroller', () => {
    stubMatchMedia(phone);
    render(<Shell scroll="document" />, { wrapper: RouterLinks });

    const root = screen.getByTestId("casca");
    expect(root).not.toHaveClass("overflow-hidden");
    expect(root).not.toHaveClass("h-dvh");
    expect(root).toHaveClass("min-h-dvh");
    expect(screen.getByRole("main")).not.toHaveClass("overflow-auto");
    // A folga da BottomNav segue na raiz.
    expect(root.style.getPropertyValue("--shell-bottom-inset")).toBe(BOTTOM_NAV_INSET);
  });

  it('scroll="document" no desktop não muda nada: só o main rola', () => {
    stubMatchMedia(desktop);
    render(<Shell scroll="document" />, { wrapper: RouterLinks });

    expect(screen.getByTestId("casca")).toHaveClass("h-dvh", "overflow-hidden");
    expect(screen.getByRole("main")).toHaveClass("overflow-auto");
  });

  it("classNames.main chega no main e o data-testid na raiz", () => {
    stubMatchMedia(desktop);
    render(<Shell classNames={{ main: "custom-main" }} />, { wrapper: RouterLinks });

    expect(screen.getByRole("main")).toHaveClass("custom-main");
    expect(screen.getByTestId("casca")).toContainElement(screen.getByRole("main"));
  });
});

function DetailsButton() {
  const shell = useAppShell();
  return (
    <button type="button" onClick={() => shell?.setEndOpen(true)}>
      Detalhes
    </button>
  );
}

function DetailsShell() {
  return (
    <AppShell
      appBar={<AppBar brand="Acme" endButton={<DetailsButton />} />}
      end={
        <Drawer location="end" label="Detalhes do pedido">
          <p>PED-1042</p>
        </Drawer>
      }
    >
      <p>Lista de pedidos</p>
    </AppShell>
  );
}

describe("AppShell, navItemProps", () => {
  it("um navItemProps que muda por estado chega aos itens no mesmo render", async () => {
    stubMatchMedia(phone);
    const user = userEvent.setup();
    function Screen() {
      const [count, setCount] = useState(0);
      return (
        <AppShell
          nav={nav}
          navItemProps={() => ({ "data-count": String(count) })}
          mobileNav={<BottomNav label="Atalhos" />}
        >
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Somar
          </button>
        </AppShell>
      );
    }
    render(
      <RouterLinks>
        <Screen />
      </RouterLinks>,
    );
    const bottom = screen.getByRole("navigation", { name: "Atalhos" });
    expect(within(bottom).getByRole("link", { name: "Pedidos" })).toHaveAttribute(
      "data-count",
      "0",
    );
    await user.click(screen.getByRole("button", { name: "Somar" }));
    expect(within(bottom).getByRole("link", { name: "Pedidos" })).toHaveAttribute(
      "data-count",
      "1",
    );
  });
});

describe("AppShell, drawer end", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("no celular, a end não ocupa o grid e abre como diálogo pelo botão da app bar", async () => {
    stubMatchMedia(phone);
    const user = userEvent.setup();
    render(<DetailsShell />, { wrapper: RouterLinks });

    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Detalhes" }));
    const dialog = await screen.findByRole("dialog", { name: "Detalhes do pedido" });
    expect(within(dialog).getByText("PED-1042")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("no desktop, a end é complementar e o botão da app bar não abre diálogo", () => {
    stubMatchMedia(desktop);
    render(<DetailsShell />, { wrapper: RouterLinks });

    expect(screen.getByRole("complementary", { name: "Detalhes do pedido" })).toBeInTheDocument();
  });

  it("do celular para o desktop com a end aberta, o diálogo fecha e a complementar volta", async () => {
    const change = stubMatchMedia(phone);
    const user = userEvent.setup();
    render(<DetailsShell />, { wrapper: RouterLinks });
    await user.click(screen.getByRole("button", { name: "Detalhes" }));
    await screen.findByRole("dialog");

    act(() => change(desktop));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("complementary", { name: "Detalhes do pedido" })).toBeInTheDocument();

    // De volta ao celular, a end continua fechada.
    act(() => change(phone));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("o botão da end clicado no desktop não abre a temporária ao entrar no celular", async () => {
    const change = stubMatchMedia(desktop);
    const user = userEvent.setup();
    render(<DetailsShell />, { wrapper: RouterLinks });
    await user.click(screen.getByRole("button", { name: "Detalhes" }));

    act(() => change(phone));

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("AppShell: rolagem ao topo e breakpoint de celular", () => {
  afterEach(() => vi.unstubAllGlobals());

  function renderWithMain(
    ui: (props: { path?: string; scrollKey?: string | number | null }) => ReactNode,
  ) {
    const view = render(ui({ path: "/pedidos" }));
    const main = screen.getByRole("main");
    const mainScroll = vi.fn();
    main.scrollTo = mainScroll as unknown as typeof main.scrollTo;
    return { ...view, main, mainScroll };
  }

  const shellAt = ({ path, scrollKey }: { path?: string; scrollKey?: string | number | null }) => (
    <KitProvider currentPath={path}>
      <Shell scrollKey={scrollKey} />
    </KitProvider>
  );

  it("scrollKey novo volta o main ao topo; a montagem não rola", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll } = renderWithMain(({ path }) =>
      shellAt({ path, scrollKey: "a" }),
    );
    expect(mainScroll).not.toHaveBeenCalled();

    rerender(shellAt({ path: "/pedidos", scrollKey: "b" }));

    expect(mainScroll).toHaveBeenCalledWith(TOP);
  });

  it("sem scrollKey, o currentPath novo do provider volta o main ao topo", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll } = renderWithMain(({ path }) => shellAt({ path }));

    rerender(shellAt({ path: "/clientes" }));

    expect(mainScroll).toHaveBeenCalledTimes(1);
    expect(mainScroll).toHaveBeenCalledWith(TOP);
  });

  it("mudar só a query ou o hash do currentPath não rola", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll } = renderWithMain(({ path }) => shellAt({ path }));

    rerender(shellAt({ path: "/pedidos?page=2" }));
    rerender(shellAt({ path: "/pedidos?page=2#resumo" }));
    rerender(shellAt({ path: "/pedidos/" }));

    expect(mainScroll).not.toHaveBeenCalled();
  });

  it("currentPath indo de undefined para um valor não rola", () => {
    stubMatchMedia(desktop);
    const view = render(shellAt({ path: undefined }));
    const main = screen.getByRole("main");
    const mainScroll = vi.fn();
    main.scrollTo = mainScroll as unknown as typeof main.scrollTo;

    view.rerender(shellAt({ path: "/pedidos" }));

    expect(mainScroll).not.toHaveBeenCalled();
  });

  it("scrollKey={null} desliga a rolagem", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll } = renderWithMain(({ path }) =>
      shellAt({ path, scrollKey: null }),
    );

    rerender(shellAt({ path: "/clientes", scrollKey: null }));

    expect(mainScroll).not.toHaveBeenCalled();
  });

  it('scroll="document" no celular rola a janela, não o main', () => {
    stubMatchMedia(phone);
    const windowScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const view = render(
      <KitProvider currentPath="/pedidos">
        <Shell scroll="document" />
      </KitProvider>,
    );
    const main = screen.getByRole("main");
    const mainScroll = vi.fn();
    main.scrollTo = mainScroll as unknown as typeof main.scrollTo;

    view.rerender(
      <KitProvider currentPath="/clientes">
        <Shell scroll="document" />
      </KitProvider>,
    );

    expect(windowScroll).toHaveBeenCalledWith(TOP);
    expect(mainScroll).not.toHaveBeenCalled();
    windowScroll.mockRestore();
  });

  it("useAppShell().scroll diz quem rola: document só no celular com scroll=document", () => {
    const seen: string[] = [];
    function Probe() {
      seen.push(useAppShell()?.scroll ?? "nenhum");
      return null;
    }
    const tree = (scroll: "main" | "document") => (
      <AppShell scroll={scroll}>
        <Probe />
      </AppShell>
    );

    stubMatchMedia(phone);
    const phoneDocument = render(tree("document"));
    expect(seen.at(-1)).toBe("document");
    phoneDocument.unmount();

    const phoneMain = render(tree("main"));
    expect(seen.at(-1)).toBe("main");
    phoneMain.unmount();

    stubMatchMedia(desktop);
    render(tree("document"));
    expect(seen.at(-1)).toBe("main");
  });

  it("useAppShell().mainRef aponta para o <main>", () => {
    stubMatchMedia(desktop);
    let mainRef: NonNullable<ReturnType<typeof useAppShell>>["mainRef"] | undefined;
    function Probe() {
      mainRef = useAppShell()?.mainRef;
      return null;
    }
    render(
      <AppShell>
        <Probe />
      </AppShell>,
    );

    expect(mainRef?.current).toBe(screen.getByRole("main"));
  });

  it("display.mobileBreakpoint lg do provider deixa o shell no celular a 900px", () => {
    // A tela casa os breakpoints até md (768px) e não o lg.
    stubMatchMedia((query) => query === "(min-width: 40rem)" || query === "(min-width: 48rem)");
    render(
      <KitProvider display={{ mobileBreakpoint: "lg" }}>
        <Shell />
      </KitProvider>,
    );

    expect(screen.getByTestId("casca")).toHaveAttribute("data-scroll", "main");
    expect(screen.getByRole("navigation", { name: "Atalhos" })).toBeInTheDocument();
  });
});

describe("AppShell: restoreScroll no voltar e avançar", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  // Endereço e `popstate` como o navegador faz no voltar/avançar.
  const goBackTo = (url: string) => {
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
  const navigateTo = (url: string) => window.history.pushState(null, "", url);

  const shellAt = (path: string, props: ShellProps = {}) => (
    <KitProvider currentPath={path}>
      <Shell {...props} />
    </KitProvider>
  );

  // O `main` do jsdom não rola: a posição vem de um `scrollTop` falso, e o
  // quadro de animação roda na hora.
  function renderAt(path: string, props: ShellProps = {}) {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    window.history.replaceState(null, "", path);
    const view = render(shellAt(path, props));
    const main = screen.getByRole("main");
    const mainScroll = vi.fn();
    main.scrollTo = mainScroll as unknown as typeof main.scrollTo;
    const scrollMainTo = (top: number) => {
      Object.defineProperty(main, "scrollTop", { configurable: true, value: top });
      main.dispatchEvent(new Event("scroll"));
    };
    return { ...view, main, mainScroll, scrollMainTo };
  }

  it("navegação nova vai ao topo", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll, scrollMainTo } = renderAt("/pedidos");
    scrollMainTo(320);

    navigateTo("/clientes");
    rerender(shellAt("/clientes"));

    expect(mainScroll).toHaveBeenCalledExactlyOnceWith(TOP);
  });

  it("popstate e troca de chave com o mesmo endereço restauram o main", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll, scrollMainTo } = renderAt("/pedidos");
    scrollMainTo(320);
    navigateTo("/clientes");
    rerender(shellAt("/clientes"));
    scrollMainTo(80);
    mainScroll.mockClear();

    goBackTo("/pedidos");
    rerender(shellAt("/pedidos"));
    expect(mainScroll).toHaveBeenCalledExactlyOnceWith({ top: 320, behavior: "instant" });

    // Avançar volta à posição da outra página.
    goBackTo("/clientes");
    rerender(shellAt("/clientes"));
    expect(mainScroll).toHaveBeenLastCalledWith({ top: 80, behavior: "instant" });
  });

  it("um popstate só de #hash seguido de navegação nova vai ao topo", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll, scrollMainTo } = renderAt("/pedidos");
    scrollMainTo(320);
    navigateTo("/clientes");
    rerender(shellAt("/clientes"));
    goBackTo("/clientes#resumo");
    mainScroll.mockClear();

    navigateTo("/pedidos");
    rerender(shellAt("/pedidos"));

    expect(mainScroll).toHaveBeenCalledExactlyOnceWith(TOP);
  });

  it("com o documento rolando, popstate não chama window.scrollTo", () => {
    stubMatchMedia(phone);
    const windowScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { rerender, mainScroll } = renderAt("/pedidos", { scroll: "document" });
    navigateTo("/clientes");
    rerender(shellAt("/clientes", { scroll: "document" }));
    expect(windowScroll).toHaveBeenCalledExactlyOnceWith(TOP);
    windowScroll.mockClear();

    goBackTo("/pedidos");
    rerender(shellAt("/pedidos", { scroll: "document" }));

    expect(windowScroll).not.toHaveBeenCalled();
    expect(mainScroll).not.toHaveBeenCalled();
    windowScroll.mockRestore();
  });

  it("navegação nova com o main já no topo zera a posição guardada da chave", () => {
    stubMatchMedia(desktop);
    const { rerender, mainScroll, scrollMainTo } = renderAt("/pedidos");
    scrollMainTo(500);
    navigateTo("/clientes");
    rerender(shellAt("/clientes"));
    // O `main` já está em 0: o `scrollTo` da navegação nova não dispara `scroll`.
    Object.defineProperty(screen.getByRole("main"), "scrollTop", {
      configurable: true,
      value: 0,
    });
    navigateTo("/pedidos");
    rerender(shellAt("/pedidos"));
    navigateTo("/faturas");
    rerender(shellAt("/faturas"));
    mainScroll.mockClear();

    goBackTo("/pedidos");
    rerender(shellAt("/pedidos"));

    expect(mainScroll).toHaveBeenCalledExactlyOnceWith(TOP);
  });

  it("restoreScroll={false} sempre vai ao topo", () => {
    stubMatchMedia(desktop);
    const off = { restoreScroll: false };
    const { rerender, mainScroll, scrollMainTo } = renderAt("/pedidos", off);
    scrollMainTo(320);
    navigateTo("/clientes");
    rerender(shellAt("/clientes", off));
    mainScroll.mockClear();

    goBackTo("/pedidos");
    rerender(shellAt("/pedidos", off));

    expect(mainScroll).toHaveBeenCalledExactlyOnceWith(TOP);
  });
});

describe("AppShell: banner", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fica na região da barra, depois dela, e não existe sem conteúdo", () => {
    stubMatchMedia(desktop);
    const { container, rerender } = render(<Shell banner={<p>Você está sem conexão.</p>} />, {
      wrapper: RouterLinks,
    });
    const region = container.querySelector('[data-slot="app-shell-app-bar"]')!;
    const banner = region.querySelector('[data-slot="app-shell-banner"]')!;
    expect(banner).toHaveTextContent("Você está sem conexão.");
    expect(region.lastElementChild).toBe(banner);
    expect(banner).not.toHaveAttribute("aria-live");

    rerender(<Shell banner={null} />);
    expect(container.querySelector('[data-slot="app-shell-banner"]')).toBeNull();
  });

  it("com scroll=document no celular, a região (barra e banner) fica presa", () => {
    stubMatchMedia(phone);
    const { container } = render(<Shell scroll="document" banner={<p>Manutenção</p>} />, {
      wrapper: RouterLinks,
    });
    expect(container.querySelector('[data-slot="app-shell-app-bar"]')).toHaveClass("sticky");
  });

  it("classNames.banner chega na caixa", () => {
    stubMatchMedia(desktop);
    const { container } = render(
      <Shell banner={<p>Aviso</p>} classNames={{ banner: "banner-extra" }} />,
      { wrapper: RouterLinks },
    );
    expect(container.querySelector('[data-slot="app-shell-banner"]')).toHaveClass("banner-extra");
  });

  it("no inset, o respiro de cima do banner só existe abaixo da barra", () => {
    stubMatchMedia(desktop);
    const { container, rerender } = render(<Shell variant="inset" banner={<p>Aviso</p>} />, {
      wrapper: RouterLinks,
    });
    const banner = () => container.querySelector('[data-slot="app-shell-banner"]');
    expect(banner()).toHaveClass("mt-1");

    // Sem barra, o `p-1` da região já afasta o banner da borda.
    rerender(<Shell variant="inset" appBar={null} banner={<p>Aviso</p>} />);
    expect(banner()).not.toHaveClass("mt-1");
  });

  it("sob a AppBar floating, mesmo embrulhada pelo app, o banner acompanha a pílula", () => {
    stubMatchMedia(desktop);
    const { container } = render(
      <Shell
        appBar={
          <div>
            <AppBar variant="floating" brand="Acme" />
          </div>
        }
        banner={<p>Aviso</p>}
      />,
      { wrapper: RouterLinks },
    );
    const region = container.querySelector('[data-slot="app-shell-app-bar"]');
    expect(region).toHaveAttribute("data-app-bar-variant", "floating");
    expect(container.querySelector('[data-slot="app-shell-banner"]')).toHaveClass(
      "mt-2",
      "rounded-xl",
      "border",
    );
  });

  it("classNames.banner anula o respiro da floating; a docked não o recebe", () => {
    stubMatchMedia(desktop);
    const { container, rerender } = render(
      <Shell
        appBar={<AppBar variant="floating" brand="Acme" />}
        banner={<p>Aviso</p>}
        classNames={{ banner: "mt-0" }}
      />,
      { wrapper: RouterLinks },
    );
    const banner = () => container.querySelector('[data-slot="app-shell-banner"]');
    expect(banner()).toHaveClass("mt-0", "rounded-xl");
    expect(banner()).not.toHaveClass("mt-2");

    rerender(<Shell banner={<p>Aviso</p>} />);
    expect(container.querySelector('[data-slot="app-shell-app-bar"]')).toHaveAttribute(
      "data-app-bar-variant",
      "docked",
    );
    expect(banner()).not.toHaveClass("rounded-xl");
  });

  it("com duas AppBar na região, a que sai tira só o próprio registro", () => {
    stubMatchMedia(desktop);
    const bars = (both: boolean) => (
      <>
        <AppBar variant="floating" brand="Acme" />
        {both && <AppBar variant="docked" brand="Acme" />}
      </>
    );
    const { container, rerender } = render(<Shell appBar={bars(true)} />, {
      wrapper: RouterLinks,
    });
    const region = () => container.querySelector('[data-slot="app-shell-app-bar"]');
    expect(region()).toHaveAttribute("data-app-bar-variant", "docked");

    rerender(<Shell appBar={bars(false)} />);
    expect(region()).toHaveAttribute("data-app-bar-variant", "floating");
  });

  it("sem banner a barra registrada não muda nada; ao sair, o registro some", () => {
    stubMatchMedia(desktop);
    const { container, rerender } = render(
      <Shell appBar={<AppBar variant="floating" brand="Acme" />} />,
      { wrapper: RouterLinks },
    );
    expect(container.querySelector('[data-slot="app-shell-app-bar"]')).toHaveAttribute(
      "data-app-bar-variant",
      "floating",
    );
    rerender(<Shell appBar={null} banner={<p>Aviso</p>} />);
    expect(container.querySelector('[data-slot="app-shell-app-bar"]')).not.toHaveAttribute(
      "data-app-bar-variant",
    );
  });
});
