import { expect } from "storybook/test";

import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { RelativeTime } from "@geminexus/reactify/components/content/relative-time/relative-time";
import preview from "../../.storybook/preview";

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

// As datas contam a partir de quando a bancada abre: o texto relativo fica o
// mesmo em toda visita.
const opened = Date.now();
const ago = (ms: number) => new Date(opened - ms);
const ahead = (ms: number) => new Date(opened + ms);

const meta = preview.meta({
  title: "Conteúdo/RelativeTime",
  component: RelativeTime,
  args: {
    value: ago(5 * minute),
    length: "long",
    format: "datetime",
    tooltip: true,
  },
  argTypes: {
    value: {
      control: "date",
      description: "A data: `Date`, timestamp em ms ou texto ISO 8601.",
    },
    length: {
      control: "inline-radio",
      options: ["long", "short", "narrow"],
      description: 'Por extenso ("há 5 minutos") ou curto ("há 5 min").',
      table: { defaultValue: { summary: "long" } },
    },
    format: {
      control: "inline-radio",
      options: ["date", "datetime"],
      description: "A data completa da dica (e a que aparece antes de o navegador assumir).",
      table: { defaultValue: { summary: "datetime" } },
    },
    absoluteAfter: {
      control: "number",
      description:
        "A partir de quantos milissegundos de distância a peça mostra a data completa no lugar do tempo relativo.",
    },
    interval: {
      control: "number",
      description: "De quanto em quanto tempo o texto se atualiza, em ms.",
      table: { defaultValue: { summary: "30000" } },
    },
    tooltip: {
      control: "boolean",
      description: "Mostra a data completa numa dica.",
      table: { defaultValue: { summary: "true" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Quanto tempo faz, ou falta, desde uma data ("há 5 minutos", "ontem", "em 3 dias"), atualizado sozinho e com a data completa na dica.',
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const time = await canvas.findByText("há 5 minutos");
    // A data da máquina fica no `dateTime`, em ISO.
    await expect(time).toHaveAttribute("datetime", ago(5 * minute).toISOString());
  },
});

const lengths = ["long", "short", "narrow"] as const;

const samples = [
  { label: "agora", value: ago(10_000) },
  { label: "5 minutos", value: ago(5 * minute) },
  { label: "3 horas", value: ago(3 * hour) },
  { label: "1 dia", value: ago(day) },
  { label: "2 semanas", value: ago(15 * day) },
  { label: "8 meses", value: ago(245 * day) },
];

export const Estilos = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "`length` em cada distância: `long` por extenso, `short` e `narrow` abreviados, para coluna estreita.",
      },
    },
  },
  render: () => (
    <div className="w-full overflow-x-auto">
      <table className="border-collapse text-left text-ui">
        <thead>
          <tr>
            <th scope="col" className="pr-6 pb-3 text-caption text-muted-foreground uppercase">
              distância
            </th>
            {lengths.map((length) => (
              <th key={length} scope="col" className="pr-6 pb-3 font-normal">
                <code className="font-mono text-meta text-muted-foreground">{length}</code>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {samples.map((sample) => (
            <tr key={sample.label}>
              <th scope="row" className="py-1.5 pr-6 font-normal text-muted-foreground">
                {sample.label}
              </th>
              {lengths.map((length) => (
                <td key={length} className="py-1.5 pr-6 whitespace-nowrap">
                  <RelativeTime value={sample.value} length={length} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
});

export const Futuro = meta.story({
  parameters: {
    docs: {
      description: { story: "Data à frente vira prazo: vencimento, previsão de entrega." },
    },
  },
  render: () => (
    <ul className="flex flex-col gap-2 text-ui">
      <li>
        A fatura vence <RelativeTime value={ahead(3 * day + hour)} format="date" />.
      </li>
      <li>
        A entrega chega <RelativeTime value={ahead(day + hour)} format="date" />.
      </li>
      <li>
        A promoção acaba <RelativeTime value={ahead(40 * minute + 5_000)} />.
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("em 3 dias")).toBeVisible();
    await expect(canvas.getByText("amanhã")).toBeVisible();
  },
});

export const DataCompletaDepoisDeUmPrazo = meta.story({
  name: "Data completa depois de um prazo",
  parameters: {
    docs: {
      description: {
        story:
          "`absoluteAfter` de 7 dias: o que é recente fica relativo; o antigo mostra a data, sem dica (ela só repetiria o texto).",
      },
    },
  },
  args: { absoluteAfter: 7 * day, format: "date" },
  render: (args) => (
    <ul className="flex flex-col gap-2 text-ui">
      <li>
        Pedido #4821, criado <RelativeTime {...args} value={ago(2 * day)} />
      </li>
      <li>
        Pedido #4533, criado em <RelativeTime {...args} value={ago(90 * day)} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("anteontem")).toBeVisible();
    await expect(canvas.queryByText(/meses/)).not.toBeInTheDocument();
  },
});

const orders = [
  { id: "4827", customer: "Mercado Bom Preço", status: "Novo", tone: "primary", at: ago(40_000) },
  {
    id: "4826",
    customer: "Livraria do Bairro",
    status: "Pago",
    tone: "success",
    at: ago(12 * minute),
  },
  {
    id: "4825",
    customer: "Distribuidora Horizonte de Materiais de Construção",
    status: "Em separação",
    tone: "progress",
    at: ago(3 * hour),
  },
  { id: "4819", customer: "Empório Vida Plena", status: "Enviado", tone: "neutral", at: ago(day) },
  {
    id: "4790",
    customer: "Papelaria Modelo",
    status: "Entregue",
    tone: "neutral",
    at: ago(9 * day),
  },
] as const;

export const ListaDePedidos = meta.story({
  name: "Numa lista de pedidos",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          '`length="short"` na ponta de cada linha, alinhado pelo `tabular-nums` da peça. Todos os tempos da tela dividem um temporizador.',
      },
    },
  },
  render: () => (
    <ul className="mx-auto flex w-full max-w-md flex-col divide-y divide-border rounded-lg border border-border bg-card">
      {orders.map((order) => (
        <li key={order.id} className="flex items-center gap-3 px-4 py-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-ui font-medium break-words">
              Pedido #{order.id} · {order.customer}
            </span>
            <Chip variant="tonal" color={order.tone} density="compact" className="self-start">
              {order.status}
            </Chip>
          </div>
          <RelativeTime
            value={order.at}
            length="short"
            className="shrink-0 text-meta whitespace-nowrap text-muted-foreground"
          />
        </li>
      ))}
    </ul>
  ),
});

export const Celular = meta.story({
  render: ListaDePedidos.input.render,
  parameters: { layout: "padded" },
  globals: { viewport: { value: "celular", isRotated: false } },
});
