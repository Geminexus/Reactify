import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Button } from "../../actions/button/button";
import { confirm, ConfirmHost, type ConfirmOptions } from "./confirm-dialog";

const meta = {
  title: "Feedback/confirm()",
  // O host vem com o `KitProvider` (o decorator da vitrine o monta).
  component: ConfirmHost,
  parameters: {
    docs: {
      description: {
        component: `Confirmação imperativa: \`await confirm({ title, description, confirmLabel, cancelLabel, destructive })\` resolve \`true\` ou \`false\`. Abre o \`Dialog\` do kit, centrado também no celular. O host vem com o \`KitProvider\`; sem ele, \`confirm()\` rejeita.

**Responsividade**
- Centrada em qualquer tela: abaixo de 768px (\`md\`) não vira bottom sheet, como o \`Dialog\` comum. Abaixo de 640px (\`sm\`), os botões têm 44px de altura.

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

function Demo({ trigger, options }: { trigger: string; options: ConfirmOptions }) {
  const [answer, setAnswer] = useState<string>("sem resposta");
  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="flat"
        color={options.destructive ? "destructive" : "primary"}
        onClick={async () => {
          const ok = await confirm(options);
          setAnswer(ok ? "confirmou" : "cancelou");
        }}
      >
        {trigger}
      </Button>
      <p className="text-meta text-muted-foreground">Resposta: {answer}</p>
    </div>
  );
}

export const Playground: Story = {
  render: () => (
    <Demo
      trigger="Excluir fatura"
      options={{
        title: "Excluir a fatura FAT-2026-0318?",
        description:
          "Os 4 pagamentos registrados e o PDF enviado ao cliente também saem. Não dá para desfazer.",
        confirmLabel: "Excluir fatura",
        destructive: true,
      }}
    />
  ),
};

export const NaoDestrutiva: Story = {
  name: "Não destrutiva",
  render: () => (
    <Demo
      trigger="Enviar cobrança"
      options={{
        title: "Enviar a cobrança para 18 clientes agora?",
        description: "Cada cliente recebe um e-mail com o boleto da fatura em aberto.",
        confirmLabel: "Enviar cobrança",
      }}
    />
  ),
};

export const CancelarComRotulo: Story = {
  name: "Com rótulo de cancelar",
  parameters: {
    docs: {
      description: {
        story:
          "`cancelLabel` troca o “Cancelar” quando desistir também precisa de verbo claro, como manter a tarefa aberta.",
      },
    },
  },
  render: () => (
    <Demo
      trigger="Arquivar tarefas"
      options={{
        title: "Arquivar as 12 tarefas concluídas?",
        description: "Elas saem do quadro e ficam no arquivo do projeto.",
        confirmLabel: "Arquivar tarefas",
        cancelLabel: "Manter no quadro",
      }}
    />
  ),
};

const longOptions: ConfirmOptions = {
  title:
    "Zerar o estoque do lote de conferência de notas fiscais eletrônicas de fornecedores internacionais?",
  description:
    "As 1.248 unidades saem do saldo, as reservas dos pedidos em aberto são canceladas e os clientes recebem aviso de atraso. Não dá para desfazer depois de confirmar.",
  confirmLabel: "Zerar estoque",
  destructive: true,
};

export const TextosLongos: Story = {
  name: "Textos longos",
  render: () => <Demo trigger="Zerar estoque" options={longOptions} />,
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
