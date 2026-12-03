import { useState } from "react";
import { fn } from "storybook/test";

import { TableFilters, type TableFiltersProps } from "./table-filters";
import { Button } from "../actions/button/button";
import { Card } from "../content/card/card";
import type { FilterFieldConfig } from "./table-filters";
import preview from "../../../.storybook/preview";

interface DeliveryFilters {
  q?: string;
  status?: string;
  carriers?: string[];
  since?: Date;
}

const fields: FilterFieldConfig<DeliveryFilters>[] = [
  { type: "text", name: "q", label: "Buscar entrega", placeholder: "Código ou destinatário" },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: [
      { value: "in-transit", label: "Em rota" },
      { value: "awaiting-pickup", label: "Aguardando coleta" },
      { value: "delivered", label: "Entregue" },
      { value: "returned", label: "Devolvida" },
    ],
  },
  {
    type: "autocomplete",
    name: "carriers",
    label: "Transportadoras",
    multiple: true,
    options: [
      { value: "rapido-sul", label: "Rápido Sul" },
      { value: "via-norte", label: "Via Norte" },
      { value: "expresso-centro", label: "Expresso Centro" },
    ],
  },
  { type: "date", name: "since", label: "Desde" },
];

/** Dono dos valores na story; na tela, é o `state.filters` da tabela. */
function ControlledFilters(props: TableFiltersProps<DeliveryFilters>) {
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

const meta = preview.meta({
  title: "Dados/TableFilters",
  component: TableFilters<DeliveryFilters>,
  render: (args) => <ControlledFilters {...args} />,
  args: {
    fields,
    values: { status: "returned", carriers: ["rapido-sul", "expresso-centro"] },
    onChange: fn(),
  },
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
    showClearAll: {
      control: "boolean",
      description: "Mostra “Limpar filtros” ao lado das pílulas.",
      table: { defaultValue: { summary: "true" } },
    },
    className: {
      control: false,
      description: "Classes da raiz: o cartão, ou a faixa dentro de um `Card`.",
    },
    classNames: {
      control: false,
      description: "Classes por parte: `field`, `chips`, `chip` e `clear` (`tableFiltersParts`).",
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
- Para editar dados: use o \`FormBuilder\`.

**Responsividade**
A grade dos campos segue a largura do contêiner (\`@container\`), não a da tela: uma coluna, duas a partir de 448px (\`@md\`) e quatro a partir de 768px (\`@3xl\`). As pílulas quebram linha.`,
      },
    },
  },
});

export const Playground = meta.story();

export const SemFiltro = meta.story({ name: "Sem filtro", args: { values: {} } });

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: { story: "Abaixo de 448px de contêiner, os campos ficam em uma coluna." },
    },
  },
});

// Filtros que o botão "Adicionar" aplica, um por vez, na ordem.
const presenceSteps: Partial<DeliveryFilters>[] = [
  { status: "returned" },
  { carriers: ["via-norte"] },
  { since: new Date(2026, 10, 1) },
  { q: "Campinas" },
];

/** Aplica e tira filtros por botão, para ver a pílula entrar e sair. */
function FiltersWithPresence(props: TableFiltersProps<DeliveryFilters>) {
  const [values, setValues] = useState<Partial<DeliveryFilters>>({});
  const next = presenceSteps.find((step) => {
    const [key] = Object.keys(step) as (keyof DeliveryFilters)[];
    return values[key] === undefined;
  });
  const appliedKeys = Object.keys(values) as (keyof DeliveryFilters)[];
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

export const PilulasQueEntramESaem = meta.story({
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
});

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

export const Superficies = meta.story({
  name: "Superfícies",
  render: () => (
    <div className="@container flex w-full flex-col gap-4">
      <InvoiceFiltersDemo />
      <InvoiceFiltersDemo variant="tonal" />
      <InvoiceFiltersDemo variant="flat" />
    </div>
  ),
  parameters: {
    // Três filtros iguais lado a lado para comparar as superfícies, cada um
    // com a sua busca "Filtros": a repetição é da comparação, não da peça.
    a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } },
    docs: {
      description: {
        story:
          "`variant` escolhe a superfície do cartão próprio dos filtros: `outlined` (padrão, folha com fio), `tonal` (papel batido, sem fio; as pílulas aplicadas viram folha com fio, para não sumir no fundo) e `flat` (folha sem fio, sobre fundo que já a destaca). `density` muda o espaçamento interno.",
      },
    },
  },
});

export const DentroDeUmCartao = meta.story({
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
});

export const Customizado = meta.story({
  args: {
    className: "border-dashed",
    classNames: {
      field: "rounded-md bg-muted p-2",
      chips: "border-t border-border pt-3",
      chip: "font-medium",
      clear: "underline",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Classes por parte com `classNames` (`field`, `chips`, `chip` e `clear`, listadas em `tableFiltersParts`), somadas às do kit: aqui cada campo ganha uma placa, a faixa das pílulas ganha um fio em cima, as pílulas vão ao peso 500 e o “Limpar filtros” fica sublinhado. A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `TableFilters`, que também alcança os filtros da `DataTable`); no conflito, vence a da instância. A grade dos campos muda em `@md` (448px) e `@3xl` (768px) de contêiner.",
      },
    },
  },
});
