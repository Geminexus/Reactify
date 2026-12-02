import type { Meta, StoryObj } from "@storybook/react-vite";
import { BoldIcon, DownloadIcon, ItalicIcon, LinkIcon, ListIcon, SaveIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Kbd, KbdGroup } from "../../../primitives/kbd";
import { Tooltip } from "./tooltip";

const meta = {
  title: "Overlay/Tooltip",
  component: Tooltip,
  args: { content: "Baixar a nota fiscal do pedido", side: "top", children: <span /> },
  argTypes: {
    content: { control: "text", description: "Texto curto da dica." },
    side: {
      control: "inline-radio",
      options: ["top", "right", "bottom", "left"],
      table: { defaultValue: { summary: "top" } },
      description: "Lado preferido; inverte se faltar espaço.",
    },
    children: { control: false, description: "O elemento interativo que ancora a dica." },
  },
  parameters: {
    docs: {
      description: {
        component: `Dica ao passar o mouse ou focar com o teclado.

**Quando usar**
- Explicar um botão só de ícone ou o motivo de uma ação desabilitada.
- Mostrar o atalho de teclado de uma ação.

**Quando não usar**
- Para informação essencial: no celular não há hover, então ela precisa estar visível.`,
      },
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="p-12">
      <Tooltip {...args}>
        <Button variant="text" color="neutral" size="icon" aria-label="Baixar nota fiscal">
          <DownloadIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  ),
};

const formatting = [
  { label: "Negrito", icon: <BoldIcon aria-hidden /> },
  { label: "Itálico", icon: <ItalicIcon aria-hidden /> },
  { label: "Inserir link", icon: <LinkIcon aria-hidden /> },
  { label: "Lista com marcadores", icon: <ListIcon aria-hidden /> },
];

export const BarraDeFormatacao: Story = {
  name: "Barra de formatação",
  parameters: {
    docs: {
      description: {
        story:
          "Uma fileira de botões só de ícone, como a de um editor de texto: cada um tem o próprio `aria-label` e a dica repete o nome para quem usa o mouse.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <div
        role="group"
        aria-label="Formatação da descrição do produto"
        className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
      >
        {formatting.map((item) => (
          <Tooltip key={item.label} content={item.label}>
            <Button variant="text" color="neutral" size="icon" aria-label={item.label}>
              {item.icon}
            </Button>
          </Tooltip>
        ))}
      </div>
    </div>
  ),
};

export const ComAtalho: Story = {
  name: "Com atalho de teclado",
  parameters: {
    docs: {
      description: {
        story: "`content` aceita qualquer nó: aqui, o rótulo e o atalho da ação.",
      },
    },
  },
  render: () => (
    <div className="p-12">
      <Tooltip
        content={
          <span className="flex items-center gap-2">
            Salvar rascunho
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>S</Kbd>
            </KbdGroup>
          </span>
        }
      >
        <Button variant="outlined" color="neutral" prependIcon={<SaveIcon />}>
          Salvar
        </Button>
      </Tooltip>
    </div>
  ),
};

export const TextoLongo: Story = {
  name: "Textos longos",
  render: (args) => (
    <div className="p-12">
      <Tooltip
        {...args}
        content="Este pedido não tem nota fiscal porque o faturamento foi cancelado antes da emissão. Fature de novo para gerar uma nota."
      >
        <Button variant="outlined" color="neutral">
          Baixar nota fiscal
        </Button>
      </Tooltip>
    </div>
  ),
};
