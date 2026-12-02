import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BellRingIcon, TruckIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Alert, type AlertTone, type AlertVariant } from "./alert";

const meta = {
  title: "Feedback/Alert",
  component: Alert,
  args: {
    tone: "info",
    variant: "tonal",
    title: "Pedido em separação",
    children: "O pedido #4821 sai do estoque amanhã às 9h.",
  },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["info", "success", "warning", "danger"],
      description: "Tom do aviso: ícone padrão, cor e anúncio.",
      table: { defaultValue: { summary: "info" } },
    },
    variant: {
      control: "inline-radio",
      options: ["tonal", "outlined", "flat"],
      description: "Superfície do aviso, sem tinta de hover (o aviso não é clicável).",
      table: { defaultValue: { summary: "tonal" } },
    },
    color: {
      control: "text",
      description:
        "Cor no lugar da do tom: outro tom do kit (`primary`, `neutral`, `progress`) ou cor CSS livre. Ícone e anúncio seguem o `tone`.",
    },
    icon: {
      control: false,
      description: "Ícone próprio (elemento) ou `false` para tirar o ícone.",
    },
    title: { control: "text", description: "Frase curta do que aconteceu." },
    children: { control: "text", description: "Detalhe e próximo passo." },
    actions: { control: false, description: "Ações abaixo do texto (botões do kit, links)." },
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

**Customização**
- \`variant\`: \`tonal\` (padrão), \`outlined\` ou \`flat\`; \`color\` troca a cor do tom por outro tom do kit ou por uma cor livre.
- \`icon\` troca o ícone do tom; \`icon={false}\` tira o ícone.
- \`actions\` recebe botões; com \`color="currentColor"\` no Button, a ação herda a cor do aviso em qualquer variante.

**Responsividade**
- O aviso ocupa a largura do contêiner em toda tela; o texto quebra em linhas e as ações quebram para a linha de baixo quando não cabem.
- Abaixo de 640px (\`sm\`), o X do dispensável ganha a área de toque de 44px.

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

const toneExamples: ReadonlyArray<{ tone: AlertTone; title: string; detail: string }> = [
  {
    tone: "info",
    title: "Pedido em separação",
    detail: "O pedido #4821 sai do estoque amanhã às 9h.",
  },
  {
    tone: "success",
    title: "Fatura paga",
    detail: "O comprovante foi enviado ao cliente por e-mail.",
  },
  {
    tone: "warning",
    title: "Estoque baixo",
    detail: "Restam 3 unidades da cadeira ergonômica.",
  },
  {
    tone: "danger",
    title: "Não deu para emitir a nota",
    detail: "O CNPJ do cliente está inválido. Corrija o cadastro e tente de novo.",
  },
];

const variants: ReadonlyArray<AlertVariant> = ["tonal", "outlined", "flat"];

/** Os quatro tons em cada variante; o ícone e o texto dizem o tom, não só a cor. */
export const TonsEVariantes: Story = {
  name: "Tons e variantes",
  parameters: { layout: "padded" },
  render: () => (
    <div className="grid gap-6 lg:grid-cols-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col gap-3">
          <p className="text-caption text-muted-foreground">{variant}</p>
          {toneExamples.map((example) => (
            <Alert key={example.tone} tone={example.tone} variant={variant} title={example.title}>
              {example.detail}
            </Alert>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** `color` troca a cor do tom: outro tom do kit ou uma cor livre (o AA fica com quem passa a cor). */
export const Cores: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Alert tone="info" color="primary" title="Nova versão do catálogo">
        Os preços de dezembro já valem para os pedidos novos.
      </Alert>
      <Alert tone="info" color="neutral" variant="outlined" title="Manutenção programada">
        O painel de faturas fica fora do ar domingo, das 2h às 4h.
      </Alert>
      <Alert tone="info" color="progress" variant="flat" title="Importação em andamento">
        1.240 de 3.000 produtos importados.
      </Alert>
      {/* Cor livre no `flat`: texto branco sobre a cor, que passa AA nos dois
          temas. No `tonal` e no `outlined` o texto é a própria cor, sobre o
          fundo da página: uma cor só raramente passa AA no claro e no escuro. */}
      <Alert tone="success" color="#0f766e" variant="flat" title="Cor livre">
        Fundo na cor passada, texto branco; o ícone segue o tom de sucesso.
      </Alert>
    </div>
  ),
};

/** Ícone próprio de qualquer biblioteca, ou nenhum com `icon={false}`. */
export const Icones: Story = {
  name: "Ícones",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Alert tone="info" icon={<TruckIcon />} title="Entrega a caminho">
        O pedido #4821 saiu para entrega com a transportadora.
      </Alert>
      <Alert tone="warning" icon={<BellRingIcon />} variant="outlined" title="Lembrete de cobrança">
        A fatura de novembro vence em 2 dias.
      </Alert>
      <Alert tone="success" icon={false} title="Sem ícone">
        O título carrega o tom sozinho: escreva-o sem depender da cor.
      </Alert>
      <Alert tone="info" icon={false}>
        Aviso só com texto, sem título nem ícone, para uma nota curta dentro de um formulário.
      </Alert>
    </div>
  ),
};

/** Ações abaixo do texto. `color="currentColor"` faz o botão herdar a cor do aviso. */
export const ComAcoes: Story = {
  name: "Com ações",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Alert
        tone="danger"
        title="Pagamento recusado"
        actions={
          <>
            <Button size="sm" variant="outlined" color="currentColor">
              Trocar cartão
            </Button>
            <Button size="sm" variant="text" color="currentColor">
              Falar com o suporte
            </Button>
          </>
        }
      >
        O banco recusou o cartão final 4242 na fatura #1093.
      </Alert>
      <Alert
        tone="warning"
        variant="flat"
        title="Assinatura vence em 3 dias"
        actions={
          <Button size="sm" variant="outlined" color="currentColor">
            Renovar agora
          </Button>
        }
      >
        Renove para não perder o acesso ao histórico de pedidos.
      </Alert>
      <Alert
        tone="info"
        variant="outlined"
        title="Novo cliente aguardando aprovação"
        actions={
          <Button size="sm" variant="outlined" color="currentColor">
            Revisar cadastro
          </Button>
        }
      />
    </div>
  ),
};

/** Texto longo quebra em linhas; palavras sem espaço (códigos, links) quebram no meio. */
export const TextoLongo: Story = {
  name: "Texto longo",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Alert
        tone="warning"
        title="Alguns produtos da planilha não foram importados porque faltam dados obrigatórios no cadastro"
      >
        Das 3.000 linhas, 42 ficaram de fora: sem preço de venda, sem código de barras ou com a
        categoria escrita de um jeito que o catálogo não reconhece. Baixe o relatório de erros,
        corrija as linhas na planilha original e envie de novo só elas; as que já entraram não se
        repetem. Código do lote: IMPORTACAO-2026-12-02-LOTE-000193-PRODUTOS-SEM-PRECO.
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
    <Alert
      tone="danger"
      title="Não deu para emitir a nota fiscal do pedido #4821"
      actions={
        <Button size="sm" variant="outlined" color="currentColor">
          Corrigir cadastro
        </Button>
      }
    >
      O CNPJ do cliente está inválido. Corrija o cadastro e tente de novo para liberar a entrega.
    </Alert>
  ),
};

const dismissibleAlerts = [
  {
    id: "estoque",
    tone: "warning",
    title: "Estoque baixo",
    detail: "Restam 3 unidades da cadeira ergonômica.",
  },
  {
    id: "separacao",
    tone: "info",
    title: "Pedido em separação",
    detail: "O pedido #4821 sai do estoque amanhã às 9h.",
  },
  {
    id: "fatura",
    tone: "success",
    title: "Fatura paga",
    detail: "O comprovante foi enviado ao cliente por e-mail.",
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
