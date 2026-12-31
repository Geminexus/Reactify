import { expect, fn } from "storybook/test";

import { Table } from "@geminexus/reactify/components/data/table/table";
import preview from "../../.storybook/preview";

interface OrderItem {
  id: string;
  produto: string;
  quantidade: number;
  total: number;
}

const items: OrderItem[] = [
  { id: "1", produto: "Café torrado e moído 500 g", quantidade: 12, total: 478.8 },
  { id: "2", produto: "Leite integral 1 l", quantidade: 48, total: 287.52 },
  { id: "3", produto: "Arroz tipo 1, 5 kg", quantidade: 20, total: 538 },
];

const meta = preview.meta({
  title: "Dados/Table",
  component: Table,
  args: {
    label: "Itens do pedido",
    items,
    columns: [
      { id: "produto", header: "Produto", footer: "Total" },
      { id: "quantidade", header: "Qtd", format: "integer" },
      { id: "total", header: "Total", format: "currency", footer: "R$ 1.304,32" },
    ],
  },
  argTypes: {
    items: { control: "object", description: "As linhas." },
    columns: { control: "object", description: "As colunas, na ordem em que aparecem." },
    label: { control: "text", description: "O nome da tabela, sem `caption`." },
    caption: { control: "text", description: "A legenda visível; dá o nome acessível." },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "O respiro vertical das linhas.",
    },
    striped: {
      control: "boolean",
      description: "Alterna o fundo das linhas.",
      table: { defaultValue: { summary: "false" } },
    },
    dividers: {
      control: "boolean",
      description: "O fio entre as linhas.",
      table: { defaultValue: { summary: "true" } },
    },
    stickyHeader: {
      control: "boolean",
      description: "Prende o cabeçalho; a tabela rola por dentro.",
      table: { defaultValue: { summary: "false" } },
    },
    maxHeight: { control: "text", description: "Altura máxima com `stickyHeader`." },
    rowHeader: { control: "text", description: "A coluna que nomeia a linha. Padrão: a primeira." },
    empty: { control: "text", description: "O que aparece sem linhas." },
    onItemClick: { control: false },
    itemHref: { control: false },
    getItemId: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component: "A tabela comum, por dados, sem o motor da DataTable.",
      },
    },
  },
  render: (args) => (
    <div className="w-[32rem] max-w-full">
      <Table {...args} />
    </div>
  ),
});

export const Playground = meta.story({});

export const LinhaQueAbre = meta.story({
  name: "Linha que abre",
  args: { onItemClick: fn() },
  parameters: {
    docs: { description: { story: "A linha é parada de Tab: clique, Enter e espaço abrem." } },
  },
  // Integração no navegador: o foco real na linha e o teclado.
  play: async ({ args, canvas, userEvent }) => {
    const row = canvas.getByRole("row", { name: /Leite integral/ });
    await userEvent.click(row);
    await expect(args.onItemClick).toHaveBeenLastCalledWith(items[1]);
    row.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onItemClick).toHaveBeenCalledTimes(2);
  },
});

export const ListradaCompacta = meta.story({
  name: "Listrada e compacta",
  args: { striped: true, dividers: false, density: "compact" },
});

export const CabecalhoPreso = meta.story({
  name: "Cabeçalho preso",
  args: {
    stickyHeader: true,
    maxHeight: "40",
    items: Array.from({ length: 12 }, (_, index) => ({
      id: String(index + 1),
      produto: `Produto ${index + 1}`,
      quantidade: index + 1,
      total: (index + 1) * 12.5,
    })),
  },
});

export const Vazia = meta.story({ args: { items: [] } });

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  args: {
    columns: [
      { id: "produto", header: "Produto", nowrap: true },
      { id: "quantidade", header: "Quantidade", format: "integer" },
      { id: "total", header: "Total do item", format: "currency" },
      { id: "id", header: "Código interno", nowrap: true },
    ],
  },
  parameters: {
    docs: { description: { story: "Sem largura, a tabela rola de lado e vira região com nome." } },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("region", { name: "Itens do pedido" })).toHaveAttribute(
      "data-scroll-end",
    );
  },
});

export const Customizado = meta.story({
  args: {
    classNames: {
      headerCell: "text-foreground",
      footer: "bg-muted",
    },
  },
});
