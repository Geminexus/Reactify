import { useState } from "react";
import {
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  LogOutIcon,
  PackageIcon,
  PlusIcon,
  SearchIcon,
  ShoppingCartIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { AppShellContext } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import type { NavConfig } from "@geminexus/reactify/components/shell/nav/nav";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import preview from "../../.storybook/preview";

// Shell mínimo: a AppBar só mostra o botão de menu no celular, dentro dele.
function MobileShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <AppShellContext.Provider
      value={{
        isMobile: true,
        open,
        setOpen,
        hasStart: true,
        variant: "flat",
        railPinned: false,
        setRailPinned: () => {},
        startHidden: false,
        setStartHidden: () => {},
        startMode: null,
        setStartMode: () => {},
        hasEnd: false,
        endOpen: false,
        setEndOpen: () => {},
        nav: undefined,
        activeId: undefined,
        mainRef: { current: null },
        scroll: "main",
      }}
    >
      {children}
    </AppShellContext.Provider>
  );
}

const meta = preview.meta({
  title: "Cascas/AppBar",
  component: AppBar,
  args: {
    brand: (
      <span className="flex items-center gap-2">
        <StoreIcon aria-hidden className="size-5" />
        Loja Centro
      </span>
    ),
    title: "Pedidos",
    actions: (
      <Button size="sm">
        <PlusIcon aria-hidden /> Novo pedido
      </Button>
    ),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["docked", "floating"],
      description:
        "`docked`: faixa na largura toda, com filete embaixo. `floating`: pílula com sombra. Dentro de um `AppShell` `inset`, o padrão vira um painel com borda e raio.",
      table: { defaultValue: { summary: "docked" } },
    },
    menuButton: {
      control: "inline-radio",
      options: ["mobile", "always"],
      description:
        "Quando o botão de menu aparece. `mobile`: só no celular. `always`: também no desktop, onde alterna a navegação `start`.",
      table: { defaultValue: { summary: "mobile" } },
    },
  },
  decorators: [
    (Story) => (
      <MobileShell>
        <Story />
      </MobileShell>
    ),
  ],
});

export const Celular = meta.story({
  name: "Celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    brand: (
      <span className="flex items-center gap-2">
        <StoreIcon aria-hidden className="size-5" />
        Distribuidora Central de Produtos
      </span>
    ),
    title: "Pedidos em aberto",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Com o botão de menu, a marca sai abaixo de 640px (`sm`) e o título fica com o espaço.
    await expect(canvas.getByRole("button", { name: "Abrir menu" })).toBeVisible();
    await expect(canvas.getByText("Distribuidora Central de Produtos")).not.toBeVisible();
    const title = canvas.getByText("Pedidos em aberto");
    await expect(title.getBoundingClientRect().width).toBeGreaterThan(48);
  },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 640px (`sm`), com o botão de menu, a marca longa sai e o título fica com o espaço.",
      },
    },
  },
});

export const Customizado = meta.story({
  name: "Customizado",
  args: {
    className: "bg-muted",
    classNames: {
      menuButton: "bg-background",
      title: "text-center text-muted-foreground",
      brand: "uppercase tracking-wide",
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Pedidos")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Abrir menu" }));
  },
  parameters: {
    docs: {
      description: {
        story:
          "`className` na raiz e `classNames` no `menuButton`, na `brand` e no `title`. O botão de menu só aparece no celular, dentro de um `AppShell` com drawer `start`.",
      },
    },
  },
});

export const Flutuante = meta.story({
  name: "Flutuante",
  args: { variant: "floating" },
  parameters: {
    docs: {
      description: {
        story:
          '`variant="floating"`: a pílula afastada das bordas, com sombra. O padrão é `docked`, a faixa na largura toda com filete embaixo.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("banner");
    await expect(bar).toHaveAttribute("data-variant", "floating");
    await expect(parseFloat(getComputedStyle(bar).borderTopLeftRadius)).toBeGreaterThan(20);
  },
});

/** Campo de busca simples para o meio da barra. */
function SearchBox() {
  return (
    <label className="relative flex w-full max-w-md items-center">
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute start-3 size-4 text-muted-foreground"
      />
      <input
        type="search"
        aria-label="Buscar pedidos"
        placeholder="Buscar pedidos, clientes ou faturas"
        className="h-9 w-full rounded-full border border-input bg-background ps-9 pe-3 text-ui placeholder:text-muted-foreground focus-visible:focus-outline"
      />
    </label>
  );
}

export const ComBusca = meta.story({
  name: "Com busca no meio",
  args: { children: <SearchBox /> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O meio fica entre o título e as ações.
    const title = canvas.getByText("Pedidos");
    const action = canvas.getByRole("button", { name: /Novo pedido/ });
    const field = canvas.getByRole("searchbox", { name: "Buscar pedidos" });
    await expect(field.getBoundingClientRect().left).toBeGreaterThan(
      title.getBoundingClientRect().right,
    );
    await expect(field.getBoundingClientRect().right).toBeLessThan(
      action.getBoundingClientRect().left,
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`children` fica entre o título e as ações e ocupa o espaço que sobra: serve para uma busca ou filtros.",
      },
    },
  },
});

const sideNav: NavConfig = [
  {
    id: "sales",
    label: "Vendas",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "#pedidos" },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "#clientes" },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas" },
    ],
  },
];

export const MenuSempre = meta.story({
  name: "Menu em qualquer largura",
  render: (args) => (
    <AppShell
      className="h-96"
      appBar={<AppBar {...args} menuButton="always" />}
      start={<Drawer nav={sideNav} activeId="orders" />}
    >
      <p className="p-4 text-ui text-muted-foreground">
        O botão da barra mostra e esconde a navegação.
      </p>
    </AppShell>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Abrir menu" });
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("complementary")).toBeVisible();
    await userEvent.click(button);
    await expect(canvas.queryByRole("complementary")).toBeNull();
    await expect(button).toHaveAttribute("aria-expanded", "false");
  },
  parameters: {
    docs: {
      description: {
        story:
          '`menuButton="always"`: no desktop o botão alterna a navegação `start`. Na drawer permanente, ela some; no rail, ele fica fixo expandido.',
      },
    },
  },
});

export const TituloLongoNoCelular = meta.story({
  name: "Título longo no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    title: "Pedidos aguardando conferência e separação da transportadora",
    actions: <Button variant="text">Filtrar</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvasElement.querySelector<HTMLElement>("[data-slot=app-bar-title]")!;
    // Cortado, o título vira parada de Tab e abre o texto inteiro (TruncatedText).
    const clipped = title.querySelector<HTMLElement>("[tabindex]");
    await expect(clipped).not.toBeNull();
    await expect(canvas.getByText(/Pedidos aguardando conferência/)).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story: "Título que não cabe: corta com reticências e abre o texto inteiro no foco.",
      },
    },
  },
});

// A navegação da loja para a fila da barra: duas seções (viram uma fila só),
// um grupo, um item desabilitado com motivo e uma ação.
const topNav: NavConfig = [
  {
    id: "operation",
    label: "Operação",
    items: [
      { id: "home", label: "Início", icon: <HouseIcon />, href: "#inicio" },
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "#pedidos", badge: 3 },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "#clientes" },
      {
        id: "catalog",
        label: "Catálogo",
        icon: <PackageIcon />,
        children: [
          { id: "products", label: "Produtos", href: "#produtos" },
          { id: "stock", label: "Estoque", href: "#estoque" },
        ],
      },
    ],
  },
  {
    id: "finance",
    label: "Financeiro",
    items: [
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "#faturas" },
      {
        id: "deliveries",
        label: "Entregas",
        icon: <TruckIcon />,
        href: "#entregas",
        disabled: "Sem permissão para entregas",
      },
      { id: "inventory", label: "Inventário", icon: <BoxesIcon />, href: "#inventario" },
      { id: "exit", type: "action", label: "Sair", icon: <LogOutIcon />, onSelect: () => {} },
    ],
  },
];

const shortNav: NavConfig = [{ id: "main", items: topNav[0].items.slice(0, 3) }];

const storeBrand = (
  <span className="flex items-center gap-2">
    <StoreIcon aria-hidden className="size-5 text-primary" />
    Loja Centro
  </span>
);

export const NavegacaoEmLinha = meta.story({
  name: "Navegação em linha",
  render: () => (
    // Fora da casca do decorador: sem botão de menu, a barra como na tela larga.
    <AppShellContext.Provider value={null}>
      {/* Quatro barras na mesma página: dentro de uma `section` (sem nome, para
          não virar região em volta do `main` da casca), o `<header>` deixa de
          ser `banner` (um só por página), e cada `nav` tem nome próprio, para
          os marcos não se repetirem (axe `landmark-unique`). */}
      <section className="flex flex-col gap-6 bg-background p-4">
        <AppBar
          slotProps={{ nav: { "aria-label": "Navegação da barra docked" } }}
          brand={storeBrand}
          brandHref="#inicio"
          nav={shortNav}
          activeId="orders"
          actions={<Button size="sm">Novo pedido</Button>}
        />
        <AppBar
          variant="floating"
          slotProps={{ nav: { "aria-label": "Navegação da barra floating" } }}
          brand={storeBrand}
          brandHref="#inicio"
          nav={shortNav}
          activeId="customers"
          actions={<Button size="sm">Novo pedido</Button>}
        />
        {/* O acabamento `inset` vem da casca `inset` na tela larga. */}
        <AppShell
          variant="inset"
          className="h-48"
          appBar={
            <AppBar
              slotProps={{ nav: { "aria-label": "Navegação da barra inset" } }}
              brand={storeBrand}
              brandHref="#inicio"
              nav={shortNav}
              activeId="home"
            />
          }
        >
          <p className="p-4 text-ui text-muted-foreground">Pedidos do dia.</p>
        </AppShell>
        {/* A fila cheia numa barra de 820px: rola com esmaecimento nas pontas. */}
        <div className="w-[820px] max-w-full">
          <AppBar
            slotProps={{ nav: { "aria-label": "Navegação da barra de 820px" } }}
            brand={storeBrand}
            brandHref="#inicio"
            nav={topNav}
            activeId="stock"
            actions={<Button size="sm">Novo pedido</Button>}
          />
        </div>
      </section>
    </AppShellContext.Provider>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`nav` põe a navegação depois da marca: as seções viram uma fila só, o ativo leva `bg-accent` e `aria-current`, o grupo abre um menu embaixo e o desabilitado mostra o motivo no foco. Some abaixo do breakpoint de celular (`md`); sem espaço, rola com esmaecimento nas pontas. `brandHref` faz da marca um link.",
      },
    },
  },
});

export const NavegacaoCustomizada = meta.story({
  name: "Navegação customizada",
  render: () => (
    <AppShellContext.Provider value={null}>
      <AppBar
        brand={storeBrand}
        brandHref="#inicio"
        nav={shortNav}
        activeId="orders"
        classNames={{ nav: "ms-4", navItem: "rounded-full data-active:bg-primary/10" }}
        slotProps={{ nav: { "aria-label": "Seções da loja", hide: { base: true, lg: false } } }}
      />
    </AppShellContext.Provider>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`classNames.nav` e `classNames.navItem` (o ativo por `data-active`); `slotProps.nav` dá o nome do `nav` e troca a faixa em que a fila some (`hide`, aqui abaixo de `lg`).",
      },
    },
  },
});

const siteNav: NavConfig = [
  {
    id: "site",
    items: [
      { id: "features", label: "Recursos", href: "#recursos" },
      { id: "pricing", label: "Planos", href: "#planos" },
      { id: "customers", label: "Clientes", href: "#clientes" },
      { id: "help", label: "Ajuda", href: "#ajuda" },
    ],
  },
];

export const MenuDeCelularForaDaCasca = meta.story({
  name: "Menu de celular fora da casca",
  tags: ["new"],
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Fora de um `AppShell` (página de apresentação, site), a barra com `nav` traz o próprio menu: abaixo do breakpoint de celular (`md`, 768px) a fila em linha some e um botão no fim da barra abre a mesma navegação numa gaveta, com a marca no cabeçalho. Escolher um item fecha a gaveta. `slotProps.mobileMenu` põe a chamada da página no rodapé; `mobileMenu={false}` desliga.",
      },
    },
  },
  render: () => (
    // Fora da casca do decorador: a barra de um site.
    <AppShellContext.Provider value={null}>
      <AppBar
        brand={storeBrand}
        brandHref="#inicio"
        nav={siteNav}
        activeId="features"
        slotProps={{
          mobileMenu: { footer: <Button block>Começar agora</Button> },
        }}
      />
    </AppShellContext.Provider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A gaveta vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);

    const menuButton = canvas.getByRole("button", { name: "Abrir menu" });
    await expect(menuButton).toBeVisible();
    await userEvent.click(menuButton);
    const drawer = await body.findByRole("dialog");
    await expect(within(drawer).getByText("Loja Centro")).toBeVisible();
    await expect(within(drawer).getByRole("button", { name: "Começar agora" })).toBeVisible();
    await userEvent.click(within(drawer).getByRole("link", { name: "Planos" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
});

const panelNav: NavConfig = [
  {
    id: "site",
    items: [
      {
        id: "product",
        label: "Produto",
        layout: "panel",
        children: [
          {
            id: "orders",
            label: "Pedidos",
            href: "#pedidos",
            icon: <PackageIcon aria-hidden />,
            description: "Do carrinho à entrega, com o estado de cada etapa.",
          },
          {
            id: "stock",
            label: "Estoque",
            href: "#estoque",
            icon: <BoxesIcon aria-hidden />,
            description: "Saldo por depósito e aviso de reposição.",
          },
          {
            id: "deliveries",
            label: "Entregas",
            href: "#entregas",
            icon: <TruckIcon aria-hidden />,
            description: "Rotas do dia e rastreio para o cliente.",
          },
          {
            id: "invoices",
            label: "Faturas",
            href: "#faturas",
            icon: <FileTextIcon aria-hidden />,
            description: "Emissão, cobrança e conciliação, com o aviso de vencimento por e-mail.",
            disabled: "Disponível no plano Loja",
          },
        ],
        featured: {
          title: "Novidades de dezembro",
          description: "Etiquetas em lote e rastreio por remessa.",
          href: "#novidades",
        },
      },
      {
        id: "resources",
        label: "Recursos",
        layout: "panel",
        children: [
          {
            id: "learn",
            label: "Aprender",
            children: [
              { id: "guides", label: "Guias", href: "#guias", description: "Passo a passo." },
              { id: "cases", label: "Casos de clientes", href: "#casos" },
            ],
          },
          {
            id: "support",
            label: "Suporte",
            children: [
              { id: "help", label: "Central de ajuda", href: "#ajuda" },
              { id: "status", label: "Estado do serviço", href: "#status" },
            ],
          },
        ],
      },
      { id: "pricing", label: "Planos", href: "#planos" },
    ],
  },
];

export const MenuComPainel = meta.story({
  name: "Menu com painel",
  tags: ["new"],
  parameters: {
    docs: {
      description: {
        story:
          'O grupo com `layout: "panel"` abre um painel largo de site: os links com `icon` e `description`, cada grupo de dentro numa coluna com título e o `featured` no fim. Um painel só serve aos grupos: trocar de grupo o move e redimensiona, sem fechar. No celular a fila some e os mesmos grupos abrem na gaveta, como lista.',
      },
    },
  },
  render: () => (
    <AppShellContext.Provider value={null}>
      <div className="min-h-96">
        <AppBar brand={storeBrand} brandHref="#inicio" nav={panelNav} activeId="stock" />
      </div>
    </AppShellContext.Provider>
  ),
  // O crítico: o gatilho é um botão que expande (não um menu), o painel traz
  // links comuns, Esc fecha e devolve o foco.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Produto" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveAttribute("data-active");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const current = await body.findByRole("link", { name: /^Estoque/ });
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(body.queryByRole("menu")).not.toBeInTheDocument();
    await expect(body.getByRole("link", { name: /^Faturas/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    await expect(trigger).toHaveFocus();
  },
});
