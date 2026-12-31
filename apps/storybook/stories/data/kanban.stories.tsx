import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Kanban,
  type KanbanColumn,
  type KanbanItem,
} from "@geminexus/reactify/components/data/kanban/kanban";
import preview from "../../.storybook/preview";
import { centerOf, dragTo, drop, ghostOf } from "./pointer-drag";

const columns: KanbanColumn[] = [
  { id: "novo", title: "Novos", action: { label: "Novo pedido", onSelect: () => {} } },
  { id: "separacao", title: "Em separação", limit: 1 },
  { id: "entrega", title: "Saiu para entrega", empty: "Nenhum pedido na rua." },
  { id: "entregue", title: "Entregues", disabled: "Fechamento do dia em curso" },
];

const items: KanbanItem[] = [
  {
    id: "1042",
    column: "novo",
    label: "Pedido 1042",
    description: "Mercado Bom Preço · 12 itens",
    meta: "R$ 1.304,80",
  },
  {
    id: "1043",
    column: "novo",
    label: "Pedido 1043",
    description: "Padaria Trigo Fino · 4 itens",
    disabled: "Aguardando pagamento",
  },
  {
    id: "1039",
    column: "separacao",
    label: "Pedido 1039",
    description: "Restaurante Sabor da Serra · 31 itens",
    meta: "R$ 4.920,00",
  },
  { id: "1031", column: "entregue", label: "Pedido 1031", meta: "R$ 2.048,90" },
];

const meta = preview.meta({
  title: "Dados/Kanban",
  component: Kanban,
  args: {
    label: "Pedidos por etapa",
    columns,
    items,
    readonly: false,
    loading: false,
    headingLevel: 3,
    onItemMove: fn(),
    onItemClick: fn(),
  },
  argTypes: {
    label: { control: "text", description: "O nome do quadro para o leitor de tela." },
    columns: { control: "object", description: "As colunas, na ordem em que aparecem." },
    items: { control: "object", description: "Os cartões; a ordem na coluna é a dos dados." },
    getItemId: { control: false, description: "O `id` do cartão. Padrão: `item.id`." },
    getItemColumn: { control: false, description: "A coluna do cartão. Padrão: `item.column`." },
    getItemLabel: { control: false, description: "O nome do cartão. Padrão: `item.label`." },
    getItemText: { control: false, description: "O nome em texto, para o anúncio." },
    isItemDisabled: { control: false, description: "Cartão desabilitado e o porquê." },
    itemHref: { control: false, description: "Destino do cartão: o nome vira link." },
    renderItem: {
      control: false,
      description: "O conteúdo do cartão inteiro, no lugar do padrão.",
    },
    onItemClick: { description: "Chamado no clique do cartão e no Enter." },
    onItemMove: { description: "Chamado ao soltar um cartão em outro lugar." },
    readonly: {
      control: "boolean",
      description: "Os cartões não mudam de lugar.",
      table: { defaultValue: { summary: "false" } },
    },
    loading: {
      control: "boolean",
      description: "Primeira carga: sem itens, desenha o esqueleto das colunas.",
      table: { defaultValue: { summary: "false" } },
    },
    empty: { control: "text", description: "O vazio do quadro, no lugar das colunas." },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3, 4],
      description: "O nível do título das colunas.",
      table: { defaultValue: { summary: "3" } },
    },
    classNames: { control: false, description: "Classes por parte (`kanbanParts`)." },
    slots: {
      control: false,
      description: "Troca o cabeçalho, o vazio e o rodapé da coluna, com `renderDefault`.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Quadro de colunas com cartões que mudam de coluna e de ordem, por arrasto e pelo teclado.",
      },
    },
  },
});

export const Playground = meta.story({});

export const MoverPeloTeclado = meta.story({
  name: "Mover pelo teclado",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const card = () => canvas.getByText("Pedido 1042").closest("li") as HTMLElement;
    card().focus();
    // Espaço pega, a seta leva à coluna vizinha e espaço solta.
    await userEvent.keyboard(" ");
    await expect(card()).toHaveAttribute("data-grabbed");
    await userEvent.keyboard("{ArrowRight}");
    await expect(card()).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(args.onItemMove).toHaveBeenCalledWith(
      expect.objectContaining({ from: "novo", to: "separacao", index: 0 }),
    );
    // A coluna passou do limite de 1.
    const column = canvas.getByRole("region", { name: "Em separação" });
    await expect(column).toHaveAttribute("data-over-limit");
    await expect(within(column).getByText("Pedido 1042")).toBeInTheDocument();
  },
});

const KANBAN_GHOST = "data-kanban-ghost";

export const ArrastarParaOutraColuna = meta.story({
  name: "Arrastar para outra coluna",
  parameters: {
    docs: {
      description: {
        story:
          "O arrasto com o mouse, de verdade: o cartão sai de Novos e cai em Saiu para entrega.",
      },
    },
  },
  play: async ({ canvas, userEvent: user, args }) => {
    const card = canvas.getByText("Pedido 1042").closest("li") as HTMLElement;
    const target = canvas.getByRole("region", { name: "Saiu para entrega" });
    await dragTo(user, card, centerOf(target), { ghost: KANBAN_GHOST });
    await waitFor(() => expect(target).toHaveAttribute("data-drop-target"));
    await drop(user);
    await expect(args.onItemMove).toHaveBeenCalledTimes(1);
    await expect(args.onItemMove).toHaveBeenCalledWith(
      expect.objectContaining({ from: "novo", to: "entrega", index: 0 }),
    );
    await expect(within(target).getByText("Pedido 1042")).toBeInTheDocument();
    await expect(ghostOf(target, KANBAN_GHOST)).toBeNull();
  },
});

export const ArrastoRecusado = meta.story({
  name: "Arrasto recusado e cancelado",
  parameters: {
    docs: {
      description: {
        story:
          "A coluna fechada não recebe o cartão, e o Esc no meio do arrasto devolve o cartão ao lugar.",
      },
    },
  },
  play: async ({ canvas, userEvent: user, args }) => {
    const card = () => canvas.getByText("Pedido 1042").closest("li") as HTMLElement;
    const closed = canvas.getByRole("region", { name: "Entregues" });
    const open = canvas.getByRole("region", { name: "Saiu para entrega" });
    // Sobre a coluna fechada: ela não vira alvo, e soltar não move.
    await dragTo(user, card(), centerOf(closed), { ghost: KANBAN_GHOST });
    await expect(closed).not.toHaveAttribute("data-drop-target");
    await drop(user);
    await expect(ghostOf(closed, KANBAN_GHOST)).toBeNull();
    // Sobre uma coluna aberta, com Esc antes de soltar.
    await dragTo(user, card(), centerOf(open), { ghost: KANBAN_GHOST });
    await waitFor(() => expect(open).toHaveAttribute("data-drop-target"));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(ghostOf(open, KANBAN_GHOST)).toBeNull());
    await drop(user);
    await expect(args.onItemMove).not.toHaveBeenCalled();
    await expect(
      within(canvas.getByRole("region", { name: "Novos" })).getByText("Pedido 1042"),
    ).toBeInTheDocument();
  },
});

export const CarregandoEVazio = meta.story({
  name: "Carregando e vazio",
  render: (args) => (
    <div className="flex flex-col gap-6">
      <Kanban {...args} items={[]} loading />
      <Kanban {...args} label="Pedidos de ontem" items={[]} />
      <Kanban {...args} label="Pedidos de amanhã" items={[]} empty="Nenhum pedido agendado." />
    </div>
  ),
});

export const NoCelular = meta.story({
  name: "No celular",
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  args: {
    readonly: true,
    classNames: { column: "bg-secondary", card: "rounded-sm", columnTitle: "uppercase" },
  },
  parameters: {
    docs: {
      description: {
        story: "`classNames` troca o fundo da coluna, o raio do cartão e o título.",
      },
    },
  },
});
