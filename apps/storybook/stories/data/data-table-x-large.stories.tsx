import { CircleCheckIcon, HourglassIcon } from "lucide-react";
import { expect } from "storybook/test";

import { DataTable } from "@geminexus/reactify/components/data/data-table/data-table";
import type { ColumnConfig } from "@geminexus/reactify/components/data/data-table/columns";
import preview from "../../.storybook/preview";
import { withXLargeSize } from "../x-large-size.fixture";

interface OrderRow {
  id: string;
  customer: string;
  status: "awaiting" | "paid";
}

const items: OrderRow[] = [
  { id: "4821", customer: "Mercado Bom Preço", status: "awaiting" },
  { id: "4822", customer: "Padaria Trigo Fino", status: "paid" },
];

const columns: ColumnConfig<OrderRow>[] = [
  { id: "id", header: "Pedido", type: "text", priority: 2 },
  { id: "customer", header: "Cliente", type: "text", priority: 1, sortable: true },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      awaiting: {
        label: "Aguardando pagamento",
        color: "warning",
        icon: <HourglassIcon />,
      },
      paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
    },
  },
];

const meta = preview.meta({
  title: "Dados/DataTable/Tamanho x-large",
  component: DataTable,
  parameters: { layout: "fullscreen" },
  decorators: [
    withXLargeSize,
    // Moldura de página de propósito apertada (`px-12`): estreita o cartão até o
    // rótulo do selo estourar, o caso que o `whitespace-normal` do cartão corrige.
    (Story) => (
      <div className="px-12 py-4">
        <Story />
      </div>
    ),
  ],
});

const inside = (inner: DOMRect, outer: DOMRect) =>
  inner.left >= outer.left - 1 && inner.right <= outer.right + 1;

export const CartaoNoCelular = meta.story({
  name: "Cartão no celular com tamanho x-large",
  render: () => (
    <DataTable<OrderRow>
      items={items}
      columns={columns}
      getItemId={(row) => row.id}
      // A seleção põe a caixa à esquerda e estreita a coluna do cartão, o caso que mais aperta.
      selection={{ bulkActions: () => [] }}
      search={{ placeholder: "Cliente ou número", keys: ["customer", "id"] }}
    />
  ),
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Em 390px com o tamanho `x-large`, o selo de situação fica dentro do cartão e a barra de ordem, acima da lista: o texto do selo quebra (sem cortar) e os botões de ordenar ficam numa linha só, que rola de lado dentro da tabela (sem cortar o texto de nenhum), e nada passa da borda.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    await canvasElement.ownerDocument.fonts.ready;
    await expect(document.documentElement.getAttribute("data-size")).toBe("x-large");
    const cards = [...canvasElement.querySelectorAll<HTMLElement>("tbody tr")];
    await expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      const cardBox = card.getBoundingClientRect();
      for (const chip of card.querySelectorAll<HTMLElement>("[data-slot=chip]")) {
        await expect(inside(chip.getBoundingClientRect(), cardBox)).toBe(true);
        // O texto do selo cabe nele: sem `whitespace-normal` no cartão, o rótulo
        // passa da borda do selo e sai cortado.
        await expect(chip.scrollWidth).toBeLessThanOrEqual(chip.clientWidth + 1);
      }
    }
    const root = canvasElement.querySelector<HTMLElement>("[data-slot=data-table]")!;
    const rootBox = root.getBoundingClientRect();
    // A barra do cartão (o cabeçalho): uma linha só, que rola de lado dentro da
    // tabela; cada botão de ordenar mostra o texto inteiro.
    // A barra tem respiro em volta (o anel de foco fora do corte), devolvido
    // por margem negativa: o que conta é a caixa de dentro dela.
    const bar = canvasElement.querySelector<HTMLElement>("thead")!;
    const barStyle = getComputedStyle(bar);
    const barBox = bar.getBoundingClientRect();
    const barInner = new DOMRect(
      barBox.left + parseFloat(barStyle.paddingLeft),
      barBox.top,
      barBox.width - parseFloat(barStyle.paddingLeft) - parseFloat(barStyle.paddingRight),
      barBox.height,
    );
    await expect(inside(barInner, rootBox)).toBe(true);
    await expect(getComputedStyle(bar).overflowX).toBe("auto");
    const sortButtons = [...canvasElement.querySelectorAll<HTMLElement>("thead button")];
    await expect(sortButtons.length).toBeGreaterThan(0);
    for (const button of sortButtons) {
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
    }
  },
});
