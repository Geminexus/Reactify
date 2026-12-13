import{n as e,t}from"./table-filters-GstItDyl.js";import{r as n,t as r}from"./define-D4OSswxm.js";import{r as i,t as a}from"./entregas-BN96ifkQ.js";import{On as o}from"./base-ui-BfAuwm1M.js";var s=`import { Card, List, TableFilters, useFormat, type FilterFieldConfig } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";

const invoices = [
  { id: "2026-0410", customer: "Mercado Bom Preço", amount: 1284.9, status: "late" },
  { id: "2026-0413", customer: "Café Serra Azul", amount: 486.5, status: "open" },
  { id: "2026-0414", customer: "Empório Vila Rica", amount: 1920, status: "open" },
  { id: "2026-0415", customer: "Papelaria Ponto Final", amount: 158.75, status: "paid" },
];

const fields: FilterFieldConfig[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: [
      { value: "open", label: "Em aberto" },
      { value: "late", label: "Vencida" },
      { value: "paid", label: "Paga" },
    ],
  },
  { type: "text", name: "customer", label: "Cliente", placeholder: "Nome do cliente" },
];

export default function FiltersInsideCard() {
  const { formatNumber } = useFormat();
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const customer = String(filters.customer ?? "").toLowerCase();
  const visible = invoices.filter(
    (invoice) =>
      (!filters.status || invoice.status === filters.status) &&
      invoice.customer.toLowerCase().includes(customer),
  );
  return (
    // #region card
    <Card className="w-full" title="Faturas de dezembro" subtitle="Filtros e lista no mesmo quadro">
      <TableFilters fields={fields} fieldColumns={2} onChange={setFilters} />
      <List
        label="Faturas de dezembro"
        layout="media"
        divider="line"
        items={visible}
        empty={{ title: "Nenhuma fatura com esses filtros" }}
        render={(invoice) => ({
          id: invoice.id,
          title: invoice.customer,
          description: \`Fatura \${invoice.id}\`,
          media: <ReceiptTextIcon aria-hidden />,
          details: <span className="tabular-nums">{formatNumber("currency", invoice.amount)}</span>,
        })}
      />
    </Card>
    // #endregion
  );
}
`,c=`export type DeliveryStatus = "inTransit" | "awaitingPickup" | "delivered" | "returned";

export interface Delivery {
  code: string;
  recipient: string;
  district: string;
  carrier: string;
  status: DeliveryStatus;
}

export const statusLabels: Record<DeliveryStatus, string> = {
  inTransit: "Em rota",
  awaitingPickup: "Aguardando coleta",
  delivered: "Entregue",
  returned: "Devolvida",
};

export const carriers = ["Rápido Sul", "Via Norte", "Expresso Centro"];

export const deliveries: Delivery[] = [
  ["BR4821", "Mercado Bom Preço", "Savassi", "Rápido Sul", "inTransit"],
  ["BR4822", "Padaria Trigo Fino", "Batel", "Via Norte", "delivered"],
  ["BR4823", "Café Serra Azul", "Boa Viagem", "Expresso Centro", "awaitingPickup"],
  ["BR4824", "Empório Vila Rica", "Centro", "Rápido Sul", "returned"],
  ["BR4825", "Hortifruti Boa Safra", "Cambuí", "Via Norte", "inTransit"],
  ["BR4826", "Papelaria Ponto Final", "Barra", "Expresso Centro", "delivered"],
  ["BR4827", "Restaurante Maré Alta", "Lagoa", "Rápido Sul", "inTransit"],
  ["BR4828", "Ana Souza", "Moinhos de Vento", "Via Norte", "awaitingPickup"],
].map(([code, recipient, district, carrier, status]) => ({
  code,
  recipient,
  district,
  carrier,
  status: status as DeliveryStatus,
}));
`,l=`import { Chip, List, Stack, TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

import { carriers, deliveries, statusLabels, type DeliveryStatus } from "./entregas";

interface DeliveryFilters {
  q?: string;
  status?: DeliveryStatus;
  carriers?: string[];
}

const fields: FilterFieldConfig<DeliveryFilters>[] = [
  { type: "text", name: "q", label: "Buscar entrega", placeholder: "Código ou cliente" },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "autocomplete",
    name: "carriers",
    label: "Transportadoras",
    multiple: true,
    options: carriers.map((carrier) => ({ value: carrier, label: carrier })),
  },
];

const statusColors = {
  inTransit: "progress",
  awaitingPickup: "warning",
  delivered: "success",
  returned: "danger",
} as const;

export default function FiltersOverList() {
  // #region controlado
  const [filters, setFilters] = useState<Partial<DeliveryFilters>>({ status: "inTransit" });
  const query = (filters.q ?? "").toLowerCase();
  const visible = deliveries.filter(
    (delivery) =>
      (!query || \`\${delivery.code} \${delivery.recipient}\`.toLowerCase().includes(query)) &&
      (!filters.status || delivery.status === filters.status) &&
      (!filters.carriers?.length || filters.carriers.includes(delivery.carrier)),
  );
  // #endregion
  return (
    <Stack gap="md" className="w-full">
      <TableFilters fields={fields} values={filters} onChange={setFilters} />
      <List
        label="Entregas"
        layout="media"
        divider="line"
        items={visible}
        empty={{ title: "Nenhuma entrega com esses filtros" }}
        render={(delivery) => ({
          id: delivery.code,
          title: delivery.recipient,
          description: \`\${delivery.code} · \${delivery.district}\`,
          media: <TruckIcon aria-hidden />,
          details: delivery.carrier,
          status: (
            <Chip variant="stamp" density="compact" color={statusColors[delivery.status]}>
              {statusLabels[delivery.status]}
            </Chip>
          ),
        })}
      />
    </Stack>
  );
}
`,u=`import { Chip, List, Stack, TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
import { useState } from "react";

import { carriers, deliveries, statusLabels, type DeliveryStatus } from "./entregas";

interface DeliveryFilters {
  q?: string;
  status?: DeliveryStatus;
  carriers?: string[];
  district?: string;
}

const districts = [...new Set(deliveries.map((delivery) => delivery.district))].sort();

// #region campos
const fields: FilterFieldConfig<DeliveryFilters>[] = [
  // \`inline\`: fica à vista na barra, ao lado do botão Filtros.
  {
    type: "text",
    name: "q",
    label: "Buscar entrega",
    placeholder: "Código ou cliente",
    inline: true,
  },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "autocomplete",
    name: "carriers",
    label: "Transportadoras",
    multiple: true,
    options: carriers.map((carrier) => ({ value: carrier, label: carrier })),
  },
  {
    type: "select",
    name: "district",
    label: "Bairro",
    options: districts.map((district) => ({ value: district, label: district })),
  },
];
// #endregion

const statusColors = {
  inTransit: "progress",
  awaitingPickup: "warning",
  delivered: "success",
  returned: "danger",
} as const;

export default function FiltersPanel() {
  const [filters, setFilters] = useState<Partial<DeliveryFilters>>({ status: "inTransit" });
  const query = (filters.q ?? "").toLowerCase();
  const visible = deliveries.filter(
    (delivery) =>
      (!query || \`\${delivery.code} \${delivery.recipient}\`.toLowerCase().includes(query)) &&
      (!filters.status || delivery.status === filters.status) &&
      (!filters.carriers?.length || filters.carriers.includes(delivery.carrier)) &&
      (!filters.district || delivery.district === filters.district),
  );
  return (
    <Stack gap="md" className="w-full">
      <TableFilters fields={fields} values={filters} onChange={setFilters} />
      <List
        label="Entregas"
        layout="simple"
        divider="line"
        items={visible}
        empty={{ title: "Nenhuma entrega com esses filtros" }}
        render={(delivery) => ({
          id: delivery.code,
          title: delivery.recipient,
          description: \`\${delivery.code} · \${delivery.district} · \${delivery.carrier}\`,
          status: (
            <Chip variant="stamp" density="compact" color={statusColors[delivery.status]}>
              {statusLabels[delivery.status]}
            </Chip>
          ),
        })}
      />
    </Stack>
  );
}
`,d=o(),f=[{type:`text`,name:`q`,label:`Buscar entrega`,placeholder:`Código ou cliente`,inline:!0},{type:`select`,name:`status`,label:`Situação`,options:Object.entries(i).map(([e,t])=>({value:e,label:t}))},{type:`autocomplete`,name:`carriers`,label:`Transportadoras`,multiple:!0,options:a.map(e=>({value:e,label:e}))},{type:`date`,name:`since`,label:`Despachada desde`}],p={status:`returned`,carriers:[`Rápido Sul`]};function m(e){return(0,d.jsx)(t,{...e,className:`w-full`,fields:f,defaultValues:p})}var h=r({name:`TableFilters`,slug:`table-filters`,category:`dados`,summary:`Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel.`,thumbnail:(0,d.jsx)(`div`,{className:`w-[30rem]`,children:(0,d.jsx)(t,{fields:f.slice(1,3),fieldColumns:2,collapse:!1,defaultValues:p})}),thumbnailScale:.5,usage:{component:m,codeProps:{fields:`deliveryFields`,defaultValues:`applied`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`flat`,`tonal`],initial:`outlined`},{prop:`collapse`,kind:`switch`,label:`collapse="always"`,on:{value:`always`}},{prop:`showClearAll`,kind:`switch`,initial:!0}]},api:[`TableFilters`],anatomy:{width:480,parts:e,labels:{field:`Casa de cada campo`,chips:`Lista das pílulas aplicadas`,chip:`Pílula de um filtro`,clear:`Botão Limpar filtros`,toolbar:`Barra do modo painel`,button:`Botão Filtros`,counter:`Contador no botão`,panel:`Campos no painel`},render:e=>(0,d.jsx)(t,{fields:f,defaultValues:p,collapse:`always`,classNames:e})},guide:{props:[{title:`Filtros do app`,text:"Com `values` e `onChange`, os filtros aplicados ficam no app, que filtra a lista (ou liga à URL). O `onChange` recebe os filtros inteiros, sem as chaves vazias. O texto aplica depois de uma pausa; cada pílula remove o seu filtro.",example:n(`table-filters-filtros-sobre-a-lista`,{"filtros-sobre-a-lista.tsx":l,"entregas.ts":c},`wide`)},{title:`Painel no contêiner estreito`,text:"Abaixo de 480px de contêiner (`collapse`, medido na área dos filtros, não na tela), os campos vão para um painel: a barra fica com os campos `inline` e o botão Filtros, com o contador. No celular o painel é uma folha de baixo, e nada se aplica até Aplicar. Troque a largura do quadro. O `slotProps` ajusta as subpeças: `card`, `dialog` (o painel), `chip` (as pílulas) e `clearButton`.",example:n(`table-filters-painel`,{"painel.tsx":u,"entregas.ts":c},{layout:`wide`,width:`mobile`})},{title:`Dentro de um cartão`,text:"Dentro de um `Card`, os filtros não abrem outro quadro: viram uma faixa com um fio embaixo. `fieldColumns` dá as colunas da grade pela largura dos filtros; o padrão tem uma, duas a partir de 640px e quatro a partir de 768px.",example:n(`table-filters-dentro-de-um-card`,{"dentro-de-um-card.tsx":s},`wide`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Percorre os campos, as pílulas e o Limpar filtros.`},{keys:[`Enter`,`Espaço`],action:`No fechar da pílula, remove o filtro; no botão Filtros, abre o painel.`},{keys:[`Esc`],action:`Fecha o painel sem aplicar.`}],notes:[`O botão Filtros diz no nome quantos filtros do painel estão aplicados.`,`Cada pílula diz o filtro e o valor, e o fechar dela se chama Remover filtro, com o nome do filtro.`]},related:[`DataTable`,`List`],whenToUse:"Use acima de uma lista que se filtra por mais de um campo.\n\n- Na **DataTable**, prefira `filterFields` e `search`: ela monta os filtros e filtra sozinha.\n- Para uma busca única de texto, um campo de busca basta."});export{h as default};