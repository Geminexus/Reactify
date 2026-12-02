import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FilePlusIcon, SendIcon, SettingsIcon, ShoppingCartIcon, UsersIcon } from "lucide-react";
import { fn, userEvent, within } from "storybook/test";

import { Button } from "../../actions/button/button";
import { CommandPalette } from "./command-palette";

const meta = {
  title: "Navegação/CommandPalette",
  component: CommandPalette,
  args: {
    open: false,
    onOpenChange: fn(),
    recent: ["settings", "send"],
    groups: [
      {
        id: "orders",
        label: "Pedidos",
        items: [
          {
            id: "send",
            label: "Enviar pedido",
            icon: <SendIcon />,
            shortcut: ["Ctrl", "Enter"],
            onSelect: fn(),
          },
          {
            id: "new",
            label: "Criar pedido",
            icon: <ShoppingCartIcon />,
            shortcut: ["Ctrl", "Shift", "N"],
            onSelect: fn(),
          },
        ],
      },
      {
        id: "files",
        label: "Arquivos",
        items: [{ id: "upload", label: "Enviar arquivo", icon: <FilePlusIcon />, onSelect: fn() }],
      },
      {
        id: "account",
        label: "Conta",
        items: [
          {
            id: "settings",
            label: "Abrir configurações",
            icon: <SettingsIcon />,
            shortcut: ["Ctrl", ","],
            onSelect: fn(),
          },
          { id: "members", label: "Gerenciar membros", icon: <UsersIcon />, onSelect: fn() },
        ],
      },
    ],
  },
  argTypes: {
    open: { control: "boolean", description: "Estado controlado." },
    onOpenChange: { action: "onOpenChange" },
    groups: {
      control: "object",
      description:
        "Grupos (`id`, `label`, `items`). Cada item é uma `ActionConfig` com `shortcut` opcional; `show: false` oculta.",
    },
    recent: {
      control: "object",
      description:
        "Ids dos comandos recentes, do mais novo ao mais antigo; vão ao grupo Recentes, no topo, sem repetir no grupo de origem.",
    },
    placeholder: {
      control: "text",
      table: { defaultValue: { summary: "Buscar ação…" } },
      description: "Texto do campo de busca.",
    },
    shortcut: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description: "Liga o atalho Ctrl+K / ⌘K.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Busca e executa ações de qualquer ponto. Ctrl+K / ⌘K abre e fecha (também com o foco num campo); o botão Fechar, Esc ou clique fora fecham, e o foco volta para onde estava. Enter executa o comando ativo e fecha.

Os comandos usados por último (\`recent\`) sobem para o grupo Recentes, sem repetir no grupo de origem. O atalho de cada comando (\`shortcut\`) só aparece: quem o liga é o app.

**Responsividade**
- Abaixo de 768px de tela (\`md\`), a caixa fica a 16px do topo, longe do teclado virtual; a partir de 768px, desce para um terço da altura.
- A partir de 640px (\`sm\`), a caixa tem no máximo 576px de largura; abaixo disso, ocupa a largura da tela menos a margem.
- Os itens têm 44px de altura abaixo de 768px e 36px a partir de 768px.

**Quando usar**
- Muitas ações espalhadas pelo app que a pessoa conhece pelo nome.

**Quando não usar**
- Para poucas ações de um item: use \`ActionMenu\`.`,
      },
    },
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paleta com estado de verdade: o atalho, o Esc e o clique fora funcionam na vitrine. */
function StatefulRender({
  initialOpen,
  ...args
}: React.ComponentProps<typeof CommandPalette> & { initialOpen: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <>
      <Button variant="outlined" color="neutral" onClick={() => setOpen(true)}>
        Abrir paleta (Ctrl+K)
      </Button>
      <CommandPalette
        {...args}
        open={open}
        onOpenChange={(next) => {
          args.onOpenChange(next);
          setOpen(next);
        }}
      />
    </>
  );
}

/** Aberta, com grupos, recentes e atalhos. */
export const Padrao: Story = {
  name: "Padrão",
  render: (args) => <StatefulRender {...args} initialOpen />,
};

/** Fechada: abre pelo botão ou por Ctrl+K / ⌘K. */
export const PorBotao: Story = {
  name: "Por botão",
  render: (args) => <StatefulRender {...args} initialOpen={false} />,
};

/** Uma busca que nada casa: o estado vazio vem das mensagens do kit. */
export const SemResultado: Story = {
  name: "Sem resultado",
  render: (args) => <StatefulRender {...args} initialOpen />,
  // A paleta vai para um portal no body, fora do canvas da story.
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.type(await body.findByRole("combobox"), "relatório trimestral");
  },
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => <StatefulRender {...args} initialOpen />,
};
