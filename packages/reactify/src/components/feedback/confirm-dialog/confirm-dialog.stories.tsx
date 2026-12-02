import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Button } from "../../actions/button/button";
import { confirm, ConfirmHost } from "./confirm-dialog";

const meta = {
  title: "Feedback/confirm()",
  // O host vem com o `KitProvider` (o decorator da vitrine o monta).
  component: ConfirmHost,
  parameters: {
    docs: {
      description: {
        component: `Confirmação imperativa: \`await confirm({ title, description, confirmLabel, cancelLabel, destructive })\` resolve \`true\` ou \`false\`. Abre o \`Dialog\` do kit, centrado também no celular. O host vem com o \`KitProvider\`; sem ele, \`confirm()\` rejeita.

**Quando usar**
- Antes de apagar ou interromper algo que não dá para desfazer; o botão repete o verbo.

**Quando não usar**
- Para ação reversível: faça direto e ofereça desfazer num \`toast\`.
- Para diálogo com alteração não salva: use \`confirmOnClose\` do \`Dialog\` (o \`FormDialog\` já liga).`,
      },
    },
  },
} satisfies Meta<typeof ConfirmHost>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo({
  destructive,
  title,
  description,
}: {
  destructive: boolean;
  title: string;
  description: string;
}) {
  const [answer, setAnswer] = useState<string>("sem resposta");
  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="flat"
        color={destructive ? "destructive" : "primary"}
        onClick={async () => {
          const ok = await confirm({
            title,
            description,
            confirmLabel: destructive ? "Excluir agente" : "Executar agente",
            destructive,
          });
          setAnswer(ok ? "confirmou" : "cancelou");
        }}
      >
        {destructive ? "Excluir agente" : "Executar agente"}
      </Button>
      <p className="text-meta text-muted-foreground">Resposta: {answer}</p>
    </div>
  );
}

export const Playground: Story = {
  render: () => (
    <Demo
      destructive
      title="Excluir o agente Triagem de chamados?"
      description="As 128 execuções e os arquivos gerados por ele também saem. Não dá para desfazer."
    />
  ),
};

export const NaoDestrutiva: Story = {
  name: "Não destrutiva",
  render: () => (
    <Demo
      destructive={false}
      title="Executar o agente agora?"
      description="Ele vai usar o orçamento do mês."
    />
  ),
};

export const TextosLongos: Story = {
  name: "Textos longos",
  render: () => (
    <Demo
      destructive
      title="Excluir o agente de conferência de notas fiscais eletrônicas de fornecedores internacionais?"
      description="As execuções, os arquivos gerados e as automações que dependem dele também saem. Não dá para desfazer depois de confirmar."
    />
  ),
};

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[358px]">
        <Story />
      </div>
    ),
  ],
  render: Playground.render,
};
