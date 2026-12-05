import { useState } from "react";
import { expect } from "storybook/test";
import { BellRingIcon, TruckIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  Alert,
  type AlertTone,
  type AlertVariant,
} from "@geminexus/reactify/components/feedback/alert/alert";
import preview from "../../.storybook/preview";

const meta = preview.meta({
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
    classNames: {
      control: false,
      description:
        "Classes por parte, somadas às do kit: `icon`, `title`, `content`, `actions` e `close` (`alertParts`). A raiz fica no `className`.",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Respiro e vão do aviso.",
      table: { defaultValue: { summary: "default" } },
    },
    rounded: {
      control: "select",
      options: ["none", "xs", "sm", "md", "lg", "xl", "full"],
      description: "Raio dos cantos.",
      table: { defaultValue: { summary: "xl" } },
    },
    border: {
      control: "inline-radio",
      options: [undefined, "start"],
      description: "`start`: faixa de 4px na cor sólida do tom, na borda inicial.",
    },
    closable: {
      control: "boolean",
      description: "Mostra o X e aceita arrastar para o lado para fechar.",
      table: { defaultValue: { summary: "false" } },
    },
    open: {
      control: false,
      description: "Aviso visível (controlado). Sem ele, o aviso gerencia o próprio estado.",
    },
    defaultOpen: {
      control: "boolean",
      description: "Estado inicial do modo não controlado.",
      table: { defaultValue: { summary: "true" } },
    },
    onOpenChange: { action: "onOpenChange", description: "Pedido de fechar (`false`)." },
    onExited: {
      action: "onExited",
      description: "Uma vez, ao fim da saída: onde o app tira o aviso da lista.",
    },
    dismissLabel: {
      control: "text",
      description: "Nome acessível do X (só com `closable`).",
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
- Com \`closable\`, a pessoa dispensa o aviso no X ou arrastando para o lado (além de 80px); o aviso some sozinho, sem estado no app. \`onExited\` avisa o fim da saída, para tirar o aviso da lista.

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
});

export const Playground = meta.story();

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
export const TonsEVariantes = meta.story({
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
});

/** `color` troca a cor do tom: outro tom do kit ou uma cor livre (o AA fica com quem passa a cor). */
export const Cores = meta.story({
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
});

/** Ícone próprio de qualquer biblioteca, ou nenhum com `icon={false}`. */
export const Icones = meta.story({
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
});

/** Ações abaixo do texto. `color="currentColor"` faz o botão herdar a cor do aviso. */
export const ComAcoes = meta.story({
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
});

/** Texto longo quebra em linhas; palavras sem espaço (códigos, links) quebram no meio. */
export const TextoLongo = meta.story({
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
});

export const Celular = meta.story({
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
});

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
            closable
            onExited={() => setVisible((ids) => ids.filter((id) => id !== alert.id))}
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

/** `actions` em função recebe `close`: a ação fecha o aviso sem estado no app. */
export const FechaPelaAcao = meta.story({
  name: "Fecha pela ação",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Alert
        tone="info"
        title="Pedido em separação"
        actions={({ close }) => (
          <Button size="sm" variant="outlined" color="currentColor" onClick={close}>
            Entendi
          </Button>
        )}
      >
        O pedido #4821 sai do estoque amanhã às 9h.
      </Alert>
    </div>
  ),
});

/** `density` compacta e a faixa lateral `border="start"` na cor sólida do tom. */
export const DensidadeEFaixa = meta.story({
  name: "Densidade e faixa lateral",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      {toneExamples.map((example) => (
        <Alert
          key={example.tone}
          tone={example.tone}
          density="compact"
          border="start"
          title={example.title}
        >
          {example.detail}
        </Alert>
      ))}
      <Alert tone="info" density="comfortable" rounded="lg" title="Confortável">
        Mais respiro, com o raio menor.
      </Alert>
    </div>
  ),
});

/** A faixa lateral vence o fio do `tonal` e do `outlined`: a borda inicial sai na cor do tom. */
export const FaixaVenceOFio = meta.story({
  name: "Faixa vence o fio",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Alert tone="success" variant="tonal" border="start" title="Tonal" />
      <Alert tone="success" variant="outlined" border="start" title="Contorno" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [tonal, outlined] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>("[role=status]"),
    );
    for (const alert of [tonal, outlined]) {
      const style = getComputedStyle(alert);
      expect(style.borderInlineStartWidth).toBe("4px");
      // A cor do tom é a do traço do Progress: o sólido do sucesso.
      const probe = document.createElement("span");
      probe.style.color = "var(--state-success-solid)";
      canvasElement.appendChild(probe);
      const expected = getComputedStyle(probe).color;
      probe.remove();
      expect(style.borderInlineStartColor).toBe(expected);
      expect(style.borderInlineStartColor).not.toBe(style.borderTopColor);
    }
  },
});

/** Arraste para o lado (além de 80px) ou feche no X; os vizinhos sobem sem salto. */
export const Dispensavel = meta.story({
  name: "Dispensável",
  // Pilha presa ao topo: centrada na vertical, ela desceria quando um aviso sai.
  parameters: { layout: "padded" },
  render: () => <DismissibleDemo />,
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`icon`, `title`, `content`, `actions` e `close`, listadas em `alertParts`), somadas às do kit: o título vira caixa alta, o detalhe fica apagado, as ações ganham um fio acima e o X escurece no hover. A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `Alert`); no conflito, vence a da instância. O `close` já traz margem responsiva (`sm:-my-2 sm:-me-2`): para trocá-la, use o mesmo prefixo.",
      },
    },
  },
  args: {
    tone: "warning",
    title: "Estoque baixo",
    children: "Restam 3 unidades da cadeira ergonômica.",
    actions: <Button size="sm">Repor estoque</Button>,
    closable: true,
    density: "compact",
    rounded: "md",
    border: "start",
    className: "shadow-sm",
    classNames: {
      title: "tracking-wide uppercase",
      content: "text-muted-foreground",
      actions: "border-t border-border pt-2",
      close: "hover:not-data-disabled:bg-foreground/20",
    },
  },
});
