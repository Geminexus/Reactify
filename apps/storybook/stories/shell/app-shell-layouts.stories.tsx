import { useState, type ReactNode } from "react";
import { LogOutIcon, UserIcon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import {
  AppShell,
  type AppShellProps,
} from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { useAppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import {
  Brand,
  RoutePage,
  Routed,
  UserCard,
  flatNav,
  groupedNav,
  type RouteState,
} from "./app-shell-layouts.fixtures";
import { ActionMenu } from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { BottomNav } from "@geminexus/reactify/components/shell/bottom-nav/bottom-nav";
import { Drawer, type DrawerProps } from "@geminexus/reactify/components/shell/drawer/drawer";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import preview from "../../.storybook/preview";

/*
 * As disposições de casca (A a F): cada story monta o app inteiro com as
 * peças das regiões, e o link da navegação troca a página aberta.
 */

const desktop = { viewport: { value: "desktop", isRotated: false } } as const;
const phone = { viewport: { value: "celular", isRotated: false } } as const;

const rect = (element: Element) => element.getBoundingClientRect();

function appBarOf(canvasElement: HTMLElement): HTMLElement {
  const bar = canvasElement.querySelector<HTMLElement>('[data-slot="app-bar"]');
  if (!bar) throw new Error("app bar não encontrada");
  return bar;
}

const bodyOf = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

/** Menu do usuário, para a direita da app bar. */
function UserMenu() {
  return (
    <ActionMenu
      label="Menu da conta"
      actions={[
        { id: "profile", label: "Meu perfil", icon: <UserIcon />, onSelect: () => {} },
        { id: "logout", label: "Sair", icon: <LogOutIcon />, onSelect: () => {} },
      ]}
    />
  );
}

// Abre o menu da conta, espera a animação terminar e fecha com Esc.
async function openAndCloseUserMenu(canvasElement: HTMLElement) {
  const body = bodyOf(canvasElement);
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Menu da conta" }));
  const item = await body.findByRole("menuitem", { name: "Sair" });
  await waitFor(() => expect(item).toBeVisible());
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
}

interface DemoProps {
  nav: NavConfig;
  layout?: AppShellProps["layout"];
  /** Props da drawer `start`; a `nav` vem da casca e o item ativo, do `currentPath` do roteador. */
  drawer?: Omit<DrawerProps, "nav" | "activeId">;
  appBar?: (route: RouteState) => ReactNode;
  mobileNav?: boolean;
  /** Drawer `end`, montada pela disposição (F). */
  end?: ReactNode;
  initial?: string;
  children?: (route: RouteState) => ReactNode;
}

function ShellDemo({ nav, layout, drawer, appBar, mobileNav, end, initial, children }: DemoProps) {
  return (
    <Routed nav={nav} initial={initial}>
      {(route) => (
        <AppShell
          data-testid="casca"
          layout={layout}
          nav={nav}
          appBar={appBar?.(route)}
          start={<Drawer {...drawer} />}
          end={end}
          mobileNav={mobileNav ? <BottomNav label="Atalhos" /> : undefined}
        >
          {children ? children(route) : <RoutePage label={route.label} />}
        </AppShell>
      )}
    </Routed>
  );
}

const meta = preview.meta({
  title: "Cascas/AppShell/Disposições",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "As seis disposições da casca do app (A a F), montadas de ponta a ponta com `AppShell`, `AppBar`, `Drawer` e `BottomNav`. O breakpoint de celular é o `mobileBreakpoint` do shell (`md`, 768px): abaixo dele a drawer `start` vira temporária e a `BottomNav` aparece. Na aba Docs o viewport não vale: veja cada uma na story.",
      },
    },
  },
});

export const DrawerPermanente = meta.story({
  name: "A · Drawer permanente",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "Breakpoint: de 768px (`md`) para cima. Drawer permanente com a logo no `header` e o usuário no `footer`; a app bar fica na largura toda, sem menu (o menu só existe abaixo do breakpoint). Abaixo de 768px a drawer vira temporária (veja C).",
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={flatNav}
      drawer={{ header: <Brand />, footer: <UserCard /> }}
      appBar={() => <AppBar actions={<Button size="sm">Novo pedido</Button>} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const drawer = canvas.getByRole("complementary");
    // A app bar na largura toda: começa antes da drawer e vai até o fim da casca
    // (menos a margem da pílula).
    const bar = rect(appBarOf(canvasElement));
    const root = rect(canvas.getByTestId("casca"));
    await expect(bar.left).toBeLessThanOrEqual(rect(drawer).left + 8);
    await expect(bar.right).toBeGreaterThanOrEqual(root.right - 8);
    await expect(within(drawer).getByText("Loja Centro")).toBeVisible();
    await expect(within(drawer).getByText("Ana Souza")).toBeVisible();
    await expect(within(drawer).getByRole("link", { name: /Pedidos/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(within(drawer).getByRole("link", { name: /Clientes/ }));
    await expect(await canvas.findByRole("heading", { name: "Clientes" })).toBeVisible();
    await expect(within(drawer).getByRole("link", { name: /Clientes/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});

export const AppBarPrimeiroComMenuDoUsuario = meta.story({
  name: "B1 · App bar primeiro",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "Breakpoint: de 768px (`md`) para cima. `appBarFirst`: a logo vai para a app bar e o menu do usuário fica à direita dela; a drawer começa abaixo da barra. Abaixo de 768px a app bar ganha o botão de menu.",
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={flatNav}
      layout="appBarFirst"
      appBar={() => <AppBar brand={<Brand />} actions={<UserMenu />} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = rect(appBarOf(canvasElement));
    await expect(rect(canvas.getByRole("complementary")).top).toBeGreaterThanOrEqual(bar.bottom);
    // O menu do usuário fica à direita: depois do centro da barra.
    const userMenu = rect(canvas.getByRole("button", { name: "Menu da conta" }));
    await expect(userMenu.left).toBeGreaterThan(bar.left + bar.width / 2);
    await openAndCloseUserMenu(canvasElement);
  },
});

export const DrawerPrimeiroComMenuDoUsuario = meta.story({
  name: "B2 · Drawer primeiro",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "Breakpoint: de 768px (`md`) para cima. `drawerFirst`: a drawer, com a logo, ocupa a altura toda e a app bar, com o menu do usuário, fica na coluna do meio. Abaixo de 768px a drawer sai e abre pelo botão de menu.",
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={flatNav}
      layout="drawerFirst"
      drawer={{ header: <Brand /> }}
      appBar={() => <AppBar actions={<UserMenu />} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const drawer = rect(canvas.getByRole("complementary"));
    const root = rect(canvas.getByTestId("casca"));
    await expect(Math.round(drawer.top)).toBe(Math.round(root.top));
    await expect(Math.round(drawer.bottom)).toBe(Math.round(root.bottom));
    await expect(rect(appBarOf(canvasElement)).left).toBeGreaterThanOrEqual(drawer.right);
    await openAndCloseUserMenu(canvasElement);
  },
});

export const Celular = meta.story({
  name: "C · Celular",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "Breakpoint: abaixo de 768px (`md`). A app bar em pílula ganha o botão de menu, a drawer vira temporária e a `BottomNav`, também em pílula, fica no pé com os itens `mobile` e o botão Mais, que abre o resto da navegação. Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={flatNav}
      mobileNav
      drawer={{ header: <Brand />, footer: <UserCard /> }}
      appBar={() => <AppBar brand={<Brand />} actions={<UserMenu />} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await expect(canvas.queryByRole("complementary")).toBeNull();
    const shortcuts = canvas.getByRole("navigation", { name: "Atalhos" });
    await expect(within(shortcuts).queryByRole("link", { name: /Estoque/ })).toBeNull();
    await userEvent.click(within(shortcuts).getByRole("button", { name: "Mais" }));
    const dialog = await body.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("link", { name: /Estoque/ }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(await canvas.findByRole("heading", { name: "Estoque" })).toBeVisible();
  },
});

export const SubmenuFlyout = meta.story({
  name: "D1 · Submenu flyout",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          'Breakpoint: de 768px (`md`) para cima (abaixo dele a drawer é temporária, e o submenu também). `submenu="flyout"`: o grupo abre um menu ao lado, no hover, no clique e no Enter, e o grupo que contém a página fica marcado.',
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={groupedNav}
      drawer={{ submenu: "flyout", header: <Brand /> }}
      appBar={() => <AppBar />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    const group = canvas.getByRole("button", { name: /Entregas/ });
    await expect(group).not.toHaveAttribute("data-active");
    // O hover abre o menu ao lado, sem clique.
    await userEvent.hover(group);
    const menu = await body.findByRole("menu");
    await userEvent.click(within(menu).getByRole("menuitem", { name: /Atrasadas/ }));
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await expect(await canvas.findByRole("heading", { name: "Atrasadas" })).toBeVisible();
    // O grupo que contém a página aberta fica marcado.
    await expect(canvas.getByRole("button", { name: /Entregas/ })).toHaveAttribute("data-active");
  },
});

export const SubmenuAcordeao = meta.story({
  name: "D2 · Submenu acordeão",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          'Breakpoint: de 768px (`md`) para cima. `submenu="accordion"` (o padrão): o grupo abre embaixo dele, empurrando os itens seguintes. Serve a listas curtas; com muitos grupos, prefira o flyout.',
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={groupedNav}
      drawer={{ submenu: "accordion", header: <Brand /> }}
      appBar={() => <AppBar />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("button", { name: /Cadastros/ });
    await expect(group).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(group);
    await expect(group).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(await canvas.findByRole("link", { name: "Produtos" }));
    await expect(await canvas.findByRole("heading", { name: "Produtos" })).toBeVisible();
  },
});

export const Rail = meta.story({
  name: "E · Rail",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          "Breakpoint: de 768px (`md`) para cima. A drawer recolhe para a faixa de ícones (3.5rem) e expande por cima do conteúdo no hover e no foco; “Expandir menu” fixa a expansão e aí ela empurra o conteúdo. Abaixo de 768px vira temporária.",
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={groupedNav}
      drawer={{ mode: "rail", submenu: "flyout", header: <Brand /> }}
      appBar={() => <AppBar />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rail = canvas.getByRole("complementary");
    await expect(rail).not.toHaveAttribute("data-expanded");
    canvas.getByRole("link", { name: /Clientes/ }).focus();
    await waitFor(() => expect(rail).toHaveAttribute("data-expanded"));
    await expect(within(rail).getByText("Clientes")).toBeVisible();
  },
});

const orderDetails = [
  ["Cliente", "Mercado Boa Vista"],
  ["Itens", "3 produtos, 36 unidades"],
  ["Entrega", "Expressa, até 3 dias úteis"],
  ["Total", "R$ 1.880,60"],
] as const;

function OrderDetailsDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Drawer
      location="end"
      mode="temporary"
      label="Detalhes do pedido"
      open={open}
      onOpenChange={onOpenChange}
      header={<span className="text-ui font-semibold">Pedido PED-1042</span>}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 p-2 text-ui">
        {orderDetails.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </Drawer>
  );
}

function DetailsDemo() {
  const [open, setOpen] = useState(false);
  return (
    <ShellDemo
      nav={flatNav}
      drawer={{ header: <Brand /> }}
      appBar={() => <AppBar />}
      end={<OrderDetailsDrawer open={open} onOpenChange={setOpen} />}
    >
      {() => (
        <Page
          title="Pedidos"
          description="Abra um pedido para ver os detalhes ao lado."
          primaryAction={{
            id: "open",
            label: "Ver detalhes do pedido",
            onSelect: () => setOpen(true),
          }}
        >
          <p className="text-body text-muted-foreground">PED-1042 · Mercado Boa Vista</p>
        </Page>
      )}
    </ShellDemo>
  );
}

export const DrawerDeDetalhes = meta.story({
  name: "F · Drawer end de detalhes",
  globals: desktop,
  parameters: {
    docs: {
      description: {
        story:
          'Em qualquer largura. A `Drawer` `location="end"` e `mode="temporary"` mostra os detalhes do pedido por cima da página, como diálogo, sem tirar a navegação do lugar. Com `open` controlado, como aqui, ela segue o próprio estado em qualquer largura; sem ele, no celular ela segue o shell (veja a story seguinte). Pede `label` próprio.',
      },
    },
  },
  render: () => <DetailsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await expect(body.queryByRole("dialog")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Ver detalhes do pedido" }));
    const dialog = await body.findByRole("dialog", { name: "Detalhes do pedido" });
    await expect(within(dialog).getByText("Mercado Boa Vista")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
});

// O ativador da drawer `end`: o app o desenha e chama `setEndOpen` do shell.
function DetailsButton() {
  const shell = useAppShell();
  return (
    <Button
      variant="text"
      onClick={() => shell?.setEndOpen(true)}
      aria-haspopup="dialog"
      aria-expanded={shell?.endOpen ?? false}
    >
      Detalhes
    </Button>
  );
}

function ShellDetailsDrawer() {
  return (
    <Drawer
      location="end"
      label="Detalhes do pedido"
      header={<span className="text-ui font-semibold">Pedido PED-1042</span>}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 p-2 text-ui">
        {orderDetails.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </Drawer>
  );
}

export const DrawerDeDetalhesCelular = meta.story({
  name: "F · Drawer end de detalhes no celular",
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          'Breakpoint: abaixo de 768px (`md`). A `Drawer` `location="end"` sai do grid e vira temporária, como a `start`; abre pelo botão Detalhes na app bar (`endButton`), que chama `setEndOpen(true)` de `useAppShell()`. Acima do breakpoint ela volta a ocupar o lado do fim. Na aba Docs o viewport não vale: veja na story.',
      },
    },
  },
  render: () => (
    <ShellDemo
      nav={flatNav}
      mobileNav
      drawer={{ header: <Brand /> }}
      appBar={() => <AppBar brand={<Brand />} endButton={<DetailsButton />} />}
      end={<ShellDetailsDrawer />}
    >
      {() => (
        <Page title="Pedidos" description="Abra os detalhes pelo botão da barra.">
          <p className="text-body text-muted-foreground">PED-1042 · Mercado Boa Vista</p>
        </Page>
      )}
    </ShellDemo>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = bodyOf(canvasElement);
    await expect(canvas.queryByRole("complementary")).toBeNull();
    await expect(body.queryByRole("dialog")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Detalhes" }));
    const dialog = await body.findByRole("dialog", { name: "Detalhes do pedido" });
    await expect(within(dialog).getByText("Mercado Boa Vista")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
});
