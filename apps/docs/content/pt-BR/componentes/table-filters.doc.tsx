import {
  TableFilters,
  tableFiltersParts,
  type FilterFieldConfig,
  type TableFiltersProps,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import dentroDeUmCard from "../../../examples/table-filters/dentro-de-um-card.example.tsx?raw";
import { carriers, statusLabels } from "../../../examples/table-filters/entregas";
import entregas from "../../../examples/table-filters/entregas.ts?raw";
import filtrosSobreALista from "../../../examples/table-filters/filtros-sobre-a-lista.example.tsx?raw";
import painel from "../../../examples/table-filters/painel.example.tsx?raw";

const deliveryFields: FilterFieldConfig[] = [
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
  { type: "date", name: "since", label: "Despachada desde" },
];

const applied = { status: "returned", carriers: ["Rápido Sul"] };

// O Uso desenha os filtros das entregas; o código mostra só as props dos controles.
function DeliveryFiltersOfUsage(
  props: Pick<TableFiltersProps<Record<string, unknown>>, "variant" | "collapse" | "showClearAll">,
) {
  return (
    <TableFilters {...props} className="w-full" fields={deliveryFields} defaultValues={applied} />
  );
}

export default defineComponentDoc({
  name: "TableFilters",
  slug: "table-filters",
  category: "dados",
  summary:
    "Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel.",
  thumbnail: (
    <div className="w-[30rem]">
      <TableFilters
        fields={deliveryFields.slice(1, 3)}
        fieldColumns={2}
        collapse={false}
        defaultValues={applied}
      />
    </div>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: DeliveryFiltersOfUsage,
    codeProps: { fields: "deliveryFields", defaultValues: "applied" },
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["outlined", "flat", "tonal"],
        initial: "outlined",
      },
      // Desligado, vale o padrão (painel abaixo de 480px de contêiner) e o código
      // não escreve a prop.
      { prop: "collapse", kind: "switch", label: 'collapse="always"', on: { value: "always" } },
      { prop: "showClearAll", kind: "switch", initial: true },
    ],
  },
  api: ["TableFilters"],
  anatomy: {
    // O TableFilters é `@container`: com largura fixa, o HTML pré-renderizado
    // já sai na largura certa (sem ela, a peça só ganha largura ao hidratar).
    width: 480,
    parts: tableFiltersParts,
    labels: {
      field: "Casa de cada campo",
      chips: "Lista das pílulas aplicadas",
      chip: "Pílula de um filtro",
      clear: "Botão Limpar filtros",
      toolbar: "Barra do modo painel",
      button: "Botão Filtros",
      counter: "Contador no botão",
      panel: "Campos no painel",
    },
    render: (classNames) => (
      <TableFilters
        fields={deliveryFields}
        defaultValues={applied}
        collapse="always"
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Filtros do app",
        text: "Com `values` e `onChange`, os filtros aplicados ficam no app, que filtra a lista (ou liga à URL). O `onChange` recebe os filtros inteiros, sem as chaves vazias. O texto aplica depois de uma pausa; cada pílula remove o seu filtro.",
        example: exampleRef(
          "table-filters-filtros-sobre-a-lista",
          { "filtros-sobre-a-lista.tsx": filtrosSobreALista, "entregas.ts": entregas },
          "wide",
        ),
      },
      {
        title: "Painel no contêiner estreito",
        text: "Abaixo de 480px de contêiner (`collapse`, medido na área dos filtros, não na tela), os campos vão para um painel: a barra fica com os campos `inline` e o botão Filtros, com o contador. No celular o painel é uma folha de baixo, e nada se aplica até Aplicar. Troque a largura do quadro. O `slotProps` ajusta as subpeças: `card`, `dialog` (o painel), `chip` (as pílulas) e `clearButton`.",
        example: exampleRef(
          "table-filters-painel",
          { "painel.tsx": painel, "entregas.ts": entregas },
          { layout: "wide", width: "mobile" },
        ),
      },
      {
        title: "Dentro de um cartão",
        text: "Dentro de um `Card`, os filtros não abrem outro quadro: viram uma faixa com um fio embaixo. `fieldColumns` dá as colunas da grade pela largura dos filtros; o padrão tem uma, duas a partir de 640px e quatro a partir de 768px.",
        example: exampleRef(
          "table-filters-dentro-de-um-card",
          { "dentro-de-um-card.tsx": dentroDeUmCard },
          "wide",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Percorre os campos, as pílulas e o Limpar filtros." },
      {
        keys: ["Enter", "Espaço"],
        action: "No fechar da pílula, remove o filtro; no botão Filtros, abre o painel.",
      },
      { keys: ["Esc"], action: "Fecha o painel sem aplicar." },
    ],
    notes: [
      "O botão Filtros diz no nome quantos filtros do painel estão aplicados.",
      "Cada pílula diz o filtro e o valor, e o fechar dela se chama Remover filtro, com o nome do filtro.",
    ],
  },
  related: ["DataTable", "List"],
  whenToUse:
    "Use acima de uma lista que se filtra por mais de um campo.\n\n- Na **DataTable**, prefira `filterFields` e `search`: ela monta os filtros e filtra sozinha.\n- Para uma busca única de texto, um campo de busca basta.",
});
