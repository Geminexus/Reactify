# TableFilters

Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel.

```tsx
import { TableFilters } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `fields` (obrigatória) | `readonly FilterFieldConfig<V>[]` | — | Os mesmos campos do `FormBuilder`; o `name` é a chave do filtro. |
| `values` | `Partial<V>` | — | Filtros aplicados (controlado, com `onChange`): cada chave preenchida vira uma pílula. Sem ele, os filtros ficam aqui dentro (`defaultValues`). |
| `defaultValues` | `Partial<V>` | — | Filtros iniciais sem controlar. Mudar depois de montar não tem efeito. |
| `showClearAll` | `boolean` | `true` | Mostra "Limpar filtros" ao lado das pílulas. A `DataTable` desliga quando o vazio por filtro já oferece o mesmo botão. |
| `variant` | `CardVariant` | — | Superfície do cartão próprio dos filtros (`outlined`, o padrão, `flat` ou `tonal`). Dentro de um `Card` não há cartão próprio: ignorada. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Espaçamento interno do cartão próprio; dentro de um `Card`, ignorado. Aceita valor por breakpoint, como o do `Card` (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `collapse` | `KitBreakpoint \| number \| "always" \| false` | — | Quando os campos vão para um painel (o botão "Filtros" abre um Dialog, bottom sheet no celular), pela largura do **contêiner** dos filtros (a área de dentro do cartão, não a tela): abaixo de um número de px (`480`, o padrão), abaixo de um breakpoint do kit (`"md"`: 48rem de contêiner), sempre (`"always"`) ou nunca (`false`). Os campos `inline` ficam na barra, à vista. Antes da primeira medida (servidor, primeira pintura), vale a grade. |
| `fieldColumns` (aceita breakpoint) | `Responsive<1 \| 2 \| 3 \| 4>` | `{ base: 1, sm: 2, md: 4 }` | Colunas da grade por largura do **contêiner** dos filtros, nos breakpoints do kit (sm 640px, md 768px, lg 1024px, xl 1280px). Padrão: `{ base: 1, sm: 2, md: 4 }` (uma coluna, duas a partir de 640px e quatro a partir de 768px de contêiner). Sempre da largura dos filtros, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o padrão em vigor pela largura dos filtros, com os degraus presos à tela (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante. |
| `slots` | `Slots<{ button: TableFiltersPanelVars; panel: TableFiltersPanelVars; }>` | — | Conteúdo do modo painel: `button` (o que vai dentro do botão "Filtros"; o kit mantém o botão e o `aria-haspopup`; o nome acessível vem do conteúdo do slot) e `panel` (o corpo do Dialog; `renderDefault` desenha os campos empilhados; o kit mantém o título e as ações). Os dois recebem `count`, os filtros do painel aplicados. |
| `slotProps` | `SlotProps<TableFiltersSlotProps>` | — | Props das subpeças do kit (`TableFiltersSlotProps`): `card` (o cartão próprio), `dialog` (o painel), `chip` (as pílulas) e `clearButton`. Somam às da peça e vencem os padrões. |
| `className` | `string` | — | Classes da raiz: o cartão, ou a faixa dentro de um `Card` (margem, largura). As props nativas (`ref`, `id`, `data-*`, eventos) também vão para ela. |
| `classNames` | `ClassNames<TableFiltersPart>` | — | Classes por parte (`tableFiltersParts`): `field` (a casa de cada campo na grade e na barra), `chips` (a lista das pílulas aplicadas), `chip` (cada pílula), `clear` (o botão "Limpar filtros") e, no modo painel, `toolbar` (a barra com os campos `inline` e o botão), `button` (o botão "Filtros"), `counter` (o contador no botão) e `panel` (os campos empilhados no Dialog). A parte que não aparece não recebe classe. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(values: Partial<V>) => void` | Recebe os filtros inteiros, sem as chaves vazias, a cada troca. |

### Slots

- `slots.button`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableFiltersPanelVars>`
- `slots.panel`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableFiltersPanelVars>`

### Partes

- `className`
  - `data-collapsed`: Os campos estão no painel (`collapse` em vigor): a barra mostra só os campos `inline` e o botão Filtros. Antes da medida e no servidor, vale a grade.
- `classNames.field`
- `classNames.chips`
- `classNames.chip`
- `classNames.clear`
- `classNames.toolbar`
- `classNames.button`
- `classNames.counter`
- `classNames.panel`

Tipos do kit citados: [CardVariant](https://geminexus.github.io/Reactify/api/tipos/CardVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FilterFieldConfig](https://geminexus.github.io/Reactify/api/tipos/FilterFieldConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TableFiltersPanelVars](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPanelVars.md), [TableFiltersPart](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPart.md), [TableFiltersSlotProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersSlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.field`: Casa de cada campo
- `classNames.chips`: Lista das pílulas aplicadas
- `classNames.chip`: Pílula de um filtro
- `classNames.clear`: Botão Limpar filtros
- `classNames.toolbar`: Barra do modo painel
- `classNames.button`: Botão Filtros
- `classNames.counter`: Contador no botão
- `classNames.panel`: Campos no painel

## Guia

### Props

#### Filtros do app

Com `values` e `onChange`, os filtros aplicados ficam no app, que filtra a lista (ou liga à URL). O `onChange` recebe os filtros inteiros, sem as chaves vazias. O texto aplica depois de uma pausa; cada pílula remove o seu filtro.

```tsx title="filtros-sobre-a-lista.tsx"
import { Chip, List, Stack, TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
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

function FiltersOverList() {
  const [filters, setFilters] = useState<Partial<DeliveryFilters>>({ status: "inTransit" });
  const query = (filters.q ?? "").toLowerCase();
  const visible = deliveries.filter(
    (delivery) =>
      (!query || `${delivery.code} ${delivery.recipient}`.toLowerCase().includes(query)) &&
      (!filters.status || delivery.status === filters.status) &&
      (!filters.carriers?.length || filters.carriers.includes(delivery.carrier)),
  );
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
          description: `${delivery.code} · ${delivery.district}`,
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
```

```ts title="entregas.ts"
export type DeliveryStatus = "inTransit" | "awaitingPickup" | "delivered" | "returned";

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
```

#### Painel no contêiner estreito

Abaixo de 480px de contêiner (`collapse`, medido na área dos filtros, não na tela), os campos vão para um painel: a barra fica com os campos `inline` e o botão Filtros, com o contador. No celular o painel é uma folha de baixo, e nada se aplica até Aplicar. Troque a largura do quadro. O `slotProps` ajusta as subpeças: `card`, `dialog` (o painel), `chip` (as pílulas) e `clearButton`.

```tsx title="painel.tsx"
import { Chip, List, Stack, TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
import { useState } from "react";

import { carriers, deliveries, statusLabels, type DeliveryStatus } from "./entregas";

interface DeliveryFilters {
  q?: string;
  status?: DeliveryStatus;
  carriers?: string[];
  district?: string;
}

const districts = [...new Set(deliveries.map((delivery) => delivery.district))].sort();

const fields: FilterFieldConfig<DeliveryFilters>[] = [
  // `inline`: fica à vista na barra, ao lado do botão Filtros.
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

const statusColors = {
  inTransit: "progress",
  awaitingPickup: "warning",
  delivered: "success",
  returned: "danger",
} as const;

function FiltersPanel() {
  const [filters, setFilters] = useState<Partial<DeliveryFilters>>({ status: "inTransit" });
  const query = (filters.q ?? "").toLowerCase();
  const visible = deliveries.filter(
    (delivery) =>
      (!query || `${delivery.code} ${delivery.recipient}`.toLowerCase().includes(query)) &&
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
          description: `${delivery.code} · ${delivery.district} · ${delivery.carrier}`,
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
```

```ts title="entregas.ts"
export type DeliveryStatus = "inTransit" | "awaitingPickup" | "delivered" | "returned";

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
```

#### Dentro de um cartão

Dentro de um `Card`, os filtros não abrem outro quadro: viram uma faixa com um fio embaixo. `fieldColumns` dá as colunas da grade pela largura dos filtros; o padrão tem uma, duas a partir de 640px e quatro a partir de 768px.

```tsx title="dentro-de-um-card.tsx"
import { Card, List, TableFilters, useFormat, type FilterFieldConfig } from "@geminexus/reactify";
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

function FiltersInsideCard() {
  const { formatNumber } = useFormat();
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const customer = String(filters.customer ?? "").toLowerCase();
  const visible = invoices.filter(
    (invoice) =>
      (!filters.status || invoice.status === filters.status) &&
      invoice.customer.toLowerCase().includes(customer),
  );
  return (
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
          description: `Fatura ${invoice.id}`,
          media: <ReceiptTextIcon aria-hidden />,
          details: <span className="tabular-nums">{formatNumber("currency", invoice.amount)}</span>,
        })}
      />
    </Card>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Percorre os campos, as pílulas e o Limpar filtros. |
| `Enter` `Espaço` | No fechar da pílula, remove o filtro; no botão Filtros, abre o painel. |
| `Esc` | Fecha o painel sem aplicar. |

- O botão Filtros diz no nome quantos filtros do painel estão aplicados.
- Cada pílula diz o filtro e o valor, e o fechar dela se chama Remover filtro, com o nome do filtro.

## Quando usar e quando não usar

Use acima de uma lista que se filtra por mais de um campo.

- Na **DataTable**, prefira `filterFields` e `search`: ela monta os filtros e filtra sozinha.
- Para uma busca única de texto, um campo de busca basta.

## Veja também

- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
- [List](https://geminexus.github.io/Reactify/componentes/list.md)
