import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ActivityIcon,
  BotIcon,
  FilesIcon,
  KeyRoundIcon,
  MessagesSquareIcon,
  PlugIcon,
  SparklesIcon,
  UsersIcon,
  WorkflowIcon,
  WrenchIcon,
} from "lucide-react";

import { AppShell, type NavSection } from "./app-shell";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { Page } from "../page/page";

const productNav: NavSection[] = [
  {
    id: "product",
    items: [
      { id: "conversations", label: "Conversas", icon: <MessagesSquareIcon />, href: "/conversas" },
      { id: "files", label: "Arquivos", icon: <FilesIcon />, href: "/arquivos" },
      { id: "automations", label: "Automações", icon: <WorkflowIcon />, href: "/automacoes" },
      { id: "activity", label: "Atividade", icon: <ActivityIcon />, href: "/atividade", badge: 3 },
    ],
  },
];

const adminNav: NavSection[] = [
  {
    id: "build",
    label: "Construção",
    items: [
      { id: "agents", label: "Agentes", icon: <BotIcon />, href: "/admin/agentes" },
      { id: "skills", label: "Skills", icon: <SparklesIcon />, href: "/admin/skills" },
      {
        id: "capabilities",
        label: "Capacidades",
        icon: <WrenchIcon />,
        href: "/admin/capacidades",
      },
    ],
  },
  {
    id: "access",
    label: "Integração e acesso",
    items: [
      { id: "connectors", label: "Conectores", icon: <PlugIcon />, href: "/admin/conectores" },
      {
        id: "credentials",
        label: "Credenciais",
        icon: <KeyRoundIcon />,
        href: "/admin/credenciais",
      },
      { id: "users", label: "Usuários", icon: <UsersIcon />, href: "/admin/usuarios" },
    ],
  },
];

function Brand() {
  return (
    <span className="flex items-center gap-2 text-title text-foreground">
      <span aria-hidden className="size-2.5 rounded-sm bg-brand" />
      monorepo de origem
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
        <Page
          title={active?.label ?? ""}
          icon={active?.icon}
          description="Conteúdo da página aberta."
        />
      </AppShell>
    </KitProvider>
  );
}

const meta = {
  title: "Cascas/AppShell",
  component: AppShell,
  args: {
    nav: productNav,
    activeId: "conversations",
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

**Quando usar**
- Uma vez, na raiz de cada superfície (Produto e Admin), com a config de navegação dela.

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

export const Produto: Story = {
  parameters: {
    docs: {
      description: { story: "Superfície de quem usa os agentes: quatro itens, sem grupos." },
    },
  },
  args: { nav: productNav, activeId: "conversations" },
};

export const Admin: Story = {
  parameters: {
    docs: { description: { story: "Superfície de quem configura: seis itens em dois grupos." } },
  },
  args: { nav: adminNav, activeId: "agents" },
};

export const ProdutoCelular: Story = {
  name: "Produto no celular",
  parameters: {
    docs: { description: { story: "Até cinco itens: barra inferior ao alcance do polegar." } },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { nav: productNav, activeId: "activity" },
};

export const AdminCelular: Story = {
  name: "Admin no celular",
  parameters: {
    docs: { description: { story: "Mais de cinco itens: menu lateral pela barra do topo." } },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { nav: adminNav, activeId: "credentials" },
};
