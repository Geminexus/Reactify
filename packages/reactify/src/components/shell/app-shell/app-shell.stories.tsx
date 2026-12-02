import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  BarChart3Icon,
  BoxesIcon,
  FileTextIcon,
  KeyRoundIcon,
  PackageIcon,
  PlugIcon,
  PlusIcon,
  ShoppingCartIcon,
  TruckIcon,
  UsersIcon,
  WarehouseIcon,
} from "lucide-react";

import { AppShell, type NavSection } from "./app-shell";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { Page } from "../page/page";
import { orderPage } from "../page/order-page.fixtures";
import { ProductGrid } from "../../content/card/product-card.fixtures";

const storeNav: NavSection[] = [
  {
    id: "store",
    items: [
      { id: "orders", label: "Pedidos", icon: <ShoppingCartIcon />, href: "/pedidos", badge: 3 },
      { id: "customers", label: "Clientes", icon: <UsersIcon />, href: "/clientes" },
      { id: "invoices", label: "Faturas", icon: <FileTextIcon />, href: "/faturas" },
      { id: "reports", label: "Relatórios", icon: <BarChart3Icon />, href: "/relatorios" },
    ],
  },
];

const adminNav: NavSection[] = [
  {
    id: "catalog",
    label: "Cadastros",
    items: [
      { id: "products", label: "Produtos", icon: <PackageIcon />, href: "/admin/produtos" },
      { id: "stock", label: "Estoque", icon: <BoxesIcon />, href: "/admin/estoque" },
      {
        id: "warehouses",
        label: "Depósitos",
        icon: <WarehouseIcon />,
        href: "/admin/depositos",
      },
      {
        id: "carriers",
        label: "Transportadoras",
        icon: <TruckIcon />,
        href: "/admin/transportadoras",
      },
    ],
  },
  {
    id: "access",
    label: "Integração e acesso",
    items: [
      { id: "integrations", label: "Integrações", icon: <PlugIcon />, href: "/admin/integracoes" },
      {
        id: "api-keys",
        label: "Chaves de API",
        icon: <KeyRoundIcon />,
        href: "/admin/chaves",
      },
      { id: "users", label: "Usuários", icon: <UsersIcon />, href: "/admin/usuarios" },
    ],
  },
];

/** Marca neutra de exemplo: um sinal na cor de marca e um nome fictício. */
function Brand() {
  return (
    <span className="flex items-center gap-2 text-title text-foreground">
      <span aria-hidden className="size-2.5 rounded-sm bg-brand" />
      Acme
    </span>
  );
}

function UserChip() {
  return (
    <span className="flex items-center gap-2 rounded-md px-2 py-1.5 text-ui text-foreground">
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

/** Na vitrine, o link troca o item ativo em vez de navegar (sem router). */
function ShellDemo({ nav, initial }: { nav: NavSection[]; initial: string }) {
  const [activeId, setActiveId] = useState(initial);
  const active = nav.flatMap((section) => section.items).find((item) => item.id === activeId);
  const items = nav.flatMap((section) => section.items);
  const renderLink = (href: string, children: ReactNode, props: LinkRenderProps) => (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        const item = items.find((candidate) => candidate.href === href);
        if (item) setActiveId(item.id);
      }}
    >
      {children}
    </a>
  );
  return (
    <KitProvider linkRenderer={renderLink}>
      <AppShell nav={nav} activeId={activeId} brand={<Brand />} user={<UserChip />}>
        {activeId === "orders" ? (
          <Page {...orderPage} />
        ) : activeId === "products" ? (
          <Page
            title="Produtos"
            icon={active?.icon}
            description="Seis produtos ativos no catálogo."
            primaryAction={{ id: "new", label: "Novo produto", icon: <PlusIcon />, onSelect: fn() }}
          >
            <ProductGrid />
          </Page>
        ) : (
          <Page
            title={active?.label ?? ""}
            icon={active?.icon}
            description="Conteúdo da página aberta."
          />
        )}
      </AppShell>
    </KitProvider>
  );
}

const meta = {
  title: "Cascas/AppShell",
  component: AppShell,
  args: {
    nav: storeNav,
    activeId: "orders",
    children: null,
  },
  argTypes: {
    nav: {
      control: "object",
      description: "Grupos de navegação: `label` opcional e itens com ícone, `href` e `badge`.",
    },
    activeId: { control: "text", description: "`id` do item da página aberta." },
    brand: { control: false, description: "Marca do produto." },
    user: { control: false, description: "Conta da pessoa." },
    label: {
      control: "text",
      description: "Nome acessível da navegação.",
      table: { defaultValue: { summary: "Navegação principal" } },
    },
    children: { control: false, description: "Conteúdo da página." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Casca do app com navegação por configuração. Barra lateral no desktop; no celular, barra inferior com até cinco itens ou menu lateral com mais.

**Responsividade**
- A partir de 768px de tela (\`md\`): barra lateral fixa de 240px à esquerda, com a marca, os grupos e a conta.
- Abaixo de 768px: a lateral some e entra uma barra no topo, de 56px, com a marca e a conta. Com até cinco itens, a navegação vira barra inferior (ao alcance do polegar) e o conteúdo ganha respiro embaixo para não ficar atrás dela; com mais de cinco, um botão "Abrir menu" no topo abre a navegação num painel lateral.
- Abaixo de 768px, cada item tem 44px de altura; a partir de 768px, 36px.

**Quando usar**
- Uma vez, na raiz de cada área do app (a loja e a administração, por exemplo), com a config de navegação dela.

**Quando não usar**
- Para abas dentro de uma página: use as abas da \`Page\`.
- Para navegação de um assistente passo a passo: use o \`Stepper\`.`,
      },
    },
  },
  render: (args) => <ShellDemo nav={args.nav as NavSection[]} initial={args.activeId} />,
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Loja: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Área de quem vende: quatro itens, sem grupos, um com contador. Aberta na página de um pedido (a mesma da story “Página completa” da Page).",
      },
    },
  },
  args: { nav: storeNav, activeId: "orders" },
};

export const Admin: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Área de quem configura: sete itens em dois grupos. Aberta no catálogo, com a grade de produtos do Card.",
      },
    },
  },
  args: { nav: adminNav, activeId: "products" },
};

export const LojaCelular: Story = {
  name: "Loja no celular",
  parameters: {
    docs: { description: { story: "Até cinco itens: barra inferior ao alcance do polegar." } },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { nav: storeNav, activeId: "reports" },
};

export const AdminCelular: Story = {
  name: "Admin no celular",
  parameters: {
    docs: { description: { story: "Mais de cinco itens: menu lateral pela barra do topo." } },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { nav: adminNav, activeId: "api-keys" },
};
