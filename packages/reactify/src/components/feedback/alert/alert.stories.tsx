import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../../actions/button/button";
import { Alert } from "./alert";

const meta = {
  title: "Feedback/Alert",
  component: Alert,
  args: { tone: "info", title: "Execução agendada", children: "O agente roda hoje às 18h." },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["info", "success", "warning", "danger"],
      description: "Tom do aviso; todo tom tem ícone e texto.",
      table: { defaultValue: { summary: "info" } },
    },
    title: { control: "text", description: "Frase curta do que aconteceu." },
    children: { control: "text", description: "Detalhe e próximo passo." },
    dismissLabel: {
      control: "text",
      description: "Nome acessível do X (só com `onDismiss`).",
      table: { defaultValue: { summary: "Dispensar aviso" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Aviso fixo dentro da página.

**Quando usar**
- Para algo que a pessoa precisa saber e que continua valendo enquanto ela está na tela.
- \`danger\` e \`warning\` são anunciados na hora pelo leitor de tela.
- Com \`onDismiss\`, a pessoa dispensa o aviso no X ou arrastando para o lado (além de 80px).

**Quando não usar**
- Para confirmar uma ação que acabou de acontecer: use \`toast\`.
- Para erro de carregamento de lista: use \`QueryState\`.`,
      },
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tons: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert tone="info" title="Execução agendada">
        O agente roda hoje às 18h.
      </Alert>
      <Alert tone="success" title="Arquivos importados">
        Os 12 arquivos já estão disponíveis.
      </Alert>
      <Alert tone="warning" title="Custo perto do limite">
        A automação usou 90% do orçamento do mês.
      </Alert>
      <Alert tone="danger" title="A execução falhou">
        A credencial do conector expirou. Atualize-a e rode de novo.
      </Alert>
    </div>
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
  render: () => (
    <Alert tone="danger" title="A execução de conferência de notas fiscais internacionais falhou">
      A credencial do conector expirou. Atualize-a e rode de novo para retomar do ponto em que
      parou.
    </Alert>
  ),
};

const dismissibleAlerts = [
  {
    id: "custo",
    tone: "warning",
    title: "Custo perto do limite",
    detail: "A automação usou 90% do orçamento do mês.",
  },
  { id: "agenda", tone: "info", title: "Execução agendada", detail: "O agente roda hoje às 18h." },
  {
    id: "importacao",
    tone: "success",
    title: "Arquivos importados",
    detail: "Os 12 arquivos já estão disponíveis.",
  },
] as const;

function DismissibleDemo() {
  const [visible, setVisible] = useState<string[]>(dismissibleAlerts.map((alert) => alert.id));
  return (
    // Largura fixa: a pilha não estreita quando sai o aviso mais largo.
    <div className="flex w-[28rem] max-w-full flex-col gap-3">
      {dismissibleAlerts
        .filter((alert) => visible.includes(alert.id))
        .map((alert) => (
          <Alert
            key={alert.id}
            tone={alert.tone}
            title={alert.title}
            onDismiss={() => setVisible((ids) => ids.filter((id) => id !== alert.id))}
          >
            {alert.detail}
          </Alert>
        ))}
      <div>
        <Button onClick={() => setVisible(dismissibleAlerts.map((alert) => alert.id))}>
          Mostrar de novo
        </Button>
      </div>
    </div>
  );
}

/** Arraste para o lado (além de 80px) ou feche no X; os vizinhos sobem sem salto. */
export const Dispensavel: Story = {
  name: "Dispensável",
  // Pilha presa ao topo: centrada na vertical, ela desceria quando um aviso sai.
  parameters: { layout: "padded" },
  render: () => <DismissibleDemo />,
};
