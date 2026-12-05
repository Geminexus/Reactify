import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  BarChart3Icon,
  BoxesIcon,
  FileTextIcon,
  PlusIcon,
  ShoppingCartIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

import {
  AppShell,
  type AppShellProps,
} from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { BottomNav } from "@geminexus/reactify/components/shell/bottom-nav/bottom-nav";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import {
  findActiveNavId,
  isNavLink,
  type NavConfig,
  type NavLink,
} from "@geminexus/reactify/components/shell/nav/nav";
import { Page, type PageProps } from "@geminexus/reactify/components/shell/page/page";
import { Routed } from "./app-shell-layouts.fixtures";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { KitProvider, type LinkRenderProps } from "@geminexus/reactify/lib/kit-provider";
import preview from "../../.storybook/preview";

const nav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      {
        id: "orders",
        label: "Pedidos",
        icon: <ShoppingCartIcon />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes", mobile: true },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas", mobile: true },
    ],
  },
  {
    id: "operations",
    label: "Operação",
    items: [
      { id: "stock", label: "Estoque", icon: <BoxesIcon />, href: "/estoque" },
      { id: "deliveries", label: "Entregas", icon: <TruckIcon />, href: "/entregas" },
      { id: "reports", label: "Relatórios", icon: <BarChart3Icon />, href: "/relatorios" },
    ],
  },
];

const links = nav
  .flatMap((section) => section.items)
  .filter((item): item is NavLink => isNavLink(item));

/** Marca neutra de exemplo: um sinal na cor de marca e um nome fictício. */
function Brand() {
  return (
    <span className="flex items-center gap-2 text-foreground">
      <span aria-hidden className="size-2.5 rounded-sm bg-brand" />
      Acme
    </span>
  );
}

function UserChip() {
  return (
    <span className="flex items-center gap-2 text-ui text-foreground">
      <span
        aria-hidden
        className="flex size-7 items-center justify-center rounded-full bg-muted text-meta font-semibold"
      >
        MA
      </span>
      <span className="truncate max-md:sr-only">Marina Alves</span>
    </span>
  );
}

function StatusBar({ inset }: { inset: boolean }) {
  return (
    <div
      className={
        inset
          ? "px-3 py-1"
          : "border-t border-border bg-background px-4 py-1.5 text-meta text-muted-foreground"
      }
    >
      Estoque sincronizado há 2 minutos
    </div>
  );
}

/**
 * Lista longa: passa da altura da tela, para o `main` rolar. Cada linha é um
 * link, o que também deixa a rolagem alcançável pelo teclado.
 */
function OrderLines() {
  return (
    <ul className="flex flex-col">
      {Array.from({ length: 30 }, (_, index) => (
        <li key={index} className="border-b border-border">
          <a
            href={`#pedido-${1040 + index}`}
            className="flex items-center justify-between rounded-sm px-2 py-3 text-ui hover:bg-muted focus-visible:focus-outline-inset"
          >
            <span>Pedido nº {1040 + index}</span>
            <span className="tabular-nums text-muted-foreground">R$ {(index + 1) * 37},00</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// A app bar: a `Page` dentro do `main` também tem um `<header>`, que a busca
// por papel do testing-library conta como `banner`.
function appBarOf(canvasElement: HTMLElement): HTMLElement {
  const bar = canvasElement.querySelector<HTMLElement>('[data-slot="app-bar"]');
  if (!bar) throw new Error("app bar não encontrada");
  return bar;
}

type DemoProps = Pick<
  AppShellProps,
  "variant" | "layout" | "mobileBreakpoint" | "scroll" | "className" | "classNames"
> & {
  /** Props extras da `Page` de exemplo (cabeçalho preso, `saveBar`). */
  page?: Partial<PageProps>;
};

/** Na vitrine, o link troca o caminho aberto em vez de navegar (sem router). */
function ShellDemo({ page, ...props }: DemoProps) {
  const [path, setPath] = useState("/pedidos");
  const active = links.find((item) => item.id === findActiveNavId(nav, path));
  const renderLink = (href: string, children: ReactNode, linkProps: LinkRenderProps) => (
    <a
      href={href}
      {...linkProps}
      onClick={(event) => {
        // O `onClick` da peça (fechar a gaveta) roda antes.
        linkProps.onClick?.(event);
        event.preventDefault();
        setPath(href);
      }}
    >
      {children}
    </a>
  );
  return (
    <KitProvider linkRenderer={renderLink} currentPath={path}>
      <AppShell
        {...props}
        nav={nav}
        data-testid="casca"
        appBar={
          <AppBar
            brand={<Brand />}
            actions={
              <>
                <Button size="sm">
                  <PlusIcon aria-hidden /> Novo pedido
                </Button>
                <UserChip />
              </>
            }
          />
        }
        start={<Drawer />}
        mobileNav={<BottomNav label="Atalhos" />}
        footer={<StatusBar inset={props.variant === "inset"} />}
      >
        <Page
          title={active?.label ?? ""}
          icon={active?.icon}
          description="Últimos 30 registros."
          {...page}
        >
          <OrderLines />
        </Page>
      </AppShell>
    </KitProvider>
  );
}

const desktop = { viewport: { value: "desktop", isRotated: false } } as const;
const phone = { viewport: { value: "celular", isRotated: false } } as const;

const rect = (element: Element) => element.getBoundingClientRect();

// Só o `main` rola: ele passa da própria altura, a raiz e o documento não.
async function expectOnlyMainScrolls(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const main = canvas.getByRole("main");
  const root = canvas.getByTestId("casca");
  await expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
  await expect(root.scrollHeight).toBeLessThanOrEqual(root.clientHeight);
  const page = canvasElement.ownerDocument.documentElement;
  await expect(page.scrollHeight).toBeLessThanOrEqual(page.clientHeight);
}

const meta = preview.meta({
  title: "Cascas/AppShell",
  component: AppShell,
  args: { variant: "flat", layout: "appBarFirst", mobileBreakpoint: "md" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["flat", "inset"],
      description:
        "`flat`: regiões coladas, separadas por filetes. `inset`: barra, drawers e `main` viram painéis com borda e raio, a 8px um do outro; abaixo do `mobileBreakpoint` vale como `flat`.",
      table: { defaultValue: { summary: "flat" } },
    },
    layout: {
      control: "inline-radio",
      options: ["appBarFirst", "drawerFirst"],
      description:
        "`appBarFirst`: app bar e footer na largura toda, drawers entre eles. `drawerFirst`: drawers na altura toda, app bar e footer na coluna do meio.",
      table: { defaultValue: { summary: "appBarFirst" } },
    },
    mobileBreakpoint: {
      control: "select",
      options: ["sm", "md", "lg", "xl"],
      description: "Abaixo deste breakpoint, a tela é de celular.",
      table: { defaultValue: { summary: "md" } },
    },
    scroll: {
      control: "inline-radio",
      options: ["main", "document"],
      description:
        "Quem rola no celular: `main` (só o conteúdo, a raiz fica na altura da tela) ou `document` (a página inteira, para a barra de endereço recolher; a app bar fica presa no topo). No desktop só o `main` rola.",
      table: { defaultValue: { summary: "main" } },
    },
    appBar: { control: false, description: "A barra do topo (`AppBar`)." },
    start: { control: false, description: "A drawer do início (`Drawer` com a `nav`)." },
    end: { control: false, description: "A drawer do fim (detalhes, filtros)." },
    mobileNav: { control: false, description: "A navegação do celular (`BottomNav`)." },
    footer: { control: false, description: "O rodapé (barra de status)." },
    children: { control: false, description: "A página aberta, no `main`." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Casca do app por regiões: \`appBar\`, \`start\`, \`end\`, \`footer\`, \`mobileNav\` e o conteúdo no \`main\`. A raiz ocupa a altura da tela e só o \`main\` rola.

**Responsividade**
- A partir do \`mobileBreakpoint\` (padrão \`md\`, 768px): a drawer \`start\` fica na tela (permanente ou rail) e a \`mobileNav\` não aparece.
- Abaixo dele: a drawer \`start\` vira temporária e abre pelo botão de menu da \`AppBar\`; a \`mobileNav\` aparece fixa no pé, e a raiz reserva embaixo a altura dela (\`--shell-bottom-inset\`, \`0px\` sem ela): o \`main\` e o rodapé terminam acima da navegação. Voltar ao desktop fecha a drawer temporária.
- Com \`scroll="document"\`, abaixo dele quem rola é o documento (a barra de endereço do navegador recolhe) e a app bar fica presa no topo.

**Quando usar**
- Uma vez, na raiz do app, com as peças de cada região (\`AppBar\`, \`Drawer\`, \`BottomNav\`).

**Quando não usar**
- Para um painel lateral dentro de uma página: use a \`Drawer\` sozinha ou o \`SplitLayout\`.`,
      },
    },
  },
  render: (args) => <ShellDemo {...args} />,
});

export const Playground = meta.story();

export const AppBarPrimeiro = meta.story({
  name: "App bar primeiro",
  globals: desktop,
  args: { layout: "appBarFirst" },
  parameters: {
    docs: {
      description: {
        story:
          "`appBarFirst`: a app bar e o rodapé ocupam a largura toda; a drawer fica entre eles. Só o `main` rola.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const root = rect(canvas.getByTestId("casca"));
    const bar = rect(appBarOf(canvasElement));
    const drawer = rect(canvas.getByRole("complementary"));
    const status = rect(canvas.getByText("Estoque sincronizado há 2 minutos"));
    await expect(drawer.top).toBeGreaterThanOrEqual(bar.bottom);
    await expect(drawer.left).toBe(root.left);
    await expect(bar.left).toBeLessThan(drawer.right);
    await expect(status.top).toBeGreaterThanOrEqual(drawer.bottom);
    await expect(Math.round(status.left)).toBe(Math.round(root.left));
    // Sem `mobileNav` na tela, a raiz não reserva folga embaixo.
    const shellRoot = canvasElement.querySelector("[data-slot=app-shell]") as HTMLElement;
    await expect(getComputedStyle(shellRoot).paddingBottom).toBe("0px");
    await expectOnlyMainScrolls(canvasElement);
  },
});

export const DrawerPrimeiro = meta.story({
  name: "Drawer primeiro",
  globals: desktop,
  args: { layout: "drawerFirst" },
  parameters: {
    docs: {
      description: {
        story:
          "`drawerFirst`: a drawer ocupa a altura toda; a app bar, o `main` e o rodapé ficam na coluna do meio. Só o `main` rola.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const root = rect(canvas.getByTestId("casca"));
    const bar = rect(appBarOf(canvasElement));
    const drawer = rect(canvas.getByRole("complementary"));
    const status = rect(canvas.getByText("Estoque sincronizado há 2 minutos"));
    await expect(Math.round(drawer.top)).toBe(Math.round(root.top));
    await expect(Math.round(drawer.bottom)).toBe(Math.round(root.bottom));
    await expect(Math.round(bar.left)).toBeGreaterThanOrEqual(Math.round(drawer.right));
    await expect(Math.round(status.left)).toBeGreaterThanOrEqual(Math.round(drawer.right));
    await expectOnlyMainScrolls(canvasElement);
  },
});

export const Celular = meta.story({
  globals: phone,
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 768px (`md`): a drawer sai de cena e abre como temporária pelo botão de menu da app bar; a `BottomNav` flutua no pé e a casca reserva a altura dela embaixo, para o `main` e o rodapé terminarem acima dela. Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await expect(canvas.queryByRole("complementary")).toBeNull();
    await expect(canvas.getByRole("navigation", { name: "Atalhos" })).toBeVisible();
    // A BottomNav não cobre o rodapé nem o fim do conteúdo rolado do `main`.
    const nav = canvas.getByRole("navigation", { name: "Atalhos" }).getBoundingClientRect();
    const footer = canvas.getByText("Estoque sincronizado há 2 minutos").getBoundingClientRect();
    await expect(footer.bottom).toBeLessThanOrEqual(nav.top + 0.5);
    await expect(canvas.getByRole("main").getBoundingClientRect().bottom).toBeLessThanOrEqual(
      nav.top + 0.5,
    );

    await userEvent.click(canvas.getByRole("button", { name: "Abrir menu" }));
    const dialog = await body.findByRole("dialog");
    await expect(within(dialog).getByRole("link", { name: /Estoque/ })).toBeVisible();
    await userEvent.click(within(dialog).getByRole("link", { name: /Estoque/ }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
});

export const Inset = meta.story({
  name: "Inset",
  globals: desktop,
  args: { variant: "inset" },
  parameters: {
    docs: {
      description: {
        story:
          "`inset`: a barra, a drawer e o `main` viram painéis com borda e raio, a 8px um do outro, sobre o fundo neutro da casca; o rodapé fica solto, sem painel. Abaixo de 768px (`md`), `inset` vale como `flat`.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shellRoot = canvas.getByTestId("casca");
    const root = rect(shellRoot);
    const bar = appBarOf(canvasElement);
    const drawer = canvas.getByRole("complementary");
    const main = canvas.getByRole("main");
    await expect(shellRoot).toHaveAttribute("data-variant", "inset");
    await expect(bar).toHaveAttribute("data-variant", "inset");
    // Painéis a 8px da borda e entre si.
    await expect(Math.round(rect(bar).left - root.left)).toBe(8);
    await expect(Math.round(rect(bar).top - root.top)).toBe(8);
    await expect(Math.round(rect(main).top - rect(bar).bottom)).toBe(8);
    await expect(Math.round(rect(main).left - rect(drawer).right)).toBe(8);
    await expect(Math.round(root.right - rect(main).right)).toBe(8);
    // Cada painel tem raio e borda própria.
    for (const panel of [bar, drawer, main]) {
      const style = getComputedStyle(panel);
      await expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThan(0);
      await expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
    }
    await expectOnlyMainScrolls(canvasElement);
  },
});

export const InsetNoCelular = meta.story({
  name: "Inset no celular",
  globals: phone,
  args: { variant: "inset" },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo do `mobileBreakpoint`, `inset` vale como `flat`: sem painéis, sem preenchimento na raiz, e a folga da `BottomNav` segue embaixo.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shellRoot = canvas.getByTestId("casca");
    await expect(shellRoot).toHaveAttribute("data-variant", "flat");
    await expect(appBarOf(canvasElement)).toHaveAttribute("data-variant", "docked");
    const style = getComputedStyle(shellRoot);
    await expect(style.paddingLeft).toBe("0px");
    await expect(parseFloat(style.paddingBottom)).toBeGreaterThan(0);
  },
});

export const CelularRolaDocumento = meta.story({
  name: "Celular rola o documento",
  globals: phone,
  args: { scroll: "document" },
  render: (args) => (
    <ShellDemo
      {...args}
      page={{
        stickyHeader: true,
        saveBar: { dirty: true, onSave: fn(), onDiscard: fn() },
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`scroll="document"`: abaixo do `mobileBreakpoint` quem rola é o documento, e não o `main`, para a barra de endereço do navegador recolher. A app bar fica presa no topo, o cabeçalho preso da página para logo abaixo dela, a `SaveBar` e o fim da página ficam acima da `BottomNav`. No desktop, só o `main` rola, como no padrão.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scroller = canvasElement.ownerDocument.scrollingElement;
    if (!scroller) throw new Error("documento sem scrollingElement");
    const main = canvas.getByRole("main");
    const bar = appBarOf(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Atalhos" });
    // O `main` não rola sozinho: a página inteira passa da tela.
    await expect(main.scrollHeight).toBeLessThanOrEqual(main.clientHeight);
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);

    try {
      scroller.scrollTo(0, 400);
      await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
      // A app bar continua no topo; o cabeçalho preso da página, logo abaixo dela.
      await expect(Math.round(rect(bar).top)).toBe(0);
      const header = canvasElement.querySelector('[data-slot="page-header"]');
      if (!header) throw new Error("cabeçalho da página não encontrado");
      await waitFor(() => expect(Math.round(rect(header).top)).toBe(Math.round(rect(bar).bottom)));
      // A `SaveBar` presa ao pé fica acima da `BottomNav`.
      const saveBar = canvasElement.querySelector('[data-slot="save-bar"]');
      if (!saveBar) throw new Error("SaveBar não encontrada");
      await expect(rect(saveBar).bottom).toBeLessThanOrEqual(rect(nav).top + 0.5);

      // No fim da página, o rodapé termina acima da `BottomNav`.
      scroller.scrollTo(0, scroller.scrollHeight);
      const footer = canvas.getByText("Estoque sincronizado há 2 minutos");
      await waitFor(() =>
        expect(scroller.scrollTop + scroller.clientHeight).toBeGreaterThanOrEqual(
          scroller.scrollHeight - 1,
        ),
      );
      await expect(rect(footer).bottom).toBeLessThanOrEqual(rect(nav).top + 0.5);
      await expect(Math.round(rect(bar).top)).toBe(0);

      // "Pular para o conteúdo" leva ao `main` sem deixar o começo dele sob a
      // app bar presa. Trocar o hash do iframe derruba o executor dos testes:
      // a ida ao fragmento é refeita como o navegador a faz (`scrollIntoView`
      // no início, que respeita o `scroll-margin`, e foco).
      const skipLink = canvas.getByRole("link", { name: "Pular para o conteúdo" });
      await expect(skipLink).toHaveAttribute("href", `#${main.id}`);
      main.scrollIntoView({ block: "start" });
      main.focus();
      await waitFor(() => expect(main).toHaveFocus());
      await waitFor(() => expect(rect(main).top).toBeGreaterThanOrEqual(rect(bar).bottom - 0.5));
    } finally {
      scroller.scrollTo(0, 0);
    }
  },
});

export const Customizado = meta.story({
  globals: desktop,
  args: {
    className: "bg-muted",
    classNames: {
      appBar: "pb-2",
      main: "mx-2 rounded-lg bg-background",
      footer: "mt-2",
      skipLink: "focus:top-4",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` na raiz e `classNames` nas regiões (`appBar`, `start`, `end`, `main`, `footer`, `mobileNav` e `skipLink`, em `appShellParts`), somadas às do kit: aqui o fundo da raiz fica tonal e o `main` vira um cartão entre a app bar e o rodapé. Um `p-*` ou `pb-*` no `className` da raiz substitui a folga da `mobileNav`. As mesmas chaves, mais `layout` e `mobileBreakpoint`, valem nos padrões (`KitDefaults`, chave `AppShell`).",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expectOnlyMainScrolls(canvasElement);
  },
});

/** Texto corrido, sem nada focável, que passa da altura da tela. */
function PolicyText() {
  return (
    <div className="flex max-w-prose flex-col gap-4 p-6 text-ui">
      <h1 className="text-title font-semibold">Política de entregas</h1>
      {Array.from({ length: 16 }, (_, index) => (
        <p key={index}>
          Seção {index + 1}. Os pedidos confirmados até as 14h saem no mesmo dia útil; os
          confirmados depois saem no dia útil seguinte. A transportadora tenta a entrega três vezes
          e, sem ninguém para receber, devolve o pacote ao estoque, que avisa o cliente por e-mail
          com o prazo para retirar.
        </p>
      ))}
    </div>
  );
}

export const SoTexto = meta.story({
  name: "Só texto",
  globals: desktop,
  render: (args) => (
    <AppShell
      {...args}
      data-testid="casca"
      appBar={<AppBar brand={<Brand />} />}
      footer={<StatusBar inset={false} />}
    >
      <PolicyText />
    </AppShell>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Página só de texto, sem nada focável: o `main` entra na ordem do Tab (`tabIndex=0`), para rolar pelo teclado em todo navegador. O link “Pular para o conteúdo” vem antes e também leva a ele.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Pular para o conteúdo" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("main")).toHaveFocus();
    await expectOnlyMainScrolls(canvasElement);
  },
});

const routeNav: NavConfig = [
  {
    id: "main",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "/pedidos" },
      {
        id: "catalog",
        label: "Cadastros",
        icon: <BoxesIcon />,
        children: [
          { id: "products", label: "Produtos", href: "/produtos" },
          { id: "stock", label: "Estoque", href: "/estoque" },
        ],
      },
      {
        id: "invoices",
        label: "Faturas",
        icon: <FileTextIcon />,
        href: "/faturas",
        disabled: "Disponível no plano Pro",
      },
      { id: "deliveries", label: "Entregas", icon: <TruckIcon />, href: "/entregas" },
    ],
  },
];

export const RotaAtiva = meta.story({
  name: "Rota ativa",
  globals: desktop,
  render: (args) => (
    <Routed nav={routeNav} initial="stock">
      {(route) => (
        <AppShell {...args} nav={routeNav} data-testid="casca" start={<Drawer />}>
          <Page title={route.label} description="O item ativo vem do caminho aberto.">
            <p className="text-ui text-muted-foreground">Conteúdo de {route.label}.</p>
          </Page>
        </AppShell>
      )}
    </Routed>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A `nav` mora no `AppShell` e a `Drawer` a lê dele. O item ativo sai do `currentPath` do `KitProvider`: o filho `Estoque` marca o grupo `Cadastros`, e `Faturas`, desabilitada com motivo, nunca fica ativa.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "Estoque" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const invoices = canvas.getByRole("link", { name: "Faturas" });
    await expect(invoices).toHaveAttribute("aria-disabled", "true");
    await expect(invoices).toHaveAccessibleDescription("Disponível no plano Pro");
    await expect(invoices).not.toHaveAttribute("aria-current");
    await userEvent.click(canvas.getByRole("link", { name: "Entregas" }));
    await expect(canvas.getByRole("link", { name: "Entregas" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Estoque" })).not.toHaveAttribute("aria-current");
  },
});
