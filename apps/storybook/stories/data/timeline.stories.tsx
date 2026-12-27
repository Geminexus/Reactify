import { expect } from "storybook/test";
import {
  CreditCardIcon,
  MessageSquareIcon,
  PackageCheckIcon,
  PackageIcon,
  RotateCcwIcon,
  ShoppingCartIcon,
  TruckIcon,
} from "lucide-react";

import { Card } from "@geminexus/reactify/components/content/card/card";
import { RelativeTime } from "@geminexus/reactify/components/content/relative-time/relative-time";
import { Timeline, type TimelineItem } from "@geminexus/reactify/components/data/timeline/timeline";
import preview from "../../.storybook/preview";

const tracking: TimelineItem[] = [
  {
    id: "pago",
    title: "Pagamento aprovado",
    time: "seg., 09:12",
    description: "Cartão de crédito, em 3 parcelas sem juros.",
  },
  {
    id: "separado",
    title: "Pedido separado",
    time: "seg., 15:40",
    description: "3 itens conferidos no Depósito Sul.",
  },
  {
    id: "transporte",
    title: "Em transporte",
    time: "ter., 08:05",
    description: "Saiu de Curitiba com a Rota Sul. Próxima parada: Joinville.",
    current: true,
  },
  { id: "rota", title: "Saiu para entrega", pending: true },
  { id: "entregue", title: "Entregue", description: "Previsão: sexta-feira.", pending: true },
];

const history: TimelineItem[] = [
  {
    id: "criado",
    title: "Pedido #4827 criado",
    time: "12/03, 09:10",
    description: "3 produtos, pela loja virtual.",
    icon: <ShoppingCartIcon aria-hidden />,
  },
  {
    id: "pago",
    title: "Pagamento aprovado",
    time: "12/03, 09:12",
    icon: <CreditCardIcon aria-hidden />,
    color: "success",
  },
  {
    id: "enviado",
    title: "Enviado pela Rota Sul",
    time: "13/03, 08:05",
    description: "Código de rastreio RS482700BR.",
    icon: <TruckIcon aria-hidden />,
    color: "info",
  },
  {
    id: "devolvido",
    title: "Item devolvido",
    time: "18/03, 14:30",
    description: "Luminária de mesa: chegou com a cúpula trincada.",
    icon: <RotateCcwIcon aria-hidden />,
    color: "danger",
  },
  {
    id: "reenviado",
    title: "Novo item entregue",
    time: "21/03, 11:02",
    icon: <PackageCheckIcon aria-hidden />,
    color: "success",
    current: true,
  },
];

const meta = preview.meta({
  title: "Dados/Timeline",
  component: Timeline,
  args: {
    items: tracking,
    color: "primary",
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "Os pontos, na ordem: `id`, `title` e, opcionais, `time`, `description`, `content`, `icon`, `color`, `current` e `pending`.",
    },
    color: {
      control: "inline-radio",
      options: ["primary", "neutral", "info", "success", "warning", "danger"],
      description: "O tom dos marcadores; cada ponto pode trocar o seu.",
      table: { defaultValue: { summary: "primary" } },
    },
    size: {
      control: "inline-radio",
      options: [undefined, "sm", "md"],
      description: "O marcador: ponto de 10px (`sm`) ou círculo de 28px com ícone (`md`).",
      table: { defaultValue: { summary: "md com algum ícone, sm sem" } },
    },
    headingLevel: {
      control: "inline-radio",
      options: [undefined, 2, 3, 4, 5, 6],
      description: "O nível do título de cada ponto; sem ele, texto.",
    },
    classNames: { control: false, description: "Classes por parte (`timelineParts`)." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Uma sequência de acontecimentos no tempo, ligados por uma linha: o histórico de um pedido, a atividade de um cliente, as etapas de uma entrega.",
      },
    },
  },
  render: (args) => (
    <div className="w-md max-w-full">
      <Timeline {...args} />
    </div>
  ),
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(5);
    // O ponto de agora leva `aria-current`; o que falta, `data-pending`.
    await expect(items[2]).toHaveAttribute("aria-current", "step");
    await expect(items[3]).toHaveAttribute("data-pending");
    await expect(items[1]).not.toHaveAttribute("aria-current");
    // O último ponto não tem linha depois dele.
    await expect(items[4]!.querySelector('[data-slot="timeline-line"]')).toBeNull();
  },
});

export const Variantes = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "`size` (o ponto e o círculo com ícone), o tom da linha em `color` e o tom por ponto. Sem `size`, a peça escolhe `md` quando algum ponto tem ícone.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-x-10 gap-y-10">
      <section className="flex min-w-0 flex-col gap-4">
        <code className="font-mono text-meta text-muted-foreground">size="sm"</code>
        <Timeline items={tracking} />
      </section>
      <section className="flex min-w-0 flex-col gap-4">
        <code className="font-mono text-meta text-muted-foreground">size="md", com ícone</code>
        <Timeline items={history} />
      </section>
      <section className="flex min-w-0 flex-col gap-4">
        <code className="font-mono text-meta text-muted-foreground">size="md", sem ícone</code>
        <Timeline items={tracking} size="md" color="success" />
      </section>
      <section className="flex min-w-0 flex-col gap-4">
        <code className="font-mono text-meta text-muted-foreground">color="neutral"</code>
        <Timeline items={tracking.slice(0, 3)} color="neutral" />
      </section>
    </div>
  ),
});

export const ComConteudo = meta.story({
  name: "Com conteúdo e tempo relativo",
  parameters: {
    docs: {
      description: {
        story:
          "`time` aceita um nó (aqui o `RelativeTime`, com o `now` fixo) e `content` leva conteúdo livre abaixo do ponto: um comentário, um cartão.",
      },
    },
  },
  args: {
    headingLevel: 3,
    items: [
      {
        id: "comentario",
        title: "Marina Duarte comentou",
        time: (
          <RelativeTime
            value="2026-03-21T10:40:00Z"
            now={Date.parse("2026-03-21T11:00:00Z")}
            length="short"
          />
        ),
        icon: <MessageSquareIcon aria-hidden />,
        content: (
          <Card variant="tonal" density="compact">
            <p className="text-body">
              A caixa chegou amassada, mas os produtos estão inteiros. Podem seguir com o próximo
              pedido.
            </p>
          </Card>
        ),
      },
      {
        id: "pedido",
        title: "Pedido #4827 entregue",
        time: (
          <RelativeTime
            value="2026-03-20T14:00:00Z"
            now={Date.parse("2026-03-21T11:00:00Z")}
            length="short"
          />
        ),
        description: "Recebido por Marina, na portaria.",
        icon: <PackageIcon aria-hidden />,
        color: "success",
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Marina Duarte comentou" }),
    ).toBeVisible();
  },
});

export const TextoLongo = meta.story({
  name: "Texto longo",
  parameters: {
    docs: {
      description: {
        story: "Título longo quebra em linhas e o horário desce para a linha de baixo, sem cortar.",
      },
    },
  },
  args: {
    items: [
      {
        id: "tentativa",
        title:
          "Tentativa de entrega sem sucesso: ninguém no endereço para receber e assinar o comprovante",
        time: "quinta-feira, 16:48",
        description:
          "A transportadora volta amanhã, entre 8h e 12h. Depois da terceira tentativa, o pedido retorna ao centro de distribuição e o frete de reenvio é cobrado à parte.",
        current: true,
      },
      { id: "nova", title: "Nova tentativa", time: "sexta-feira", pending: true },
    ],
  },
  render: (args) => (
    <div className="w-72 max-w-full">
      <Timeline {...args} />
    </div>
  ),
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: history },
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`timelineParts`): a linha tracejada, o horário em fonte mono e o título maior.",
      },
    },
  },
  args: {
    classNames: {
      line: "w-0 border-s border-dashed border-border bg-transparent",
      time: "font-mono",
      title: "text-title",
    },
  },
});
