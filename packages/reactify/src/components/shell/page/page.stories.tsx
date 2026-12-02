import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  CopyIcon,
  DownloadIcon,
  PlusIcon,
  StoreIcon,
  Trash2Icon,
  TruckIcon,
  UserIcon,
  XIcon,
} from "lucide-react";

import { Page } from "./page";
import { orderPage } from "./order-page.fixtures";
import { Section } from "../section/section";
import { Breadcrumbs } from "../../navigation/breadcrumbs/breadcrumbs";
import { StatusBadge } from "../../data/status-badge/status-badge";

const meta = {
  title: "Cascas/Page",
  component: Page,
  args: {
    title: "Mercado Central",
    description: "Cliente desde 2019 · rede de quatro lojas em Goiânia e Anápolis.",
    icon: <StoreIcon />,
    primaryAction: { id: "new-order", label: "Novo pedido", icon: <PlusIcon />, onSelect: fn() },
    actions: [
      { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
      { id: "export", label: "Exportar", icon: <DownloadIcon />, onSelect: fn() },
      {
        id: "delete",
        label: "Excluir cliente",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
      },
    ],
    children: (
      <Section title="Contato principal" description="Quem recebe as faturas e os avisos.">
        <p className="max-w-[70ch] text-body">
          Ana Ribeiro, gerente de compras · ana.ribeiro@example.com · (62) 3200-1234
        </p>
      </Section>
    ),
  },
  argTypes: {
    breadcrumbs: {
      control: false,
      description: "Trilha até a página (`Breadcrumbs`), acima do cabeçalho.",
    },
    title: { control: "text", description: "Nome da página ou do recurso; título longo quebra." },
    meta: {
      control: false,
      description:
        "Linha de identificação: o código curto (“PED-1042”, mono) e o carimbo de estado.",
    },
    description: { control: "text", description: "Uma ou duas frases sobre a página." },
    icon: {
      control: false,
      description: "Ícone (elemento de qualquer biblioteca) ao lado do título.",
    },
    actions: {
      control: "object",
      description: "Ações na `ActionBar` do cabeçalho; a destrutiva vai para “Mais ações”.",
    },
    primaryAction: { control: "object", description: "A ação principal, sempre à vista." },
    tabs: { control: "object", description: "Abas abaixo do cabeçalho (config do `Tabs` do kit)." },
    alerts: {
      control: "object",
      description: "Avisos fixos no topo (`Alert` do kit), cada um com `id`.",
    },
    fill: {
      control: "boolean",
      description: "Ocupa a altura toda e dá ao conteúdo o espaço restante.",
      table: { defaultValue: { summary: "false" } },
    },
    saveBar: {
      control: "object",
      description: "Barra de salvar: aparece só com `dirty`; “Descartar” chama `onReset`.",
    },
    children: { control: false, description: "Conteúdo da página." },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Estrutura de uma página: cabeçalho com ícone, título, descrição e ações; avisos; abas; conteúdo; e a barra de salvar quando há pendência.

**Responsividade**
- Abaixo de 640px de tela (\`sm\`), o cabeçalho empilha: título em cima, ações embaixo. A partir de 640px, as ações ficam ao lado do título e ocupam no máximo metade da largura.
- Abaixo de 768px (\`md\`), a página tem 16px de margem lateral; a partir de 768px, 32px.
- Abaixo de 640px, os botões da barra de salvar dividem a largura da tela; a partir de 640px, ficam no tamanho do rótulo.

**Quando usar**
- Em toda página dentro do \`AppShell\`.
- \`saveBar\` em página de edição sem diálogo (cadastro, ajustes).
- \`fill\` quando o conteúdo ocupa a altura (mapa, editor, quadro de tarefas).

**Quando não usar**
- Dentro de diálogo ou painel lateral: use o título do próprio \`Dialog\`.
- Para formulário curto: use o \`FormDialog\`, que já tem salvar e cancelar.`,
      },
    },
  },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Registro: Story = {
  name: "Registro",
  parameters: {
    docs: {
      description: {
        story:
          "Página de um registro: a trilha no topo e, ao lado do título, o código curto (como o número de um pedido) e o carimbo de estado.",
      },
    },
  },
  args: {
    breadcrumbs: (
      <Breadcrumbs items={[{ label: "Pedidos", href: "#/pedidos" }, { label: "PED-1042" }]} />
    ),
    title: "Reposição de dezembro · Mercado Central",
    meta: (
      <>
        <span className="font-mono text-foreground">PED-1042</span>
        <StatusBadge stamp status="running" />
        <span>Separação iniciada às 18:40</span>
      </>
    ),
    description: undefined,
    icon: undefined,
    primaryAction: {
      id: "cancel",
      label: "Cancelar pedido",
      icon: <XIcon />,
      destructive: true,
      onSelect: fn(),
    },
    actions: [
      { id: "customer", label: "Abrir cliente", icon: <UserIcon />, href: "#/clientes/42" },
    ],
    children: (
      <Section title="Itens" description="O que já foi separado no depósito.">
        <p className="text-body text-muted-foreground">A lista de itens do pedido entra aqui.</p>
      </Section>
    ),
  },
};

export const ComAbasEAvisos: Story = {
  name: "Com abas e avisos",
  args: {
    tabs: {
      label: "Seções do cliente",
      tabs: [
        { value: "data", label: "Dados" },
        { value: "orders", label: "Pedidos", count: 1284 },
        { value: "invoices", label: "Faturas", count: 36 },
      ],
    },
    alerts: [
      {
        id: "certificate",
        tone: "warning",
        title: "O certificado de emissão de notas fiscais vence em 3 dias.",
        children: "Renove em Configurações para seguir faturando os pedidos deste cliente.",
      },
    ],
  },
};

export const Completa: Story = {
  name: "Página completa",
  parameters: {
    docs: {
      description: {
        story:
          "Tudo junto: trilha, código e carimbo, ações, abas, aviso e várias seções (uma em quadro). Veja no celular como o cabeçalho empilha.",
      },
    },
  },
  args: { ...orderPage, icon: undefined },
};

/** Edição com estado: alterar marca pendência; salvar e descartar a resolvem. */
function EditingPage() {
  const saved = "Frete grátis acima de R$ 299,90 para as regiões Sul e Sudeste.";
  const [value, setValue] = useState(saved);
  const [stored, setStored] = useState(saved);
  const [saving, setSaving] = useState(false);
  return (
    <Page
      title="Política de frete"
      icon={<TruckIcon />}
      description="Altere as regras para ver a barra de salvar."
      saveBar={{
        dirty: value !== stored,
        saving,
        onReset: () => setValue(stored),
        onSave: () => {
          setSaving(true);
          setTimeout(() => {
            setStored(value);
            setSaving(false);
          }, 900);
        },
      }}
    >
      <label className="flex max-w-xl flex-col gap-2 text-ui">
        Regras
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          rows={5}
          className="rounded-md border border-input bg-card p-3 text-body outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush"
        />
      </label>
    </Page>
  );
}

export const BarraDeSalvar: Story = {
  name: "Barra de salvar",
  parameters: {
    docs: {
      description: {
        story: "Aparece só com alteração pendente; “Descartar” volta ao que estava salvo.",
      },
    },
  },
  render: () => <EditingPage />,
};

export const Preenchendo: Story = {
  name: "Preenchendo a altura",
  parameters: {
    docs: {
      description: {
        story: "`fill`: o conteúdo ocupa o espaço restante, como um mapa ou um quadro de tarefas.",
      },
    },
  },
  args: {
    fill: true,
    actions: [],
    children: (
      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border text-meta text-muted-foreground">
        Mapa das entregas do dia
      </div>
    ),
  },
  render: (args) => (
    <div className="h-[32rem]">
      <Page {...args} />
    </div>
  ),
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
};

const longTitle =
  "Relatório de conciliação bancária das filiais da região Centro-Oeste com integração ao ERP_financeiro_consolidado_2026";

export const TextosLongos: Story = {
  name: "Textos longos",
  parameters: {
    docs: {
      description: {
        story:
          "Título longo quebra linha inteiro, inclusive palavra sem espaço; as ações não são empurradas para fora.",
      },
    },
  },
  args: {
    title: longTitle,
    description:
      "Concilia os extratos de todas as contas das filiais, cruza com os lançamentos do ERP e aponta as divergências acima do limite configurado para a controladoria revisar.",
  },
};

export const TextosLongosCelular: Story = {
  name: "Textos longos no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { title: longTitle, saveBar: { dirty: true, onSave: fn(), onReset: fn() } },
};
