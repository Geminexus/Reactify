import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  HistoryIcon,
  PencilIcon,
  SquareIcon,
  Trash2Icon,
} from "lucide-react";
import { fn } from "storybook/test";

import { ActionMenu, type ActionConfig } from "./action-menu";

const agentActions: ActionConfig[] = [
  { id: "edit", label: "Editar instruções", icon: <PencilIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  { id: "history", label: "Ver execuções", icon: <HistoryIcon />, onSelect: fn() },
  { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
  {
    id: "delete",
    label: "Excluir agente",
    icon: <Trash2Icon />,
    destructive: true,
    onSelect: fn(),
  },
];

const meta = {
  title: "Ações/ActionMenu",
  component: ActionMenu,
  args: {
    actions: agentActions,
    label: "Mais ações",
  },
  argTypes: {
    actions: {
      control: "object",
      description:
        "Lista de `ActionConfig`: `id`, `label`, `icon?`, `onSelect`, `show?`, `disabled?` (texto vira o motivo) e `destructive?`.",
    },
    label: { control: "text", description: "Nome acessível do botão que abre o menu." },
  },
  parameters: {
    docs: {
      description: {
        component: `Reúne as ações de uma entidade atrás do botão de reticências. As ações vêm por configuração; \`show: false\` tira a ação, e \`disabled\` com texto explica por que ela não está disponível.

**Quando usar**
- Na linha de uma tabela ou no cartão de uma entidade, com três ou mais ações.
- Para as ações que não cabem na \`ActionBar\` (ela usa este menu no "Mais ações").

**Quando não usar**
- Para a ação principal da tela: ela fica à vista, num \`Button\` \`primary\`.
- Para uma ou duas ações: mostre os botões.
- Para escolher um valor (filtro, ordenação): use um select.`,
      },
    },
  },
} satisfies Meta<typeof ActionMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const NaLinhaDaExecucao: Story = {
  name: "Na linha de uma execução",
  render: (args) => (
    <div className="flex w-[34rem] items-center justify-between gap-4 rounded-md border bg-card px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="text-ui text-foreground">Resumo semanal de chamados</span>
        <span className="text-meta text-muted-foreground tabular-nums">
          Concluído · 2 min 14 s · US$ 0,031
        </span>
      </div>
      <ActionMenu {...args} />
    </div>
  ),
  args: {
    actions: [
      { id: "open", label: "Abrir execução", icon: <HistoryIcon />, onSelect: fn() },
      { id: "download", label: "Baixar arquivos", icon: <DownloadIcon />, onSelect: fn() },
      { id: "rerun", label: "Executar de novo", icon: <CopyIcon />, onSelect: fn() },
    ],
  },
};

export const ComMotivo: Story = {
  name: "Desabilitada com motivo",
  parameters: {
    docs: {
      description: {
        story:
          "No menu o motivo aparece abaixo do rótulo, legível também no celular, onde tooltip não abre.",
      },
    },
  },
  args: {
    actions: [
      { id: "edit", label: "Editar instruções", icon: <PencilIcon />, onSelect: fn() },
      {
        id: "stop",
        label: "Interromper execução",
        icon: <SquareIcon />,
        destructive: true,
        disabled: "A execução já terminou.",
        onSelect: fn(),
      },
      {
        id: "download",
        label: "Baixar arquivos",
        icon: <DownloadIcon />,
        disabled: "Esta execução não gerou arquivos.",
        onSelect: fn(),
      },
    ],
  },
};

export const ComAcaoOculta: Story = {
  name: "Ação oculta por permissão",
  parameters: {
    docs: {
      description: {
        story: "`show: false` tira a ação: quem não pode excluir nem vê a opção.",
      },
    },
  },
  args: {
    actions: agentActions.map((action) =>
      action.id === "delete" ? { ...action, show: false } : action,
    ),
  },
};
