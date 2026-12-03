import { useState, type ReactNode } from "react";

import { DataTable, type TableState } from "../components/data/data-table/data-table";
import type { ColumnConfig } from "../components/data/data-table/columns";
import { Metric } from "../components/data/metric/metric";
import { KitProvider } from "../lib/kit-provider";
import { defaultMessages, type KitMessages } from "../lib/messages";
import { enUSMessages } from "../lib/messages/en-US";
import preview from "../../../../apps/docs/.storybook/preview";

interface CustomerRow {
  id: string;
  name: string;
  since: string;
  spent: number;
}

// Meio-dia no horário local (sem `Z`): o dia mostrado é o mesmo em qualquer fuso.
const customers: CustomerRow[] = [
  { id: "c1", name: "Zé Moreira", since: "2026-03-09T12:00:00", spent: 1234.5 },
  { id: "c2", name: "Ágata Lins", since: "2025-11-20T12:00:00", spent: 80 },
  { id: "c3", name: "Bruno Tavares", since: "2026-01-02T12:00:00", spent: 48_210 },
];

// Os rótulos do exemplo são do app, não do kit: cada quadro traz os seus, no
// idioma dele.
interface ExampleCopy {
  customers: string;
  revenue: string;
  customer: string;
  since: string;
  total: string;
  empty: string;
}

const ptBRCopy: ExampleCopy = {
  customers: "Clientes",
  revenue: "Receita",
  customer: "Cliente",
  since: "Desde",
  total: "Total",
  empty: "Nenhum cliente ainda",
};

const enUSCopy: ExampleCopy = {
  customers: "Customers",
  revenue: "Revenue",
  customer: "Customer",
  since: "Since",
  total: "Total spent",
  empty: "No customers yet",
};

// `since` é só o dia: a coluna mostra a data sem hora.
function customerColumns(copy: ExampleCopy): ColumnConfig<CustomerRow>[] {
  return [
    { id: "name", header: copy.customer, type: "text", priority: 1, sortable: true },
    { id: "since", header: copy.since, type: "date", format: "date", priority: 2 },
    { id: "spent", header: copy.total, type: "number", format: "currency", priority: 2 },
  ];
}

// Um provider por quadro: o `KitProvider` aninhado herda o de fora e segue o
// tema da vitrine. Cada quadro passa as próprias mensagens, para o idioma da
// barra da vitrine não trocar os textos da comparação.
function LocaleFrame(props: {
  title: string;
  locale: string;
  currency: string;
  messages: KitMessages;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-4">
      <h3 className="text-title">{props.title}</h3>
      <KitProvider locale={props.locale} currency={props.currency} messages={props.messages}>
        {props.children}
      </KitProvider>
    </section>
  );
}

function CustomersExample({ copy }: { copy: ExampleCopy }) {
  const [state, setState] = useState<TableState>({
    page: 1,
    pageSize: 10,
    filters: {},
    sort: { id: "name", desc: false },
  });
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-6">
        <Metric label={copy.customers} value={1_482_310} format="compact" />
        <Metric label={copy.revenue} value={48_210.5} format="currency" delta={{ value: -1_250 }} />
      </div>
      <DataTable<CustomerRow>
        mode="client"
        rows={customers}
        columns={customerColumns(copy)}
        getRowId={(row) => row.id}
        query={{ status: "success", error: null, isFetching: false, refetch: () => {} }}
        empty={{ title: copy.empty }}
        state={state}
        onStateChange={setState}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Fundamentos/Locale",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `O \`locale\` e a \`currency\` do \`KitProvider\` mudam toda formatação do kit: números, moeda (com as casas da moeda), datas e a ordem de texto da \`DataTable\`. Os textos do kit vêm de \`messages\`: o kit traz \`enUSMessages\` (\`lib/messages/en-US\`) com todas as chaves.

\`\`\`tsx
<KitProvider locale="en-US" currency="USD" messages={enUSMessages}>
\`\`\`

Fora dos componentes, \`useFormat()\` entrega os mesmos formatadores ligados ao provider. Abaixo de 1024px os dois quadros ficam um sobre o outro.`,
      },
    },
  },
});

export const PtBrEnUs = meta.story({
  name: "pt-BR e en-US",
  render: () => (
    <div className="flex flex-col gap-10 lg:flex-row">
      <LocaleFrame title="pt-BR · BRL" locale="pt-BR" currency="BRL" messages={defaultMessages}>
        <CustomersExample copy={ptBRCopy} />
      </LocaleFrame>
      <LocaleFrame title="en-US · USD" locale="en-US" currency="USD" messages={enUSMessages}>
        <CustomersExample copy={enUSCopy} />
      </LocaleFrame>
    </div>
  ),
});
