import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ArchiveIcon, CopyIcon, PlayIcon, PlusIcon, SquareIcon, Trash2Icon } from "lucide-react";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import { Button } from "../../actions/button/button";
import { OrdersTable, type OrderRow } from "../../../docs/orders-table.fixture";
import type { FilterFieldConfig } from "../table-filters";
import { statusPresets } from "../status-badge/status-badge";

interface RunRow {
  id: string;
  /** Código curto da execução, como o número de uma ordem de serviço. */
  code: string;
  title: string;
  agent: string;
  status: "running" | "waiting" | "completed" | "failed" | "cancelled";
  startedAt: string;
  /** Total faturado, em reais (formato `currency` com a moeda do `KitProvider`). */
  total: number;
}

const titles = [
  "Triagem dos chamados de suporte",
  "Resumo diário das vendas",
  "Conferência de notas fiscais",
  "Curadoria de notícias do setor",
  "Revisão de contrato de fornecedor",
  "Atualização da base de conhecimento",
  "Classificação de e-mails recebidos",
];
const agentNames = [
  "Atendente",
  "Analista de vendas",
  "Conferente",
  "Curador",
  "Revisor jurídico",
  "Classificador",
];
const statuses: RunRow["status"][] = ["completed", "completed", "running", "failed", "waiting"];

const runs: RunRow[] = Array.from({ length: 42 }, (_, index) => ({
  id: `run_${(9_871 - index).toString(36)}`,
  // No app, o código sai do id por `shortCode`; aqui, o mesmo formato à mão.
  code: (0x4f2a9c - index * 7_919).toString(16).toUpperCase().padStart(6, "0"),
  title: titles[index % titles.length],
  agent: agentNames[index % agentNames.length],
  status: index === 6 ? "cancelled" : statuses[index % statuses.length],
  startedAt: new Date(Date.UTC(2026, 10, 30, 18, 40) - index * 47 * 60_000).toISOString(),
  total: [42.9, 318.5, 2475, 119.9, 610.2, 87.1, 9.9][index % 7],
}));

const statusLabels = {
  running: "Executando",
  waiting: "Aguardando aprovação",
  completed: "Concluído",
  failed: "Falhou",
  cancelled: "Cancelado",
};

const columns: ColumnConfig<RunRow>[] = [
  {
    id: "code",
    header: "Nº",
    type: "custom",
    priority: 2,
    // O número que a pessoa cita: mono e tabular, como na ordem de serviço.
    cell: (row) => (
      <span className="font-mono text-meta whitespace-nowrap text-muted-foreground tabular-nums">
        {row.code}
      </span>
    ),
  },
  { id: "title", header: "Execução", type: "text", priority: 1, sortable: true },
  { id: "agent", header: "Agente", type: "text", priority: 2, sortable: true },
  {
    id: "status",
    header: "Estado",
    type: "status",
    priority: 2,
    statuses: {
      running: { ...statusPresets.running, label: statusLabels.running },
      waiting: { ...statusPresets.waiting, label: statusLabels.waiting },
      completed: { ...statusPresets.success, label: statusLabels.completed },
      failed: { ...statusPresets.danger, label: statusLabels.failed },
      cancelled: { ...statusPresets.muted, label: statusLabels.cancelled },
    },
  },
  { id: "startedAt", header: "Início", type: "date", sortable: true },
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
      { id: "rerun", label: "Executar de novo", icon: <PlayIcon />, onSelect: fn() },
      { id: "copy", label: "Copiar id", icon: <CopyIcon />, onSelect: fn() },
      {
        id: "stop",
        label: "Interromper",
        icon: <SquareIcon />,
        destructive: true,
        onSelect: fn(),
        disabled: row.status === "running" ? false : "Só execuções em andamento podem parar.",
      },
    ],
  },
];

const filterFields: FilterFieldConfig[] = [
  { type: "text", name: "title", label: "Buscar execução", placeholder: "Nome da execução" },
  {
    type: "select",
    name: "status",
    label: "Estado",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "select",
    name: "agent",
    label: "Agente",
    options: agentNames.map((name) => ({ value: name, label: name })),
  },
];

const success: DataTableProps<RunRow>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

const initialState: TableState = { page: 1, pageSize: 10, filters: {} };

/**
 * Dono do estado na story, como o `useTableSearch` faz na tela. No modo
 * server, simula o servidor: devolve só a página pedida e o total.
 */
function ControlledTable(props: DataTableProps<RunRow>) {
  const [state, setState] = useState(props.state);
  const tableProps: DataTableProps<RunRow> =
    props.mode === "server"
      ? {
          ...props,
          rows: props.rows.slice((state.page - 1) * state.pageSize, state.page * state.pageSize),
          total: props.rows.length,
        }
      : props;
  return (
    <DataTable<RunRow>
      {...tableProps}
      state={state}
      onStateChange={(next) => {
        props.onStateChange(next);
        setState(next);
      }}
    />
  );
}

const meta = {
  title: "Dados/DataTable",
  component: DataTable<RunRow>,
  // Moldura própria, mais fina que o `padded` (ver `layout`): as colunas padrão
  // cabem no quadro da página de docs a 1440 sem rolagem lateral.
  render: (args) => (
    <div className="p-2">
      <ControlledTable {...args} />
    </div>
  ),
  args: {
    mode: "client",
    rows: runs,
    columns,
    state: initialState,
    onStateChange: fn(),
    getRowId: (row: RunRow) => row.id,
    query: success,
    empty: {
      icon: <PlayIcon />,
      title: "Nenhuma execução ainda",
      description: "Execute um agente ou uma automação para ver o histórico aqui.",
      action: { id: "new-run", label: "Nova execução", icon: <PlusIcon />, onSelect: fn() },
    },
    emptyFiltered: {
      title: "Nenhuma execução com esses filtros",
      description: "Troque o estado ou o agente, ou limpe os filtros para ver todas.",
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
        "Colunas por configuração: `text`, `status`, `date`, `number`, `actions` ou `custom`, com `priority` para o cartão do celular.",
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
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `Lista em tabela, por configuração de colunas, com ordenação, filtros, paginação, seleção e ações de linha. Num contêiner estreito, cada linha vira um cartão.

**Quando usar**
- Para listas de registros que a pessoa compara, ordena ou filtra (execuções, agentes, credenciais).
- Quando a lista precisa guardar página e filtros na URL (com \`useTableSearch\` no app).

**Quando não usar**
- Para poucos itens sem comparação entre colunas: use uma lista simples.
- Para conteúdo rico por item (prévia, descrição longa): use grade de cartões.`,
      },
    },
  },
} satisfies Meta<typeof DataTable<RunRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Cliente: Story = {
  name: "Cliente",
  args: { state: { page: 1, pageSize: 10, filters: {}, sort: { id: "total", desc: true } } },
  parameters: {
    docs: {
      description: {
        story: "A lista inteira chega de uma vez; ordenar e paginar acontecem em memória.",
      },
    },
  },
};

export const Server: Story = {
  // O `total` real sai do `ControlledTable`, que pagina a lista como o servidor faria.
  args: { mode: "server", total: runs.length },
  parameters: {
    docs: {
      description: {
        story:
          "A página vem do servidor e o total dá o número de páginas; os cabeçalhos não ordenam, porque nenhum endpoint aceita `sort` ainda.",
      },
    },
  },
};

export const SelecaoELote: Story = {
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
};

export const Filtros: Story = {
  args: {
    filters: filterFields,
    state: { page: 1, pageSize: 10, filters: { status: "failed" } },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Os filtros usam os campos do formulário; o aplicado vira pílula e filtrar volta à página 1.",
      },
    },
  },
};

export const Vazio: Story = { args: { rows: [] } };

export const VazioPorFiltro: Story = {
  name: "Vazio por filtro",
  args: {
    filters: filterFields,
    state: { page: 1, pageSize: 10, filters: { title: "reembolso internacional" } },
  },
};

export const Erro: Story = {
  args: {
    rows: [],
    query: { ...success, status: "error", error: new Error("O servidor não respondeu.") },
  },
};

export const Celular: Story = {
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
};

const longRuns: RunRow[] = runs.slice(0, 4).map((run, index) => ({
  ...run,
  title: [
    "Conferência mensal das notas fiscais eletrônicas de fornecedores internacionais com revisão manual obrigatória",
    "Resumo semanal das execuções com falha por limite de custo nas automações de atendimento ao cliente",
    run.title,
    "Classificação automática dos e-mails recebidos pela central de relacionamento com o consumidor",
  ][index],
  agent: index === 1 ? "Analista de conformidade regulatória e auditoria de contratos" : run.agent,
}));

export const TextosLongos: Story = {
  name: "Textos longos",
  args: { rows: longRuns },
  parameters: {
    docs: {
      description: {
        story:
          "Na tabela o texto longo trunca e mostra o resto no tooltip; no cartão (abaixo de 672px de contêiner), quebra quantas linhas precisar.",
      },
    },
  },
};

export const TextosLongosCelular: Story = {
  name: "Textos longos no celular",
  args: { rows: longRuns },
  globals: { viewport: { value: "celular", isRotated: false } },
};

export const Densidade: Story = {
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
    docs: {
      description: {
        story:
          "`compact` é a linha mais justa; `default` (o padrão) tem mais respiro; `comfortable`, mais ainda. No cartão do celular a densidade não muda nada.",
      },
    },
  },
};

export const ItensPorPagina: Story = {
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
};

const pending: DataTableProps<OrderRow>["query"] = { ...success, status: "pending" };

export const Carregando: Story = {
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
};

export const CarregandoCelular: Story = {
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
};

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

export const Atualizando: Story = {
  render: () => <RefreshingOrders />,
  parameters: {
    docs: {
      description: {
        story:
          "Nova busca com dado na tela: uma barra linear corre sob o cabeçalho e as linhas seguem visíveis. A barra é sobreposta, então aparecer e sumir não muda a altura de nada. Abaixo de 672px de contêiner ela fica no vão entre o total e o primeiro cartão. Com movimento reduzido, a barra fica cheia, esmaecida e parada.",
      },
    },
  },
};

export const AtualizandoCelular: Story = {
  name: "Atualizando no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  render: () => <RefreshingOrders />,
};

export const CarregandoDensidade: Story = {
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
};
