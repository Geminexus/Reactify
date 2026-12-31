import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  CopyIcon,
  HourglassIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  TruckIcon,
} from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Brand, Routed, UserCard, flatNav } from "../shell/app-shell-layouts.fixtures";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import type { ChipAppearance } from "@geminexus/reactify/components/content/chip/chip";
import {
  List,
  type ListItemContent,
  type ListProps,
} from "@geminexus/reactify/components/data/list/list";
import { Image } from "@geminexus/reactify/components/content/image/image";
import { centerOf, dragTo, drop, ghostOf } from "./pointer-drag";
import { StatusStamp } from "./status-stamp";
// A mesma fonte dos exemplos do site (uma só, sem cópia).
import { products } from "../../../docs/examples/list/produtos-com-foto";
import preview from "../../.storybook/preview";

interface OrderRow {
  id: string;
  number: string;
  customer: string;
  summary: string;
  total: number;
  placedAt: string;
  status: "paid" | "pending" | "shipped" | "canceled";
}

const orders: OrderRow[] = [
  {
    id: "ped_1",
    number: "Pedido 1042",
    customer: "Padaria Central",
    summary: "3 caixas de farinha, 2 fardos de açúcar e 1 balança de bancada.",
    total: 1890.5,
    placedAt: "12 nov",
    status: "paid",
  },
  {
    id: "ped_2",
    number: "Pedido 1043",
    customer: "Livraria do Bairro",
    summary: "Reposição de 40 cadernos e 12 agendas para o início do ano.",
    total: 742,
    placedAt: "13 nov",
    status: "pending",
  },
  {
    id: "ped_3",
    number: "Pedido 1044",
    customer: "Oficina Rápida",
    summary: "Kit de ferramentas e 6 galões de óleo.",
    total: 2310.9,
    placedAt: "14 nov",
    status: "shipped",
  },
  {
    id: "ped_4",
    number: "Pedido 1045",
    customer: "Floricultura Jardim",
    summary: "Pedido cancelado a pedido do cliente.",
    total: 128,
    placedAt: "15 nov",
    status: "canceled",
  },
];

const orderStatuses = {
  paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
  pending: { label: "Aguardando", color: "warning", icon: <HourglassIcon /> },
  shipped: { label: "Enviado", color: "progress", icon: <TruckIcon /> },
  canceled: { label: "Cancelado", color: "var(--muted-foreground)", icon: <CircleMinusIcon /> },
} satisfies Record<OrderRow["status"], ChipAppearance>;
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const orderActions: ListItemContent["actions"] = [
  { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: fn() },
  { id: "duplicate", label: "Duplicar", icon: <CopyIcon />, onSelect: fn() },
  {
    id: "delete",
    label: "Excluir pedido",
    icon: <Trash2Icon />,
    destructive: true,
    onSelect: fn(),
  },
];

function toItem(order: OrderRow): ListItemContent {
  return {
    id: order.id,
    title: order.number,
    description: order.summary,
    media: <PackageIcon aria-hidden />,
    details: (
      <>
        <span>{order.customer}</span>
        <span>{order.placedAt}</span>
        <span>{currency.format(order.total)}</span>
      </>
    ),
    status: <StatusStamp appearance={orderStatuses[order.status]} />,
    href: `#/pedidos/${order.id}`,
    actions: orderActions,
  };
}

const success: ListProps<OrderRow>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

const meta = preview.meta({
  title: "Dados/List",
  component: List<OrderRow>,
  args: {
    layout: "media",
    divider: "none",
    items: orders,
    render: toItem,
    query: success,
    label: "Pedidos",
    empty: {
      icon: <PackageIcon />,
      title: "Nenhum pedido ainda",
      description: "Os pedidos aparecem aqui assim que um cliente comprar.",
      action: { id: "new", label: "Novo pedido", icon: <PlusIcon />, onSelect: fn() },
    },
  },
  argTypes: {
    layout: {
      control: "inline-radio",
      options: ["simple", "media", "grid"],
      description:
        '`simple`: linhas só de texto. `media`: linhas com ícone, avatar ou miniatura. `grid`: cartões em grade. Aceita valor por breakpoint (`{ base: "media", lg: "grid" }`), trocado na hidratação.',
    },
    divider: {
      control: "inline-radio",
      options: ["none", "line", "inset"],
      description:
        "Separação entre as linhas. `none`: espaço entre os itens, cada um arredondado. `line`: fio de borda a borda. `inset`: fio recuado até o texto. A grade separa por cartão e ignora.",
      table: { defaultValue: { summary: "none" } },
    },
    items: { control: "object", description: "Registros a listar." },
    render: {
      control: false,
      description:
        "Converte o registro no conteúdo do item (`ListItemContent`): título, descrição, mídia, `details`, carimbo de situação, ações, link (`href`), clique (`onClick`), `selected` e `disabled`.",
    },
    query: {
      control: "object",
      description: "Estado da busca, parcial: `status`, `error`, `isFetching`, `refetch`.",
    },
    loading: {
      control: "boolean",
      description: "Carregando: sem itens, o esqueleto; com itens, a marca “Atualizando”.",
      table: { defaultValue: { summary: "false" } },
    },
    empty: {
      control: "object",
      description: "O que a lista vazia mostra e a ação que resolve.",
      table: { defaultValue: { summary: "{ title: messages.emptyTitle }" } },
    },
    label: { control: "text", description: "Nome acessível da lista." },
    onItemClick: {
      control: false,
      description:
        "Abre o item na mesma tela: o título vira um botão esticado. Vale para o item sem `href` nem `onClick`, e nunca para o desabilitado.",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description:
        "Respiro vertical dos itens: nas linhas, a escala da célula da tabela (8, 12 e 16px); na grade, a da linha.",
      table: { defaultValue: { summary: "a da subárvore (default sem nenhuma)" } },
    },
    columns: {
      control: "object",
      description:
        "Colunas da grade por breakpoint do contêiner (a largura da lista, não a da tela).",
      table: { defaultValue: { summary: "{ base: 1, sm: 2, md: 3 }" } },
    },
    className: { control: false, description: "Classe extra na lista (e no esqueleto)." },
    classNames: {
      control: false,
      description: "Classes por parte: `item`, `media`, `actions` e `details` (`listParts`).",
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Lista de registros por configuração, em linhas ou em grade, com carregando, vazio e erro.",
      },
    },
  },
});

export const Playground = meta.story();

// As variantes de forma (`layout`) e de divisor lado a lado; o resto (mídia,
// avatar, imagem, muitos itens) mora nos exemplos do site.
export const Variantes = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-8">
      {(["simple", "media", "grid"] as const).map((layout) => (
        <section key={layout} className="flex flex-col gap-2">
          <h3 className="text-meta font-semibold text-muted-foreground">
            <code>layout="{layout}"</code>
          </h3>
          <List {...args} layout={layout} label={`Pedidos com layout ${layout}`} />
        </section>
      ))}
      {(["none", "line", "inset"] as const).map((divider) => (
        <section key={divider} className="flex flex-col gap-2">
          <h3 className="text-meta font-semibold text-muted-foreground">
            <code>divider="{divider}"</code>
          </h3>
          <List {...args} divider={divider} label={`Pedidos com divider ${divider}`} />
        </section>
      ))}
      {(["media", "grid"] as const).map((layout) => (
        <section key={`cover-${layout}`} className="flex flex-col gap-2">
          <h3 className="text-meta font-semibold text-muted-foreground">
            <code>cover</code> com <code>layout="{layout}"</code>
          </h3>
          {/* Com e sem descrição, o escolhido e o produto sem foto (a reserva). */}
          <List
            layout={layout}
            columns={layout === "grid" ? { base: 2, md: 4 } : undefined}
            label={`Produtos com capa em ${layout}`}
            items={products}
            onItemClick={() => {}}
            render={(product) => ({
              id: product.id,
              title: product.name,
              description: product.id === "luminaria" ? undefined : product.price,
              cover: <Image src={product.photo} alt="" aspect="square" />,
              selected: product.id === "mochila",
            })}
          />
        </section>
      ))}
    </div>
  ),
});

export const PorBreakpoint = meta.story({
  name: "Por breakpoint",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { layout: { base: "media", lg: "grid" } },
});

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  city: string;
  orders: number;
}

const customers: CustomerRow[] = [
  { id: "cl_1", name: "Ana Ribeiro", email: "ana@exemplo.com", city: "Recife", orders: 14 },
  { id: "cl_2", name: "Bruno Takeda", email: "bruno@exemplo.com", city: "Curitiba", orders: 3 },
  { id: "cl_3", name: "Carla Souza", email: "carla@exemplo.com", city: "Belém", orders: 27 },
  { id: "cl_4", name: "Diego Alves", email: "diego@exemplo.com", city: "Natal", orders: 0 },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

const moreCustomers: CustomerRow[] = [
  { id: "cl_5", name: "Elisa Martins", email: "elisa@exemplo.com", city: "Goiânia", orders: 8 },
  { id: "cl_6", name: "Fábio Nogueira", email: "fabio@exemplo.com", city: "Manaus", orders: 41 },
];

function toCustomerItem(customer: CustomerRow): ListItemContent {
  return {
    id: customer.id,
    title: customer.name,
    description: `${customer.email} · ${customer.city}`,
    media: (
      <span className="flex size-full items-center justify-center bg-secondary text-meta font-semibold text-secondary-foreground">
        {initials(customer.name)}
      </span>
    ),
    details: <span>{customer.orders} pedidos</span>,
    href: `#/clientes/${customer.id}`,
  };
}

export const ItemEscolhido = meta.story({
  name: "Item escolhido",
  args: {
    render: (order) => ({ ...toItem(order), selected: order.id === "ped_2" }),
  },
});

const onOpenOrder = fn();

export const AbrirNaMesmaTela = meta.story({
  name: "Abrir na mesma tela",
  args: {
    render: (order) => ({ ...toItem(order), href: undefined }),
    onItemClick: onOpenOrder,
  },
  play: async ({ canvas, userEvent }) => {
    onOpenOrder.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Pedido 1043" }));
    await expect(onOpenOrder).toHaveBeenCalledWith(orders[1]);
  },
});

export const ItemDesabilitado = meta.story({
  name: "Item desabilitado",
  parameters: {
    // O título esmaecido fica fora do contraste (o WCAG 1.4.3 isenta
    // componente inativo); o carimbo e a descrição com o motivo continuam
    // medidos. O menu inerte é um botão `disabled`, que o axe já isenta.
    a11y: { context: { exclude: ["[data-disabled] [data-slot=list-item-title]"] } },
  },
  args: {
    render: (order) =>
      order.status === "canceled"
        ? {
            ...toItem(order),
            description: "Indisponível: o pedido foi cancelado e saiu do faturamento.",
            disabled: true,
          }
        : toItem(order),
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: "Pedido 1045" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Pedido 1044" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Ações de Pedido 1045" })).toBeDisabled();
    // O carimbo de situação não esmaece: é informação, não controle.
    // O primeiro é o da ponta (o segundo, o do contêiner estreito, está oculto).
    await expect(renderedOpacity(canvas.getAllByText("Cancelado")[0])).toBe(1);
  },
});

/** A opacidade efetiva de um elemento: o produto da dele com a dos ancestrais. */
function renderedOpacity(element: HTMLElement) {
  let opacity = 1;
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    opacity *= Number(getComputedStyle(node).opacity);
  }
  return opacity;
}

export const PadroesSemQuery = meta.story({
  name: "Padrões sem query",
  render: (args) => (
    <div className="flex flex-col gap-6">
      <List label="Pedidos sem nada" items={[]} render={args.render} />
      <List label="Pedidos carregando" items={[]} render={args.render} loading />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nenhum item")).toBeInTheDocument();
    await expect(canvas.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  },
});

export const Carregando = meta.story({
  args: { loading: true, items: [] },
});

export const CarregandoComClasse = meta.story({
  name: "Carregando com a classe da lista",
  args: { className: "mx-auto max-w-2xl border p-2" },
  render: (args) => (
    <div className="flex w-full flex-col gap-4">
      <div data-testid="loading">
        <List {...args} label="Pedidos carregando" query={{ ...success, status: "pending" }} />
      </div>
      <div data-testid="loaded">
        <List {...args} label="Pedidos carregados" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const skeleton = canvasElement.querySelector<HTMLElement>(
      "[data-testid=loading] [role=status]",
    );
    const list = canvasElement.querySelector<HTMLElement>("[data-testid=loaded] ul");
    await expect(skeleton).not.toBeNull();
    await expect(list).not.toBeNull();
    await expect(skeleton!.getBoundingClientRect().width).toBeCloseTo(
      list!.getBoundingClientRect().width,
      0,
    );
  },
});

export const Vazio = meta.story({ args: { items: [] } });

export const Erro = meta.story({
  args: {
    items: [],
    query: { ...success, status: "error", error: new Error("O servidor não respondeu.") },
  },
});

export const Atualizando = meta.story({
  args: { query: { ...success, isFetching: true } },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
});

const longOrders: OrderRow[] = [
  {
    id: "ped_long",
    number:
      "Pedido 1046 — reposição trimestral das lojas da região Centro-Oeste com entrega fracionada",
    customer: "Rede de Supermercados Bom Preço Distribuidora Regional",
    summary:
      "Reposição de 320 itens de mercearia, frios e limpeza para as 12 lojas da rede, com entrega fracionada em três janelas semanais e conferência por loja antes da baixa no estoque.",
    total: 48_210.75,
    placedAt: "16 nov",
    status: "pending",
  },
  ...orders.slice(1),
];

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: { items: longOrders },
});

export const TextosLongosCelular = meta.story({
  name: "Textos longos no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  args: { items: longOrders },
});

const extraOrders: OrderRow[] = [
  {
    id: "ped_5",
    number: "Pedido 1047",
    customer: "Mercearia Dois Irmãos",
    summary: "Café, leite e biscoitos para a semana.",
    total: 356.4,
    placedAt: "17 nov",
    status: "pending",
  },
  {
    id: "ped_6",
    number: "Pedido 1048",
    customer: "Pet Shop Amigo Fiel",
    summary: "Ração, areia e dois comedouros.",
    total: 512,
    placedAt: "17 nov",
    status: "paid",
  },
];

/** Dona dos itens na story: acrescenta no meio e tira o segundo item. */
function ListWithPresence(args: ListProps<OrderRow>) {
  const [items, setItems] = useState(args.items);
  const pool = [...orders, ...extraOrders].filter(
    (order) => !items.some((item) => item.id === order.id),
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button
          variant="outlined"
          color="neutral"
          disabled={pool.length === 0}
          onClick={() =>
            setItems((current) => [...current.slice(0, 1), pool[0], ...current.slice(1)])
          }
        >
          Adicionar
        </Button>
        <Button
          variant="outlined"
          color="neutral"
          disabled={items.length === 0}
          onClick={() =>
            setItems((current) => current.filter((_, index) => index !== 1 % current.length))
          }
        >
          Remover
        </Button>
      </div>
      <List {...args} items={items} />
    </div>
  );
}

export const ItensQueEntramESaem = meta.story({
  name: "Itens que entram e saem",
  render: (args) => <ListWithPresence {...args} />,
});

// Os testes das stories rodam no movimento reduzido (tokens em 0, troca
// direta). Aqui os tokens voltam aos do tema no `:root` (com especificidade
// maior que a da regra do movimento reduzido) para medir a saída e o deslize.
const themeMotion = ":root:root { --duration-base: 220ms; --duration-fast: 150ms; }";

export const EntradaESaidaMedidas = meta.story({
  name: "Entrada e saída medidas",
  render: (args) => (
    <>
      <style>{themeMotion}</style>
      <ListWithPresence {...args} />
    </>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O item removido sai com fade e só então deixa o DOM; o vizinho desliza até o lugar dele.",
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    const rows = () => canvas.getAllByRole("listitem");
    const [, second, third] = rows();
    const slot = second.getBoundingClientRect().top;

    await userEvent.click(canvas.getByRole("button", { name: "Remover" }));
    // Continua na tela, marcado para sair, até o fim da animação.
    await expect(second).toHaveAttribute("data-presence", "exit");
    await waitFor(() => expect(second).not.toBeInTheDocument());
    // O vizinho desliza (não salta) e termina onde o removido estava.
    await waitFor(() => expect(third.getAnimations()).toHaveLength(0));
    await expect(third.getBoundingClientRect().top).toBeCloseTo(slot, 0);

    await userEvent.click(canvas.getByRole("button", { name: "Adicionar" }));
    const added = rows()[1];
    await waitFor(() => expect(added.getAnimations()).toHaveLength(0));
    await waitFor(() => expect(third.getAnimations()).toHaveLength(0));
    // O novo ocupa o segundo lugar e o vizinho termina logo abaixo dele.
    await expect(added.getBoundingClientRect().top).toBeCloseTo(slot, 0);
    await expect(third.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      added.getBoundingClientRect().bottom - 1,
    );
  },
});

/** Quantas colunas a grade da lista tem agora (a trilha computada do `ul`). */
function gridColumns(list: HTMLElement) {
  return getComputedStyle(list).gridTemplateColumns.split(" ").length;
}

export const NaColunaEstreita = meta.story({
  name: "Na coluna estreita",
  globals: { viewport: { value: "desktop", isRotated: false } },
  args: { layout: "grid" },
  render: (args) => (
    <div className="grid grid-cols-[22.5rem_minmax(0,1fr)] gap-6">
      <List {...args} label="Pedidos da coluna" />
      <p className="text-ui text-muted-foreground">O pedido aberto aparece aqui.</p>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(gridColumns(canvas.getByRole("list", { name: "Pedidos da coluna" }))).toBe(1);
  },
});

/** A tela de clientes com a drawer fixa e a lista em grade dentro da `Page`. */
function CustomersWithDrawer() {
  return (
    <Routed nav={flatNav}>
      {() => (
        <AppShell
          nav={flatNav}
          appBar={<AppBar title="Vendas" />}
          start={<Drawer header={<Brand />} footer={<UserCard />} />}
        >
          <Page title="Clientes" description="Clientes ativos, com o total de pedidos do ano.">
            <List
              layout="grid"
              label="Clientes"
              items={[...customers, ...moreCustomers]}
              render={toCustomerItem}
            />
          </Page>
        </AppShell>
      )}
    </Routed>
  );
}

export const ComDrawer = meta.story({
  name: "Com drawer em 1440",
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => <CustomersWithDrawer />,
  parameters: { layout: "fullscreen" },
  play: async ({ canvas }) => {
    await expect(gridColumns(canvas.getByRole("list", { name: "Clientes" }))).toBe(3);
  },
});

export const ComDrawerEm1280 = meta.story({
  name: "Com drawer em 1280",
  globals: { viewport: { value: "xl", isRotated: false } },
  render: () => <CustomersWithDrawer />,
  parameters: { layout: "fullscreen" },
  play: async ({ canvas }) => {
    await expect(gridColumns(canvas.getByRole("list", { name: "Clientes" }))).toBe(3);
  },
});

export const SoComCarimbo = meta.story({
  name: "Só com carimbo",
  args: {
    render: (order) => ({ ...toItem(order), actions: undefined }),
  },
});

export const Reordenar = meta.story({
  name: "Reordenar pelo teclado",
  args: { reorderable: true, divider: "line", onReorder: fn() },
  parameters: {
    docs: {
      description: {
        story:
          "`reorderable`: a alça de cada linha arrasta e, pelo teclado, pega (espaço), anda (setas) e solta (espaço).",
      },
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    const first = () => canvas.getAllByRole("button", { name: /^Reordenar/ })[0] as HTMLElement;
    const handle = first();
    handle.focus();
    await userEvent.keyboard(" ");
    await expect(handle).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{ArrowDown}");
    // A alça segue a linha, com o foco.
    await expect(handle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(args.onReorder).toHaveBeenCalledWith(expect.objectContaining({ from: 0, to: 1 }));
    await expect(first()).not.toBe(handle);
  },
});

// As alças, na ordem em que estão na tela.
const reorderHandles = (canvas: {
  getAllByRole: (role: string, options: object) => HTMLElement[];
}) => canvas.getAllByRole("button", { name: /^Reordenar/ });

// Um ponto logo acima da borda de baixo da linha: passa do meio dela, então o
// item arrastado cai depois.
function belowMiddleOf(row: Element) {
  const box = row.getBoundingClientRect();
  return { clientX: box.left + box.width / 2, clientY: box.bottom - 4 };
}

const LIST_GHOST = "data-list-ghost";

export const ArrastarPelaAlca = meta.story({
  name: "Arrastar pela alça",
  args: { reorderable: true, divider: "line", onReorder: fn() },
  parameters: {
    docs: {
      description: {
        story:
          "O arrasto com o mouse, de verdade: a alça da primeira linha vai para depois da terceira.",
      },
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    const handles = reorderHandles(canvas);
    const first = handles[0] as HTMLElement;
    const third = (handles[2] as HTMLElement).closest("li") as HTMLElement;
    await dragTo(userEvent, first, belowMiddleOf(third), { ghost: LIST_GHOST });
    // O fio de soltar aparece depois da terceira linha (antes da quarta).
    await waitFor(() =>
      expect(canvas.getAllByRole("listitem").some((row) => row.dataset.drop)).toBe(true),
    );
    await drop(userEvent);
    await expect(args.onReorder).toHaveBeenCalledTimes(1);
    await expect(args.onReorder).toHaveBeenCalledWith(expect.objectContaining({ from: 0, to: 2 }));
    await expect(reorderHandles(canvas)[2]).toBe(first);
    await expect(ghostOf(first, LIST_GHOST)).toBeNull();
  },
});

export const ArrastoQueNaoMove = meta.story({
  name: "Arrasto que não move",
  args: { reorderable: true, divider: "line", onReorder: fn() },
  parameters: {
    docs: {
      description: {
        story:
          "Fora da alça a linha não arrasta, e o Esc no meio do arrasto devolve a linha ao lugar.",
      },
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    const handles = reorderHandles(canvas);
    const first = handles[0] as HTMLElement;
    const row = first.closest("li") as HTMLElement;
    const third = (handles[2] as HTMLElement).closest("li") as HTMLElement;
    // Pelo texto da linha: nada vira arrasto.
    const text = canvas.getByText("Padaria Central");
    await dragTo(userEvent, text, belowMiddleOf(third));
    await expect(ghostOf(row, LIST_GHOST)).toBeNull();
    await drop(userEvent);
    // Pela alça, com Esc no meio.
    await dragTo(userEvent, first, belowMiddleOf(third), { ghost: LIST_GHOST });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(ghostOf(row, LIST_GHOST)).toBeNull());
    await drop(userEvent);
    await expect(args.onReorder).not.toHaveBeenCalled();
    await expect(reorderHandles(canvas)[0]).toBe(first);
  },
});

export const ArrastarPeloToque = meta.story({
  name: "Arrastar pelo toque",
  args: { reorderable: true, divider: "line", onReorder: fn() },
  parameters: {
    docs: {
      description: {
        story: "O mesmo arrasto com o dedo: pela alça move, pelo resto da linha não.",
      },
    },
  },
  play: async ({ canvas, userEvent, args }) => {
    const handles = reorderHandles(canvas);
    const first = handles[0] as HTMLElement;
    const second = (handles[1] as HTMLElement).closest("li") as HTMLElement;
    await dragTo(userEvent, canvas.getByText("Padaria Central"), belowMiddleOf(second), {
      pointer: "touch",
    });
    await expect(ghostOf(first, LIST_GHOST)).toBeNull();
    await drop(userEvent, "touch");
    await dragTo(userEvent, first, belowMiddleOf(second), { pointer: "touch", ghost: LIST_GHOST });
    await drop(userEvent, "touch");
    await expect(args.onReorder).toHaveBeenCalledTimes(1);
    await expect(args.onReorder).toHaveBeenCalledWith(expect.objectContaining({ from: 0, to: 1 }));
  },
});

const archiveOrder = fn();
const removeOrder = fn();

export const DeslizarALinha = meta.story({
  name: "Deslizar a linha",
  args: {
    divider: "line",
    swipeActions: () => ({
      start: { id: "archive", label: "Arquivar", icon: <PackageIcon />, onSelect: archiveOrder },
      end: {
        id: "remove",
        label: "Tirar da lista",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: removeOrder,
      },
    }),
  },
  parameters: {
    docs: {
      description: {
        story:
          "No toque, deslizar a linha além do limiar executa a ação daquele lado; o mouse não desliza. As duas ações estão também no menu do item.",
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    archiveOrder.mockClear();
    removeOrder.mockClear();
    const text = canvas.getByText("Padaria Central");
    const row = text.closest("li") as HTMLElement;
    const { clientX, clientY } = centerOf(text);
    const far = row.getBoundingClientRect().width * 0.7;
    // Com o mouse a linha não desliza.
    await dragTo(userEvent, text, { clientX: clientX - far, clientY });
    await drop(userEvent);
    await expect(removeOrder).not.toHaveBeenCalled();
    // Com o dedo, para o início: a ação do fim.
    await dragTo(userEvent, text, { clientX: clientX - far, clientY }, { pointer: "touch" });
    await waitFor(() => expect(row).toHaveAttribute("data-swipe-armed"));
    await expect(row).toHaveAttribute("data-swipe-side", "end");
    await drop(userEvent, "touch");
    await expect(removeOrder).toHaveBeenCalledTimes(1);
    await expect(archiveOrder).not.toHaveBeenCalled();
    await waitFor(() => expect(row).not.toHaveAttribute("data-swiping"));
    // Para o fim: a ação do início.
    await dragTo(userEvent, text, { clientX: clientX + far, clientY }, { pointer: "touch" });
    await drop(userEvent, "touch");
    await expect(archiveOrder).toHaveBeenCalledTimes(1);
    await expect(removeOrder).toHaveBeenCalledTimes(1);
  },
});
