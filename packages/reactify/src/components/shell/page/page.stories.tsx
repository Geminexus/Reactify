import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BotIcon, CopyIcon, DownloadIcon, PlayIcon, SquareIcon, Trash2Icon } from "lucide-react";

import { Page } from "./page";
import { Section } from "../section/section";
import { Breadcrumbs } from "../../navigation/breadcrumbs/breadcrumbs";
import { StatusBadge } from "../../data/status-badge/status-badge";

const meta = {
  title: "Cascas/Page",
  component: Page,
  args: {
    title: "Atendente",
    description: "Responde dúvidas dos clientes com base na central de ajuda.",
    icon: <BotIcon />,
    primaryAction: { id: "run", label: "Executar agente", icon: <PlayIcon />, onSelect: fn() },
    actions: [
      { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
      { id: "export", label: "Exportar", icon: <DownloadIcon />, onSelect: fn() },
      {
        id: "delete",
        label: "Excluir agente",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
      },
    ],
    children: (
      <Section title="Instruções" description="O que o agente faz e como responde.">
        <p className="max-w-[70ch] text-body">
          Responda em português, com frases curtas. Quando não souber, diga que vai encaminhar a
          dúvida ao time de suporte.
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
        "Linha de identificação: o código curto (“Nº 4F2A9C”, mono) e o carimbo de estado.",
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

**Quando usar**
- Em toda página dentro do \`AppShell\`.
- \`saveBar\` em página de edição sem diálogo (configuração do agente, ajustes).
- \`fill\` quando o conteúdo ocupa a altura (conversa, editor de fluxo).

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

export const Execucao: Story = {
  name: "Execução",
  parameters: {
    docs: {
      description: {
        story:
          "Página de um registro: a trilha no topo e, ao lado do título, o código curto (como o número de uma ordem de serviço) e o carimbo de estado. No app, o código sai de `shortCode` e o carimbo é o `RunStatusStamp`.",
      },
    },
  },
  args: {
    breadcrumbs: (
      <Breadcrumbs
        items={[
          { label: "Execuções", href: "#/execucoes" },
          { label: "Triagem dos chamados de suporte" },
        ]}
      />
    ),
    title: "Triagem dos chamados de suporte",
    meta: (
      <>
        <span className="font-mono text-foreground">Nº 4F2A9C</span>
        <StatusBadge stamp status="running" />
        <span>Atendente · iniciada às 18:40</span>
      </>
    ),
    description: undefined,
    icon: undefined,
    primaryAction: {
      id: "stop",
      label: "Interromper",
      icon: <SquareIcon />,
      destructive: true,
      onSelect: fn(),
    },
    actions: [
      { id: "agent", label: "Abrir agente", icon: <BotIcon />, href: "#/agentes/atendente" },
    ],
    children: (
      <Section title="Etapas" description="O que a execução já fez.">
        <p className="text-body text-muted-foreground">A linha do tempo da execução entra aqui.</p>
      </Section>
    ),
  },
};

export const ComAbasEAvisos: Story = {
  name: "Com abas e avisos",
  args: {
    tabs: {
      label: "Seções do agente",
      tabs: [
        { value: "config", label: "Configuração" },
        { value: "runs", label: "Execuções", count: 1284 },
        { value: "files", label: "Arquivos", count: 36 },
      ],
    },
    alerts: [
      {
        id: "credential",
        tone: "warning",
        title: "A credencial do conector de e-mail vence em 3 dias.",
        children: "Atualize em Credenciais para o agente seguir enviando respostas.",
      },
    ],
  },
};

/** Edição com estado: alterar marca pendência; salvar e descartar a resolvem. */
function EditingPage() {
  const saved = "Responda em português, com frases curtas.";
  const [value, setValue] = useState(saved);
  const [stored, setStored] = useState(saved);
  const [saving, setSaving] = useState(false);
  return (
    <Page
      title="Atendente"
      icon={<BotIcon />}
      description="Altere as instruções para ver a barra de salvar."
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
        Instruções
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
        story: "`fill`: o conteúdo ocupa o espaço restante, como a conversa ou o editor de fluxo.",
      },
    },
  },
  args: {
    fill: true,
    actions: [],
    children: (
      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border text-meta text-muted-foreground">
        Área da conversa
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
  "Assistente de conciliação bancária das filiais da região Centro-Oeste com integração ao ERP_financeiro_consolidado_2026";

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
