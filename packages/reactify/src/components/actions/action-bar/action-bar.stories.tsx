import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  HistoryIcon,
  PencilIcon,
  PlayIcon,
  Share2Icon,
  Trash2Icon,
} from "lucide-react";
import { fn } from "storybook/test";

import { ActionBar } from "./action-bar";
import type { ActionConfig } from "../action-menu/action-menu";

const runAgent: ActionConfig = {
  id: "run",
  label: "Executar agente",
  icon: <PlayIcon />,
  onSelect: fn(),
};

const agentActions: ActionConfig[] = [
  { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  { id: "history", label: "Ver execuções", icon: <HistoryIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
  { id: "share", label: "Compartilhar", icon: <Share2Icon />, show: false, onSelect: fn() },
  {
    id: "delete",
    label: "Excluir agente",
    icon: <Trash2Icon />,
    destructive: true,
    onSelect: fn(),
  },
];

const meta = {
  title: "Ações/ActionBar",
  component: ActionBar,
  args: {
    primary: runAgent,
    actions: agentActions,
    overflowBelow: 640,
  },
  argTypes: {
    primary: {
      control: "object",
      description: "A ação principal; fica sempre à vista, no fim da barra.",
    },
    actions: {
      control: "object",
      description: "As demais ações, como `ActionConfig`. Destrutivas vão sempre para o menu.",
    },
    overflowBelow: {
      control: { type: "number", step: 8 },
      description:
        'Largura da própria barra (px) abaixo da qual só a primária fica à vista e o resto vai para "Mais ações". A barra ocupa a largura do contêiner.',
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Barra com as ações de uma página ou painel: as secundárias à vista, "Mais ações" e a primária no fim. Quando a barra fica mais estreita que \`overflowBelow\` (num painel, num diálogo ou no celular), só a primária continua à vista. A ação destrutiva nunca fica ao lado da primária: vai para o fim do menu. Se ela precisa ficar à vista, passe-a como \`primary\`, com \`destructive: true\`.

**Quando usar**
- No cabeçalho da página de uma entidade (agente, automação, arquivo).
- No rodapé de um painel com uma ação principal e algumas secundárias.

**Quando não usar**
- No envio de um formulário: use os \`Button\` do próprio formulário.
- Na linha de uma tabela: use só o \`ActionMenu\`, que ocupa menos.`,
      },
    },
  },
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const CabecalhoDoAgente: Story = {
  name: "Cabeçalho do agente",
  // Quatro secundárias e a primária pedem cerca de 780px; abaixo disso, recolhe.
  args: { overflowBelow: 780 },
  render: (args) => (
    <header className="flex w-full max-w-5xl flex-wrap items-end justify-between gap-4 border-b pb-4">
      <div className="flex flex-col gap-1">
        <span className="font-mono text-meta text-muted-foreground">AG-7F3C</span>
        <h1 className="text-heading text-foreground">Triagem de chamados</h1>
      </div>
      {/* A barra ocupa o espaço que sobra; a largura dela não depende do
          conteúdo, então o recolher não oscila. O mínimo cabe a barra
          recolhida; abaixo dele, ela desce para a linha de baixo. */}
      <div className="min-w-60 flex-1">
        <ActionBar {...args} />
      </div>
    </header>
  ),
};

export const PrimariaComMotivo: Story = {
  name: "Primária desabilitada com motivo",
  parameters: {
    docs: {
      description: {
        story:
          "Com `disabled` em texto, o botão segue focável e o motivo abre num tooltip no foco e no mouse.",
      },
    },
  },
  args: {
    primary: { ...runAgent, disabled: "Conecte uma credencial antes de executar." },
    actions: [
      { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
      {
        id: "download",
        label: "Baixar arquivos",
        icon: <DownloadIcon />,
        disabled: "Nenhuma execução gerou arquivos ainda.",
        onSelect: fn(),
      },
    ],
    overflowBelow: undefined,
  },
};

export const BarraNoCelular: Story = {
  name: "Barra no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  // A largura do celular também no modo Docs, onde o viewport não vale.
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'Com a barra mais estreita que `overflowBelow`, a primária ocupa a largura e as demais vão para "Mais ações". Os alvos têm 44px.',
      },
    },
  },
};
