import { useState } from "react";
import { expect, fn, within } from "storybook/test";
import {
  ArchiveIcon,
  CircleCheckIcon,
  CircleMinusIcon,
  CopyIcon,
  HourglassIcon,
  LoaderCircleIcon,
  MailIcon,
  OctagonXIcon,
  PlusIcon,
  ReceiptIcon,
  Trash2Icon,
} from "lucide-react";

import {
  DataTable,
  type DataTableProps,
  type TableState,
} from "@geminexus/reactify/components/data/data-table/data-table";
import type { ColumnConfig } from "@geminexus/reactify/components/data/data-table/columns";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { OrdersTable } from "./orders-table.fixture";
import type { DataTableFilterField } from "@geminexus/reactify/components/data/data-table/data-table";
import { queryItems } from "@geminexus/reactify/helpers";
import { useFormat } from "@geminexus/reactify/helpers";
import type { ChipAppearance } from "@geminexus/reactify/components/content/chip/chip";
import preview from "../../.storybook/preview";

interface InvoiceRow {
  id: string;
  /** Número curto da fatura, o que a pessoa cita ao telefone. */
  code: string;
  customer: string;
  seller: string;
  status: "collecting" | "open" | "paid" | "overdue" | "cancelled";
  issuedAt: string;
  /** Total da fatura, em reais (formato `currency` com a moeda do `KitProvider`). */
  total: number;
}

const customers = [
  "Mercado Bom Preço",
  "Papelaria Central",
  "Casa & Jardim Ltda.",
  "Padaria Pão Quente",
  "Oficina Dois Irmãos",
  "Farmácia Vida Plena",
  "Livraria do Bairro",
];
const sellers = ["Ana Lima", "Bruno Reis", "Carla Dias", "Diego Rocha", "Elisa Prado"];
const statuses: InvoiceRow["status"][] = ["paid", "paid", "collecting", "overdue", "open"];

const invoices: InvoiceRow[] = Array.from({ length: 42 }, (_, index) => ({
  id: `inv_${(9_871 - index).toString(36)}`,
  code: (0x4f2a9c - index * 7_919).toString(16).toUpperCase().padStart(6, "0"),
  customer: customers[index % customers.length],
  seller: sellers[index % sellers.length],
  status: index === 6 ? "cancelled" : statuses[index % statuses.length],
  issuedAt: new Date(Date.UTC(2026, 10, 30, 18, 40) - index * 47 * 60_000).toISOString(),
  total: [42.9, 318.5, 2475, 119.9, 610.2, 87.1, 9.9][index % 7],
}));

const statusLabels = {
  collecting: "Em cobrança",
  open: "Em aberto",
  paid: "Paga",
  overdue: "Vencida",
  cancelled: "Cancelada",
};

const columns: ColumnConfig<InvoiceRow>[] = [
  {
    id: "code",
    header: "Nº",
    type: "custom",
    priority: 2,
    // O número que a pessoa cita: mono e tabular, como na nota impressa.
    cell: (row) => (
      <span className="font-mono text-meta whitespace-nowrap text-muted-foreground tabular-nums">
        {row.code}
      </span>
    ),
  },
  { id: "customer", header: "Cliente", type: "text", priority: 1, sortable: true },
  { id: "seller", header: "Vendedor", type: "text", priority: 2, sortable: true },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      collecting: {
        label: statusLabels.collecting,
        color: "progress",
        icon: <LoaderCircleIcon />,
        loading: true,
      },
      open: { label: statusLabels.open, color: "warning", icon: <HourglassIcon /> },
      paid: { label: statusLabels.paid, color: "success", icon: <CircleCheckIcon /> },
      overdue: { label: statusLabels.overdue, color: "danger", icon: <OctagonXIcon /> },
      cancelled: {
        label: statusLabels.cancelled,
        color: "var(--muted-foreground)",
        icon: <CircleMinusIcon />,
      },
    },
  },
  { id: "issuedAt", header: "Emissão", type: "date", sortable: true },
  {
    id: "total",
    header: "Total",
    type: "number",
    format: "currency",
    priority: 2,
    sortable: true,
  },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: (row) => [
      { id: "resend", label: "Enviar segunda via", icon: <MailIcon />, onSelect: fn() },
      { id: "copy", label: "Copiar número", icon: <CopyIcon />, onSelect: fn() },
      {
        id: "cancel",
        label: "Cancelar fatura",
        icon: <Trash2Icon />,
        destructive: true,
        onSelect: fn(),
        disabled: row.status === "open" ? false : "Só faturas em aberto podem ser canceladas.",
      },
    ],
  },
];

const filterFields: DataTableFilterField<InvoiceRow>[] = [
  { type: "text", name: "customer", label: "Buscar cliente", placeholder: "Nome do cliente" },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "select",
    name: "seller",
    label: "Vendedor",
    options: sellers.map((name) => ({ value: name, label: name })),
  },
];

// No servidor, só ordena o que o backend ordena: a coluna diz `sortable: true`.
const serverColumns: ColumnConfig<InvoiceRow>[] = columns.map((column) =>
  column.id === "customer" || column.id === "issuedAt" || column.id === "total"
    ? { ...column, sortable: true }
    : { ...column, sortable: undefined },
);

/**
 * Simula o servidor na story: o estado fica no app (como a tela que o liga à
 * URL) e a tabela recebe só a página pedida, já ordenada, e o total.
 */
function ServerTable({ onStateChange }: { onStateChange?: (state: TableState) => void }) {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  // O "backend": ordena e pagina com o motor de dados, como uma API faria.
  const page = queryItems(invoices, state, { fields: serverColumns, locale: "pt-BR" });
  return (
    <DataTable
      items={page.items}
      columns={serverColumns}
      mode="server"
      total={page.total}
      state={state}
      onStateChange={(next) => {
        onStateChange?.(next);
        setState(next);
      }}
    />
  );
}

const meta = preview.meta({
  title: "Dados/DataTable",
  component: DataTable<InvoiceRow>,
  // Moldura própria, mais fina que o `padded` (ver `layout`): as colunas padrão
  // cabem no quadro da página de docs a 1440 sem rolagem lateral. No modo
  // `client` o estado fica na tabela; o `server` pede o estado no app.
  render: (args) => (
    <div className="p-2">
      {args.mode === "server" ? (
        <ServerTable onStateChange={args.onStateChange} />
      ) : (
        <DataTable<InvoiceRow> {...args} />
      )}
    </div>
  ),
  args: {
    mode: "client",
    items: invoices,
    columns,
    onStateChange: fn(),
    empty: {
      icon: <ReceiptIcon />,
      title: "Nenhuma fatura ainda",
      description: "Fature um pedido para ver o histórico de cobranças aqui.",
      action: { id: "new-invoice", label: "Nova fatura", icon: <PlusIcon />, onSelect: fn() },
    },
    emptyFiltered: {
      title: "Nenhuma fatura com esses filtros",
      description: "Troque a situação ou o vendedor, ou limpe os filtros para ver todas.",
    },
  },
  argTypes: {
    mode: {
      control: "inline-radio",
      options: ["client", "server"],
      description:
        "`client`: ordena, filtra e pagina em memória. `server`: a página vem pronta, `total` dá as páginas e só a coluna com `sortable: true` ordena.",
    },
    items: {
      control: "object",
      description: "Itens: a lista inteira (cliente) ou a página (server).",
    },
    columns: {
      control: "object",
      description:
        "Colunas por configuração: `text` (o padrão, sem `type`), `status`, `date`, `number`, `actions` ou `custom`, com `priority` para o cartão do celular. No cliente, toda coluna de dado ordena (exceto `custom` sem `accessor` nem `sort`); no servidor, só com `sortable: true`. `align` alinha (padrão: `end` em número), `cell` troca só o desenho e `href` faz do texto um link. A coluna `date` aceita `format` (`date`, `datetime` ou `time`; padrão `datetime`) e `number` aceita `format` (padrão `integer`) e `fractionDigits`.",
    },
    state: {
      control: false,
      description:
        "Página, tamanho, ordenação e filtros controlados pelo app (o que ele liga à URL). Sem ele, no modo `client`, a tabela guarda o estado.",
    },
    defaultState: {
      control: false,
      description:
        "Estado inicial sem controlar; o que falta vem de `{ page: 1, pageSize: pageSizeOptions[0], filters: {} }`.",
    },
    onStateChange: { description: "Recebe o estado novo a cada troca de página, ordem ou filtro." },
    total: { control: "number", description: "Total de itens no servidor (só no modo server)." },
    getItemId: {
      control: false,
      description:
        "Id estável do item (seleção e chave). Padrão `String(item.id)`; obrigatório quando o item não tem `id`.",
    },
    selection: {
      control: false,
      description: "Liga a seleção; `bulkActions` recebe os ids marcados.",
    },
    query: {
      control: "object",
      description:
        "Estado da busca (`DataStateInput` sem `data`, parcial): `status` (padrão `success`), `error`, `isFetching` e `refetch`. O resultado do TanStack Query serve direto.",
    },
    loading: {
      control: "boolean",
      description: "Carregando: sem itens, o esqueleto; com itens, a barra de atualizando.",
      table: { defaultValue: { summary: "false" } },
    },
    empty: {
      control: "object",
      description: "Vazio sem filtro: o que falta e a ação que resolve. Padrão: “Nenhum item”.",
    },
    emptyFiltered: {
      control: "object",
      description: "Vazio por filtro; ganha sempre o botão “Limpar filtros”.",
    },
    errorMessage: {
      control: "text",
      description: "Texto do erro; sem ele, o do kit (“Não foi possível carregar”).",
    },
    filterFields: {
      control: "object",
      description: "Campos de filtro (os mesmos do `FormBuilder`); o `name` é a chave do filtro.",
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description:
        "Respiro vertical das linhas na tabela larga. `default` é o padrão; `compact` é o mais justo.",
    },
    pageSizeOptions: {
      control: "object",
      description:
        "Opções do seletor de itens por página (padrão `[10, 25, 50, 100]`); `state.pageSize` é uma delas e a primeira é o tamanho inicial.",
    },
    // A descrição destas (e de `renderExpanded` e `onItemClick`, funções sem
    // controle) vem do TSDoc (docgen); os exemplos estão em Recursos.
    itemHref: { control: false },
    stickyHeader: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    columnVisibility: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    hiddenColumns: { control: "object" },
    defaultHiddenColumns: { control: "object" },
    onHiddenColumnsChange: { action: "onHiddenColumnsChange" },
    className: { control: false },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Lista em tabela, por configuração de colunas, com ordenação, filtros, paginação, seleção e ações de linha. Num contêiner estreito, cada linha vira um cartão.

**Quando usar**
- Para listas de registros que a pessoa compara, ordena ou filtra (faturas, pedidos, clientes).
- O caso comum é \`<DataTable items={pedidos} columns={colunas} />\`: a tabela guarda página, ordem e filtros sozinha.
- Quando a lista precisa guardar página e filtros na URL: o app consumidor liga o \`state\` e o \`onStateChange\` à URL.

**Quando não usar**
- Para poucos itens sem comparação entre colunas: use uma lista simples.
- Para conteúdo rico por item (prévia, descrição longa): use grade de cartões.

**Responsividade**
A forma segue a largura do contêiner (\`@container\`), não a da tela:
- A partir de 672px (\`@2xl\`): tabela com cabeçalho, rolagem lateral se as colunas não cabem, cabeçalho e rodapé presos na rolagem.
- Abaixo de 672px: cada linha vira um cartão. A coluna de \`priority\` 1 é o título, as de 2 aparecem com rótulo e as de 3 somem; a ordenação vai para um seletor; o texto longo quebra linha em vez de cortar; o rodapé segue o fim da lista.
- Os filtros (\`filterFields\`) têm uma coluna, duas a partir de 448px e quatro a partir de 768px de contêiner.`,
      },
    },
  },
});

export const Playground = meta.story({});

export const Cliente = meta.story({
  name: "Cliente",
  args: { defaultState: { sort: { id: "total", desc: true } } },
  parameters: {
    docs: {
      description: {
        story:
          "A lista inteira chega de uma vez; ordenar e paginar acontecem em memória, com o estado na própria tabela (`defaultState` começa pela maior fatura).",
      },
    },
  },
});

export const Server = meta.story({
  // O `ServerTable` pagina a lista como o servidor faria e dá o `total`.
  render: (args) => (
    <div className="p-2">
      <ServerTable onStateChange={args.onStateChange} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A página vem do servidor e o total dá o número de páginas. Só as colunas com `sortable: true` (Cliente, Emissão e Total) ordenam: a troca vai a `state.sort`, volta à página 1, e as linhas ficam na ordem que o servidor devolve.",
      },
    },
  },
});

interface OrderRow {
  id: string;
  number: string;
  customer: string;
  email: string;
  status: "late" | "awaiting" | "shipped" | "delivered";
  total: number;
  items: number;
}

const order = (
  number: string,
  customer: string,
  email: string,
  status: OrderRow["status"],
  total: number,
  items: number,
): OrderRow => ({ id: `ord_${number}`, number, customer, email, status, total, items });

const orderRows: OrderRow[] = [
  order("4821", "Joana Lima", "joana.lima@bompreco.com.br", "shipped", 318.5, 3),
  order("4820", "Livraria do Bairro", "julio@livrariadobairro.com.br", "late", 2475, 12),
  order("4819", "Padaria Pão Quente", "lojas@paoquente.com.br", "delivered", 42.9, 1),
  order("4818", "Oficina Dois Irmãos", "jlopes@doisirmaos.ind.br", "awaiting", 610.2, 4),
  order("4817", "Farmácia Vida Plena", "compras@vidaplena.com.br", "delivered", 1189.75, 9),
  order("4816", "Casa & Jardim Ltda.", "financeiro@casaejardim.com.br", "late", 87.1, 2),
];

const orderColumnsWithDefaults: ColumnConfig<OrderRow>[] = [
  { id: "number", header: "Pedido", priority: 2 },
  {
    id: "customer",
    header: "Cliente",
    priority: 1,
    href: (row) => `#/pedidos/${row.id}`,
  },
  { id: "email", header: "E-mail", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    // Da mais grave à mais leve: a ordem das chaves é a ordem da coluna.
    statuses: {
      late: { label: "Atrasado", color: "danger", icon: <OctagonXIcon /> },
      awaiting: { label: "Aguardando pagamento", color: "warning", icon: <HourglassIcon /> },
      shipped: { label: "Em rota", color: "progress", icon: <LoaderCircleIcon /> },
      delivered: { label: "Entregue", color: "success", icon: <CircleCheckIcon /> },
    } satisfies Record<OrderRow["status"], ChipAppearance>,
  },
  { id: "items", header: "Itens", type: "number" },
  {
    id: "total",
    header: "Valor",
    type: "custom",
    align: "end",
    priority: 2,
    // Com `accessor`, a coluna `custom` ordena pelo valor.
    accessor: (row) => row.total,
    cell: (row) => <OrderValue total={row.total} items={row.items} />,
  },
];

/** O valor do pedido com o preço médio por item embaixo, em tinta apagada. */
function OrderValue({ total, items }: { total: number; items: number }) {
  const { formatNumber } = useFormat();
  return (
    <span className="inline-flex flex-col items-end leading-tight tabular-nums @max-2xl:items-start">
      <span className="font-medium whitespace-nowrap">{formatNumber("currency", total)}</span>
      <span className="text-meta whitespace-nowrap text-muted-foreground">
        {formatNumber("currency", total / items)} por item
      </span>
    </span>
  );
}

export const ColunasComPadrao = meta.story({
  name: "Colunas com padrão",
  render: () => (
    <div className="p-2">
      <DataTable items={orderRows} columns={orderColumnsWithDefaults} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    // Toda coluna de dado ordena, sem `sortable`; a situação vai da mais grave à mais leve.
    await userEvent.click(canvas.getByRole("button", { name: "Situação" }));
    const [, body] = canvas.getAllByRole("rowgroup");
    const first = within(body).getAllByRole("row")[0];
    await expect(within(first).getByText("Atrasado")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Joana Lima" })).toHaveAttribute(
      "href",
      "#/pedidos/ord_4821",
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          'Colunas só com `id` e `header` já são texto e ordenam pelo cabeçalho. O cliente é link (`href`, pelo `linkRenderer`), a situação ordena da mais grave à mais leve (a ordem das chaves do mapa) e o valor, uma coluna `custom` com `accessor`, alinha ao fim com `align: "end"`.',
      },
    },
  },
});

export const SelecaoELote = meta.story({
  name: "Seleção e lote",
  args: {
    selection: {
      bulkActions: (ids: string[]) => [
        { id: "archive", label: `Arquivar ${ids.length}`, icon: <ArchiveIcon />, onSelect: fn() },
        { id: "delete", label: "Excluir", icon: <Trash2Icon />, destructive: true, onSelect: fn() },
      ],
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Marque linhas para ver a faixa de ações em lote; a destrutiva fica em “Mais ações”.",
      },
    },
  },
});

export const LinkDoItem = meta.story({
  name: "Link do item",
  args: { itemHref: (row: InvoiceRow) => `#faturas/${row.id}` },
  // Pelo teclado: as linhas são uma parada de Tab só, e as setas andam entre elas.
  play: async ({ canvas, userEvent }) => {
    const rows = canvas.getAllByRole("row", {
      description: "Pressione Enter para abrir. Use as setas para mudar de linha.",
    });
    await expect(rows.filter((row) => row.tabIndex === 0)).toEqual([rows[0]]);
    const [link] = canvas.getAllByRole("link", { name: "Mercado Bom Preço" });
    await expect(link).toHaveAttribute("href", `#faturas/${invoices[0].id}`);
    rows[0].focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(rows[1]).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(rows[rows.length - 1]).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`itemHref` faz o nome do cliente (a coluna de `priority` 1) virar link pelo `linkRenderer`: o clique fora dos controles e o Enter na linha seguem esse link, que mostra o destino e abre em nova aba com Ctrl ou ⌘. As linhas são uma parada de Tab só; as setas, Home e End andam entre elas.",
      },
    },
  },
});

export const LinkDoItemCelular = meta.story({
  ...LinkDoItem.input,
  name: "Link do item no celular",
  play: undefined,
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Filtros = meta.story({
  args: {
    filterFields,
    defaultState: { filters: { status: "overdue" } },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Os filtros usam os campos do formulário; o aplicado vira pílula e filtrar volta à página 1.",
      },
    },
  },
});

export const Vazio = meta.story({ args: { items: [] } });

export const VazioPadrao = meta.story({
  name: "Vazio padrão",
  args: { items: [], empty: undefined },
  parameters: {
    docs: {
      description: {
        story: "Sem `empty`, o vazio mostra o `emptyTitle` das mensagens do kit.",
      },
    },
  },
});

export const VazioPorFiltro = meta.story({
  name: "Vazio por filtro",
  args: {
    filterFields,
    defaultState: { filters: { customer: "distribuidora internacional" } },
  },
});

export const Erro = meta.story({
  args: {
    items: [],
    query: { status: "error", error: new Error("O servidor não respondeu."), refetch: fn() },
    errorMessage: "Não deu para carregar as faturas",
  },
});

export const Celular = meta.story({
  args: {
    filterFields,
    selection: {
      bulkActions: () => [
        { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
      ],
    },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de 672px de contêiner cada linha vira cartão; a ordenação vai para o seletor.",
      },
    },
  },
});

/** A contagem do total, no formato do locale ("42 faturas"). */
function InvoiceCount({ count }: { count: number }) {
  const { formatCount } = useFormat();
  return (
    <span className="tabular-nums">
      {formatCount(count)} {count === 1 ? "fatura" : "faturas"}
    </span>
  );
}

// A quantidade no pé do Cliente e a soma no pé do Total (o número sai no
// formato da coluna); o Nº, a primeira coluna, leva o rótulo "Totais".
const columnsWithTotals: ColumnConfig<InvoiceRow>[] = columns.map((column) =>
  column.id === "customer"
    ? { ...column, footer: (rows) => <InvoiceCount count={rows.length} /> }
    : column.id === "total"
      ? { ...column, footer: (rows) => rows.reduce((sum, row) => sum + row.total, 0) }
      : column,
);

export const FaturasComTotal = meta.story({
  name: "Faturas com total",
  args: { columns: columnsWithTotals, filterFields },
  play: async ({ canvas, userEvent }) => {
    const totals = () => within(canvas.getAllByRole("rowgroup")[2]);
    // As 42 faturas de todas as páginas, não só as 10 da página.
    await expect(totals().getByText("42 faturas")).toBeVisible();
    await expect(totals().getByText(/21\.981,00/)).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Buscar cliente" }), "Papelaria");
    await expect(await totals().findByText("6 faturas")).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story:
          "O `footer` de cada coluna recebe as faturas filtradas de todas as páginas: a soma segue o filtro, não a página. No servidor, recebe só a página.",
      },
    },
  },
});

export const FaturasComTotalCelular = meta.story({
  name: "Faturas com total no celular",
  args: { columns: columnsWithTotals },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "No cartão, a linha de total vira o cartão “Totais” no fim da lista.",
      },
    },
  },
});

const longInvoices: InvoiceRow[] = invoices.slice(0, 4).map((invoice, index) => ({
  ...invoice,
  customer: [
    "Rede de Supermercados Bom Preço Distribuidora Regional de Alimentos e Bebidas do Centro-Oeste",
    "Cooperativa dos Produtores Rurais e Agroindústrias Familiares do Vale do Rio Pardo",
    invoice.customer,
    "Associação Comercial e Industrial dos Lojistas do Centro Histórico e Adjacências",
  ][index],
  seller:
    index === 1 ? "Maria Aparecida dos Santos Oliveira de Albuquerque Cavalcanti" : invoice.seller,
}));

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: { items: longInvoices },
  parameters: {
    docs: {
      description: {
        story:
          "Na tabela o texto longo trunca e mostra o resto no tooltip; no cartão (abaixo de 672px de contêiner), quebra quantas linhas precisar.",
      },
    },
  },
});

export const TextosLongosCelular = meta.story({
  name: "Textos longos no celular",
  args: { items: longInvoices },
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Densidade = meta.story({
  render: () => (
    <div className="flex flex-col gap-8 p-2">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <section key={density} className="flex flex-col gap-2">
          <h3 className="text-meta font-semibold text-muted-foreground">{density}</h3>
          <OrdersTable density={density} pageSize={10} />
        </section>
      ))}
    </div>
  ),
  parameters: {
    // Três tabelas lado a lado para comparar, cada uma com a sua navegação
    // "Paginação": a repetição é da comparação, não da peça.
    a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } },
    docs: {
      description: {
        story:
          "`compact` é a linha mais justa; `default` (o padrão) tem mais respiro; `comfortable`, mais ainda. No cartão do celular a densidade não muda nada.",
      },
    },
  },
});

export const ItensPorPagina = meta.story({
  name: "Itens por página e rodapé fixo",
  render: () => (
    <div className="p-2">
      <OrdersTable pageSize={50} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O total aparece no topo e no rodapé. Com mais linhas que a tela, o rodapé (total, itens por página e paginação) fica preso à base; abaixo de 672px de contêiner (cartões) ele não fica preso e segue o fim da lista. A lista de tamanhos abre alinhada à borda inicial do seletor. Trocar o tamanho volta à página 1.",
      },
    },
  },
});

export const Carregando = meta.story({
  render: () => (
    <div className="flex flex-col gap-8 p-2">
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Pedidos</h3>
        <OrdersTable loading items={[]} />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Com seleção e expansão</h3>
        <OrdersTable
          loading
          items={[]}
          selectable
          renderExpanded={(row) => <p className="text-meta">{row.product}</p>}
        />
      </section>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Primeira carga, sem dado (`loading` sem itens): a mesma tabela, com o cabeçalho real (e o botão de ordenar) sobre até 8 linhas de esqueleto na altura da linha real, com a caixa de seleção e o botão de expandir quando há. Sem `width` nas colunas, o layout é automático e as larguras podem mudar quando as linhas chegam (ver a story Larguras declaradas). Abaixo de 672px de contêiner, cada linha do esqueleto vira o cartão, como as linhas reais.",
      },
    },
  },
});

export const CarregandoCelular = meta.story({
  name: "Carregando no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => (
    <div className="p-2">
      <OrdersTable
        loading
        items={[]}
        renderExpanded={(row) => <p className="text-meta">{row.product}</p>}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "No contêiner abaixo de 672px o esqueleto tem a forma do cartão real: o traço do título, um par rótulo e valor por coluna de prioridade 2, o canto do menu de ações e o pé do “Detalhes” quando a linha expande.",
      },
    },
  },
});

/** Recarga ligada por botão: mostra que a barra entra e sai sem mexer nas linhas. */
function RefreshingOrders() {
  const [fetching, setFetching] = useState(true);
  return (
    <div className="flex flex-col gap-3 p-2">
      <div>
        <Button variant="tonal" size="sm" onClick={() => setFetching((value) => !value)}>
          {fetching ? "Parar a recarga" : "Recarregar"}
        </Button>
      </div>
      <OrdersTable loading={fetching} />
    </div>
  );
}

export const Atualizando = meta.story({
  render: () => <RefreshingOrders />,
  parameters: {
    docs: {
      description: {
        story:
          "Nova busca com dado na tela (`loading` com itens): uma barra linear corre sob o cabeçalho e as linhas seguem visíveis. A barra é sobreposta, então aparecer e sumir não muda a altura de nada. Abaixo de 672px de contêiner ela fica no vão entre o total e o primeiro cartão. Com movimento reduzido, a barra fica cheia, esmaecida e parada.",
      },
    },
  },
});

export const AtualizandoCelular = meta.story({
  name: "Atualizando no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => <RefreshingOrders />,
});

export const CarregandoDensidade = meta.story({
  name: "Carregando por densidade",
  render: () => (
    <div className="flex flex-col gap-8 p-2">
      {(["compact", "default", "comfortable"] as const).map((density) => (
        <section key={density} className="flex flex-col gap-2">
          <h3 className="text-meta font-semibold text-muted-foreground">{density}</h3>
          <OrdersTable density={density} loading items={[]} />
        </section>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A linha do esqueleto tem a altura da linha real em cada densidade (compare com a story Densidade): a troca para o dado não muda a altura das linhas.",
      },
    },
  },
});
