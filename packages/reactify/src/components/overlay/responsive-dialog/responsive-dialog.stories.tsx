import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";

import { Button } from "../../actions/button/button";
import { confirm } from "../../feedback/confirm-dialog/confirm-dialog";
import { ConfirmHost } from "../../feedback/confirm-dialog/confirm-dialog";
import { ResponsiveDialog } from "./responsive-dialog";

const meta = {
  title: "Overlay/ResponsiveDialog",
  component: ResponsiveDialog,
  decorators: [
    (Story) => (
      <>
        <Story />
        <ConfirmHost />
      </>
    ),
  ],
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Renomear agente",
    description: "O nome aparece nas execuções e nas automações.",
    size: "md",
  },
  argTypes: {
    open: { control: "boolean", description: "Estado controlado." },
    onOpenChange: { action: "onOpenChange" },
    title: { control: "text", description: "Título; é o nome acessível do diálogo." },
    description: { control: "text", description: "Frase de apoio opcional." },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Largura no desktop.",
      table: { defaultValue: { summary: "md" } },
    },
    footer: { control: false, description: "Ações do rodapé." },
    children: { control: false, description: "Corpo; rola quando passa da altura." },
    onAttemptClose: {
      control: false,
      description:
        "Chamado em toda tentativa de fechar (Esc, clique fora, Fechar, arrastar o sheet). `false` mantém aberto; aceita `Promise<boolean>`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Diálogo no desktop e bottom-sheet abaixo de \`md\`.

**Quando usar**
- Tarefa curta que precisa de foco: editar, confirmar, escolher.
- Formulário com dados que não podem se perder: use \`onAttemptClose\`.

**Quando não usar**
- Para uma pergunta de sim ou não destrutiva: use \`confirm()\`.
- Para conteúdo longo ou navegável: faça uma página.`,
      },
    },
  },
} satisfies Meta<typeof ResponsiveDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(props: React.ComponentProps<typeof ResponsiveDialog>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        Renomear agente
      </Button>
      <ResponsiveDialog {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}

const footer = (
  <Button variant="flat" color="primary">
    Salvar nome
  </Button>
);

export const Playground: Story = {
  render: (args) => (
    <Demo {...args} footer={footer}>
      <input
        aria-label="Nome do agente"
        defaultValue="Triagem de chamados"
        className="h-11 w-full rounded-md border border-input bg-background px-3 text-body"
      />
    </Demo>
  ),
};

export const ComGuardaDeFechamento: Story = {
  name: "Com guarda de fechamento",
  parameters: {
    docs: {
      description: {
        story: "Esc, clique fora e Fechar pedem confirmação antes de descartar o que foi digitado.",
      },
    },
  },
  render: (args) => (
    <Demo
      {...args}
      footer={footer}
      onAttemptClose={() =>
        confirm({
          title: "Descartar as alterações?",
          description: "O novo nome ainda não foi salvo.",
          confirmLabel: "Descartar alterações",
          destructive: true,
        })
      }
    >
      <input
        aria-label="Nome do agente"
        defaultValue="Triagem de chamados"
        className="h-11 w-full rounded-md border border-input bg-background px-3 text-body"
      />
    </Demo>
  ),
};

export const TextosLongos: Story = {
  name: "Textos longos",
  render: (args) => (
    <Demo
      {...args}
      title="Renomear o agente de conferência de notas fiscais eletrônicas de fornecedores internacionais"
      description="O nome novo aparece em todas as execuções, nas automações que dependem deste agente e nos relatórios mensais de custo."
      footer={footer}
    >
      <p className="text-body">
        {Array.from(
          { length: 12 },
          () => "Linha de conteúdo longo para testar a rolagem do corpo.",
        ).join(" ")}
      </p>
    </Demo>
  ),
};

export const Celular: Story = {
  name: "Celular (bottom-sheet)",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: Playground.render,
};
