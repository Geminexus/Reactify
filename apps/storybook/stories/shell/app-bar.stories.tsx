import { useState } from "react";
import {
  FileTextIcon,
  PlusIcon,
  SearchIcon,
  ShoppingCartIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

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
