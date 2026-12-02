import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { TableFilters, type TableFiltersProps } from "./table-filters";
import { Button } from "../actions/button/button";
import { Card } from "../content/card/card";
import type { FilterFieldConfig } from "./table-filters";

interface RunFilters {
  q?: string;
  status?: string;
  agents?: string[];
  since?: Date;
}

const fields: FilterFieldConfig<RunFilters>[] = [
  { type: "text", name: "q", label: "Buscar execução", placeholder: "Nome da execução" },
  {
    type: "select",
    name: "status",
    label: "Estado",
    options: [
      { value: "running", label: "Executando" },
      { value: "waiting", label: "Aguardando aprovação" },
      { value: "completed", label: "Concluído" },
      { value: "failed", label: "Falhou" },
    ],
  },
  {
    type: "autocomplete",
    name: "agents",
    label: "Agentes",
    multiple: true,
    options: [
      { value: "atendente", label: "Atendente" },
      { value: "conferente", label: "Conferente" },
      { value: "curador", label: "Curador" },
    ],
  },
  { type: "date", name: "since", label: "Desde" },
];

/** Dono dos valores na story; na tela, é o `state.filters` da tabela. */
function ControlledFilters(props: TableFiltersProps<RunFilters>) {
  const [values, setValues] = useState(props.values);
  return (
    <div className="@container w-full">
      <TableFilters
        {...props}
        values={values}
        onChange={(next) => {
          props.onChange(next);
          setValues(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "Dados/TableFilters",
  component: TableFilters<RunFilters>,
  render: (args) => <ControlledFilters {...args} />,
  args: { fields, values: { status: "failed", agents: ["atendente", "curador"] }, onChange: fn() },
  argTypes: {
    fields: {
      control: "object",
      description: "Campos do kit (os mesmos do `FormBuilder`); o `name` é a chave do filtro.",
    },
    values: { control: "object", description: "Filtros aplicados." },
    onChange: { description: "Recebe os filtros inteiros, sem as chaves vazias." },
    variant: {
      control: "inline-radio",
      options: ["outlined", "flat", "tonal"],
      description: "Superfície do cartão próprio; dentro de um `Card`, ignorada.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Espaçamento interno do cartão próprio; dentro de um `Card`, ignorado.",
      table: { defaultValue: { summary: "default" } },
    },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Filtros de uma lista com os campos do formulário e as pílulas do que está aplicado.

**Quando usar**
- Acima de uma \`DataTable\` (ela já monta os filtros pela prop \`filters\`).
- Sobre qualquer lista que guarde os filtros na URL.

**Quando não usar**
- Para uma busca única de texto: um campo de busca basta.
- Para editar dados: use o \`FormBuilder\`.`,
      },
    },
  },
} satisfies Meta<typeof TableFilters<RunFilters>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SemFiltro: Story = { name: "Sem filtro", args: { values: {} } };

export const Celular: Story = {
  globals: { viewport: { value: "celular", isRotated: false } },
};

// Filtros que o botão "Adicionar" aplica, um por vez, na ordem.
const presenceSteps: Partial<RunFilters>[] = [
  { status: "failed" },
  { agents: ["atendente"] },
  { since: new Date(2026, 10, 1) },
  { q: "fechamento" },
];

/** Aplica e tira filtros por botão, para ver a pílula entrar e sair. */
function FiltersWithPresence(props: TableFiltersProps<RunFilters>) {
  const [values, setValues] = useState<Partial<RunFilters>>({});
  const next = presenceSteps.find((step) => {
    const [key] = Object.keys(step) as (keyof RunFilters)[];
    return values[key] === undefined;
  });
  const appliedKeys = Object.keys(values) as (keyof RunFilters)[];
  return (
    <div className="@container flex w-full flex-col gap-4">
      <div className="flex gap-2">
        <Button
          variant="outlined"
          color="neutral"
          disabled={next === undefined}
          onClick={() => setValues((current) => ({ ...current, ...next }))}
        >
          Adicionar
        </Button>
        <Button
          variant="outlined"
          color="neutral"
          disabled={appliedKeys.length === 0}
          onClick={() =>
            setValues((current) => {
              const { [appliedKeys[0]]: _removed, ...rest } = current;
              return rest;
            })
          }
        >
          Remover
        </Button>
      </div>
      <TableFilters
        {...props}
        values={values}
        onChange={(nextValues) => {
          props.onChange(nextValues);
          setValues(nextValues);
        }}
      />
    </div>
  );
}

export const PilulasQueEntramESaem: Story = {
  name: "Pílulas que entram e saem",
  parameters: {
    docs: {
      description: {
        story:
          "A pílula nova entra com fade e 4px de subida; a removida sai com fade e as vizinhas se reacomodam. A faixa entra com o primeiro filtro e sai com o último.",
      },
    },
  },
  render: (args) => <FiltersWithPresence {...args} />,
};

interface InvoiceFilters {
  customer?: string;
  status?: string;
}

const invoiceFields: FilterFieldConfig<InvoiceFilters>[] = [
  { type: "text", name: "customer", label: "Cliente", placeholder: "Nome do cliente" },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: [
      { value: "open", label: "Em aberto" },
      { value: "paid", label: "Paga" },
      { value: "overdue", label: "Vencida" },
    ],
  },
];

/** Filtros de faturas donos dos valores, com a superfície pedida. */
function InvoiceFiltersDemo(props: Pick<TableFiltersProps<InvoiceFilters>, "variant">) {
  const [values, setValues] = useState<Partial<InvoiceFilters>>({ status: "overdue" });
  return <TableFilters {...props} fields={invoiceFields} values={values} onChange={setValues} />;
}

export const Superficies: Story = {
  name: "Superfícies",
  render: () => (
    <div className="@container flex w-full flex-col gap-4">
      <InvoiceFiltersDemo />
      <InvoiceFiltersDemo variant="tonal" />
      <InvoiceFiltersDemo variant="flat" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`variant` escolhe a superfície do cartão próprio dos filtros: `outlined` (padrão, folha com fio), `tonal` (papel batido, sem fio; as pílulas aplicadas viram folha com fio, para não sumir no fundo) e `flat` (folha sem fio, sobre fundo que já a destaca). `density` muda o espaçamento interno.",
      },
    },
  },
};

export const DentroDeUmCartao: Story = {
  name: "Dentro de um cartão",
  render: () => (
    <Card title="Faturas do mês" subtitle="Filtros e lista no mesmo quadro">
      <div className="@container">
        <InvoiceFiltersDemo />
      </div>
      <p className="text-meta text-muted-foreground">A lista de faturas vem aqui.</p>
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Dentro de um `Card` os filtros não abrem outro quadro: viram uma faixa separada do conteúdo por um fio, sem fundo, raio nem sombra próprios. `variant` e `density` não pesam aqui.",
      },
    },
  },
};
