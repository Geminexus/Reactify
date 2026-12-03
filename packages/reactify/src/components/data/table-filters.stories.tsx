import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { TableFilters, type TableFiltersProps } from "./table-filters";
import { Button } from "../actions/button/button";
import { Card } from "../content/card/card";
import type { FilterFieldConfig } from "./table-filters";
import preview from "../../../../../apps/docs/.storybook/preview";

interface DeliveryFilters {
  q?: string;
  status?: string;
  carriers?: string[];
  since?: Date;
}

const fields: FilterFieldConfig<DeliveryFilters>[] = [
  {
    type: "text",
    name: "q",
    label: "Buscar entrega",
    placeholder: "Código ou destinatário",
    inline: true,
  },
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
    collapse: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "xl", "always", false],
      description:
        "Abaixo deste corte de tela, os campos vão para o painel do botão “Filtros”; `always` sempre, `false` nunca.",
      table: { defaultValue: { summary: "md" } },
    },
    fieldColumns: {
      control: "object",
      description: "Colunas da grade por corte do contêiner (1 a 4).",
      table: { defaultValue: { summary: "{ base: 1, sm: 2, md: 4 }" } },
    },
    slots: {
      control: false,
      description:
        "`button` (o conteúdo do botão “Filtros”) e `panel` (o corpo do painel); recebem `count`.",
    },
    className: {
      control: false,
      description: "Classes da raiz: o cartão, ou a faixa dentro de um `Card`.",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte: `field`, `chips`, `chip`, `clear`, `toolbar`, `button`, `counter` e `panel` (`tableFiltersParts`).",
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
A grade dos campos segue a largura do contêiner (\`@container\`), não a da tela (\`fieldColumns\`): uma coluna, duas a partir de 640px e quatro a partir de 768px de contêiner. Abaixo de 768px de **tela** (\`collapse="md"\`, o padrão), os campos vão para um painel: a barra mostra os campos \`inline\` e o botão “Filtros” com o contador dos filtros do painel; o painel é um bottom sheet no celular e uma caixa centrada acima de 768px. Mexer no painel não aplica nada até “Aplicar”; fechar sem aplicar descarta. As pílulas quebram linha, e remover uma aplica na hora.`,
      },
    },
  },
});

export const Playground = meta.story();

export const SemFiltro = meta.story({ name: "Sem filtro", args: { values: {} } });

/** O `dialog` do painel, num portal fora do canvas, quando a animação de entrada assenta. */
async function openPanel(canvasElement: HTMLElement) {
  const body = within(canvasElement.ownerDocument.body);
  await userEvent.click(within(canvasElement).getByRole("button", { name: /^Filtros/ }));
  return body.findByRole("dialog", { name: "Filtros" });
}

/**
 * Fecha o painel por Esc e confere o botão com a contagem: o axe roda
 * depois do `play` e mede o botão "Filtros 2 ativos" (nome contém o visível).
 */
async function closePanel(canvasElement: HTMLElement) {
  const body = within(canvasElement.ownerDocument.body);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  await expect(
    within(canvasElement).getByRole("button", { name: "Filtros 2 ativos" }),
  ).toBeVisible();
}

export const NoCelular = meta.story({
  name: "No celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Abaixo de 768px de tela (`collapse="md"`), a busca (`inline`) fica na barra e os outros campos vão para o painel do botão “Filtros 2” (nome acessível “Filtros 2 ativos”), um bottom sheet. As pílulas seguem sob a barra.',
      },
    },
  },
  // Layout no navegador: o painel é um sheet, encostado na borda de baixo da tela.
  play: async ({ canvasElement }) => {
    const dialog = await openPanel(canvasElement);
    const view = canvasElement.ownerDocument.documentElement;
    await waitFor(() =>
      expect(
        Math.abs(dialog.getBoundingClientRect().bottom - view.clientHeight),
      ).toBeLessThanOrEqual(1),
    );
    await closePanel(canvasElement);
  },
});

export const PainelNoDesktop = meta.story({
  name: "Painel no desktop",
  args: { collapse: "always" },
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          '`collapse="always"` usa o painel em qualquer largura; acima de 768px de tela ele é a caixa centrada do `Dialog`.',
      },
    },
  },
  // Layout no navegador: a caixa fica no centro da tela.
  play: async ({ canvasElement }) => {
    const dialog = await openPanel(canvasElement);
    const view = canvasElement.ownerDocument.documentElement;
    await waitFor(() => {
      const box = dialog.getBoundingClientRect();
      expect(Math.abs(box.left + box.width / 2 - view.clientWidth / 2)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.top + box.height / 2 - view.clientHeight / 2)).toBeLessThanOrEqual(2);
    });
    await closePanel(canvasElement);
  },
});

export const GradeConfiguravel = meta.story({
  name: "Grade configurável",
  args: { collapse: false, fieldColumns: { base: 1, sm: 3 } },
  parameters: {
    docs: {
      description: {
        story:
          "`fieldColumns={{ base: 1, sm: 3 }}`: uma coluna abaixo de 640px de contêiner e três a partir de 640px (o quarto campo desce para a linha de baixo). Com `collapse={false}` a grade vale em qualquer tela.",
      },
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
    collapse: "always",
    className: "border-dashed",
    classNames: {
      field: "rounded-md bg-muted p-2",
      toolbar: "items-center",
      button: "rounded-full",
      chips: "border-t border-border pt-3",
      chip: "font-medium",
      clear: "underline",
    },
    slots: {
      button: ({ count }) => (
        <>
          Filtros{" "}
          {count > 0 && (
            <span className="inline-flex rounded-full bg-accent px-2 text-caption text-accent-foreground tabular-nums">
              {count}
            </span>
          )}
        </>
      ),
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Classes por parte com `classNames` (listadas em `tableFiltersParts`), somadas às do kit: a busca ganha uma placa, a barra centra o botão, o botão fica arredondado, a faixa das pílulas ganha um fio em cima, as pílulas vão ao peso 500 e o “Limpar filtros” fica sublinhado. O slot `button` troca o conteúdo do botão (sem o ícone, com o contador numa pílula larga); o nome acessível passa a vir desse conteúdo. A raiz segue no `className`. As mesmas chaves valem nos padrões (`KitProvider.defaults` e `KitDefaults`, chave `TableFilters`, que também alcança os filtros da `DataTable`); no conflito, vence a da instância. Aqui o painel vale em qualquer tela (`collapse="always"`).',
      },
    },
  },
});
