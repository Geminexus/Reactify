import { useState } from "react";
import { fn } from "storybook/test";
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

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import { Button } from "../../actions/button/button";
import { OrdersTable, type OrderRow } from "../../../docs/orders-table.fixture";
import type { FilterFieldConfig } from "../table-filters";
import preview from "../../../../../../apps/docs/.storybook/preview";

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

const filterFields: FilterFieldConfig[] = [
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

const success: DataTableProps<InvoiceRow>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

const initialState: TableState = { page: 1, pageSize: 10, filters: {} };

/**
 * Dono do estado na story, como o app consumidor faz na tela (ligando o
 * estado à URL, por exemplo). No modo
 * server, simula o servidor: devolve só a página pedida e o total.
 */
function ControlledTable(props: DataTableProps<InvoiceRow>) {
  const [state, setState] = useState(props.state);
  const tableProps: DataTableProps<InvoiceRow> =
    props.mode === "server"
      ? {
          ...props,
          rows: props.rows.slice((state.page - 1) * state.pageSize, state.page * state.pageSize),
          total: props.rows.length,
        }
      : props;
  return (
    <DataTable<InvoiceRow>
      {...tableProps}
      state={state}
      onStateChange={(next) => {
        props.onStateChange(next);
        setState(next);
      }}
    />
  );
}

const meta = preview.meta({
  title: "Dados/DataTable",
  component: DataTable<InvoiceRow>,
  // Moldura própria, mais fina que o `padded` (ver `layout`): as colunas padrão
  // cabem no quadro da página de docs a 1440 sem rolagem lateral.
  render: (args) => (
    <div className="p-2">
      <ControlledTable {...args} />
    </div>
  ),
  args: {
    mode: "client",
    rows: invoices,
    columns,
    state: initialState,
    onStateChange: fn(),
    getRowId: (row: InvoiceRow) => row.id,
    query: success,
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
        "`client`: ordena, filtra e pagina em memória. `server`: a página vem pronta, `total` dá as páginas e a ordenação fica desligada.",
    },
    rows: {
      control: "object",
      description: "Linhas: a lista inteira (cliente) ou a página (server).",
    },
    columns: {
      control: "object",
      description:
        "Colunas por configuração: `text`, `status`, `date`, `number`, `actions` ou `custom`, com `priority` para o cartão do celular. A coluna `date` aceita `format` (`date`, `datetime` ou `time`; padrão `datetime`) e `number` exige o `format` do número.",
    },
    state: {
      control: "object",
      description: "Página, tamanho, ordenação e filtros (o que o app liga à URL).",
    },
    onStateChange: { description: "Recebe o estado novo a cada troca de página, ordem ou filtro." },
    total: { control: "number", description: "Total de linhas no servidor (só no modo server)." },
    getRowId: { control: false, description: "Id estável da linha (seleção e chave)." },
    selection: {
      control: false,
      description: "Liga a seleção; `bulkActions` recebe os ids marcados.",
    },
    query: {
      control: "object",
      description:
        "Estado da busca (`DataState` sem `data`): `status`, `error`, `isFetching` e `refetch`.",
    },
    empty: {
      control: "object",
      description: "Vazio sem filtro: o que falta e a ação que resolve.",
    },
    emptyFiltered: {
      control: "object",
      description: "Vazio por filtro; ganha sempre o botão “Limpar filtros”.",
    },
    filters: {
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
        "Opções do seletor de itens por página (padrão `[10, 25, 50, 100]`); `state.pageSize` é uma delas.",
    },
    // A descrição destas (e de `renderExpanded` e `onRowClick`, funções sem
    // controle) vem do TSDoc (docgen); os exemplos estão em Recursos.
    stickyHeader: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    columnVisibility: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    className: { control: false },
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Lista em tabela, por configuração de colunas, com ordenação, filtros, paginação, seleção e ações de linha. Num contêiner estreito, cada linha vira um cartão.

**Quando usar**
- Para listas de registros que a pessoa compara, ordena ou filtra (faturas, pedidos, clientes).
- Quando a lista precisa guardar página e filtros na URL: o app consumidor liga o \`state\` e o \`onStateChange\` à URL.

**Quando não usar**
- Para poucos itens sem comparação entre colunas: use uma lista simples.
- Para conteúdo rico por item (prévia, descrição longa): use grade de cartões.

**Responsividade**
A forma segue a largura do contêiner (\`@container\`), não a da tela:
- A partir de 672px (\`@2xl\`): tabela com cabeçalho, rolagem lateral se as colunas não cabem, cabeçalho e rodapé presos na rolagem.
- Abaixo de 672px: cada linha vira um cartão. A coluna de \`priority\` 1 é o título, as de 2 aparecem com rótulo e as de 3 somem; a ordenação vai para um seletor; o texto longo quebra linha em vez de cortar; o rodapé segue o fim da lista.
- Os filtros (\`filters\`) têm uma coluna, duas a partir de 448px e quatro a partir de 768px de contêiner.`,
      },
    },
  },
});

export const Playground = meta.story({});

export const Cliente = meta.story({
  name: "Cliente",
  args: { state: { page: 1, pageSize: 10, filters: {}, sort: { id: "total", desc: true } } },
  parameters: {
    docs: {
      description: {
        story: "A lista inteira chega de uma vez; ordenar e paginar acontecem em memória.",
      },
    },
  },
});

export const Server = meta.story({
  // O `total` real sai do `ControlledTable`, que pagina a lista como o servidor faria.
  args: { mode: "server", total: invoices.length },
  parameters: {
    docs: {
      description: {
        story:
          "A página vem do servidor e o total dá o número de páginas; os cabeçalhos não ordenam: a ordem é a que o servidor devolve.",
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

export const Filtros = meta.story({
  args: {
    filters: filterFields,
    state: { page: 1, pageSize: 10, filters: { status: "overdue" } },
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

export const Vazio = meta.story({ args: { rows: [] } });

export const VazioPorFiltro = meta.story({
  name: "Vazio por filtro",
  args: {
    filters: filterFields,
    state: { page: 1, pageSize: 10, filters: { customer: "distribuidora internacional" } },
  },
});

export const Erro = meta.story({
  args: {
    rows: [],
    query: { ...success, status: "error", error: new Error("O servidor não respondeu.") },
  },
});

export const Celular = meta.story({
  args: {
    filters: filterFields,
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
  args: { rows: longInvoices },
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
  args: { rows: longInvoices },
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

const pending: DataTableProps<OrderRow>["query"] = { ...success, status: "pending" };

export const Carregando = meta.story({
  render: () => (
    <div className="flex flex-col gap-8 p-2">
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Pedidos</h3>
        <OrdersTable query={pending} />
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-meta font-semibold text-muted-foreground">Com seleção e expansão</h3>
        <OrdersTable
          query={pending}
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
          "Primeira carga, sem dado: a mesma tabela, com o cabeçalho real (e o botão de ordenar) sobre até 8 linhas de esqueleto na altura da linha real, com a caixa de seleção e o botão de expandir quando há. Sem `width` nas colunas, o layout é automático e as larguras podem mudar quando as linhas chegam (ver a story Larguras declaradas). Abaixo de 672px de contêiner, cada linha do esqueleto vira o cartão, como as linhas reais.",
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
        query={pending}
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
      <OrdersTable query={{ ...success, isFetching: fetching }} />
    </div>
  );
}

export const Atualizando = meta.story({
  render: () => <RefreshingOrders />,
  parameters: {
    docs: {
      description: {
        story:
          "Nova busca com dado na tela: uma barra linear corre sob o cabeçalho e as linhas seguem visíveis. A barra é sobreposta, então aparecer e sumir não muda a altura de nada. Abaixo de 672px de contêiner ela fica no vão entre o total e o primeiro cartão. Com movimento reduzido, a barra fica cheia, esmaecida e parada.",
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
          <OrdersTable density={density} query={pending} />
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
