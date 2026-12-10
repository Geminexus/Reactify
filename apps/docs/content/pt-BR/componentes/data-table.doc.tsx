import { DataTable, dataTableParts, type DataTableProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { orderColumns } from "../../../examples/data-table/colunas";
import cabecalhoECelulas from "../../../examples/data-table/cabecalho-e-celulas.example.tsx?raw";
import colunas from "../../../examples/data-table/colunas.tsx?raw";
import estoqueDados from "../../../examples/data-table/estoque.ts?raw";
import estoque from "../../../examples/data-table/estoque.example.tsx?raw";
import faturasDados from "../../../examples/data-table/faturas.ts?raw";
import faturasNoCelular from "../../../examples/data-table/faturas-no-celular.example.tsx?raw";
import linkDoItem from "../../../examples/data-table/link-do-item.example.tsx?raw";
import paginacaoNoServidor from "../../../examples/data-table/paginacao-no-servidor.example.tsx?raw";
import { orders, type Order } from "../../../examples/data-table/pedidos";
import pedidosDados from "../../../examples/data-table/pedidos.ts?raw";
import pedidosComLote from "../../../examples/data-table/pedidos-com-lote.example.tsx?raw";
import servidor from "../../../examples/data-table/servidor.ts?raw";
import vazioEErro from "../../../examples/data-table/vazio-e-erro.example.tsx?raw";

// Na miniatura, só cliente, situação e valor, na largura da tabela (a partir
// de 768px, o `cardBelow` padrão; abaixo, cada linha vira cartão): legível no cartão do catálogo.
const thumbnailColumns = orderColumns.filter((column) =>
  ["customer", "status", "total"].includes(column.id),
);

// O Uso desenha os pedidos; o código mostra só as props dos controles.
function OrdersOfUsage(
  props: Pick<DataTableProps<Order>, "density" | "stickyHeader" | "columnVisibility" | "loading">,
) {
  return (
    <DataTable
      {...props}
      className="w-full p-4"
      items={orders.slice(0, 6)}
      columns={orderColumns}
    />
  );
}

export default defineComponentDoc({
  name: "DataTable",
  slug: "data-table",
  category: "dados",
  summary:
    "Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular.",
  thumbnail: (
    <DataTable
      className="w-[43rem]"
      items={orders.slice(0, 3)}
      columns={thumbnailColumns}
      classNames={{ bottom: "static" }}
      defaultState={{ pageSize: 10 }}
    />
  ),
  thumbnailScale: 0.34,
  usage: {
    component: OrdersOfUsage,
    layout: "app",
    codeProps: { items: "orders", columns: "orderColumns" },
    controls: [
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      { prop: "stickyHeader", kind: "switch" },
      { prop: "columnVisibility", kind: "switch", initial: true },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["DataTable"],
  anatomy: {
    parts: dataTableParts,
    labels: {
      summary: "Faixa do resumo e do menu Colunas",
      bulkBar: "Faixa das ações em lote",
      table: "A tabela",
      headerCell: "Célula do cabeçalho",
      row: "Linha de dados",
      cell: "Célula",
      card: "Linha no modo cartão",
      expanded: "Painel da linha expandida",
      totals: "Linha de total",
      bottom: "Grupo preso à base (lote e rodapé)",
      footer: "Rodapé com a paginação",
      bulkCount: "Contagem dos marcados",
      hint: "Ajuda da coluna (?)",
      cardSort: "Cabeçalho, que no cartão vira a barra de ordem",
      cardSelectAll: "Rótulo do marcar a página",
    },
    // 52rem: a largura em que a DataTable desenha a tabela, não o cartão.
    width: 832,
    render: (classNames) => (
      <DataTable
        items={orders.slice(0, 2)}
        columns={orderColumns}
        columnVisibility
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Colunas e cartão no celular",
        text: "Cada coluna tem um `type` (`text`, `status`, `date`, `number`, `actions` ou `custom`), que dá o desenho e a regra de ordem e filtro. Abaixo do `cardBelow` (padrão `md`, 768px medidos na própria tabela; `false` nunca), cada linha vira cartão, e a classe só do cartão leva o prefixo `table-card:`: a coluna de `priority` 1 é o título, as de 2 aparecem com rótulo e as de 3 (o padrão) somem. O `footer` da coluna vira a linha de total, e no cartão, o cartão Totais.",
        example: exampleRef(
          "data-table-faturas-no-celular",
          { "faturas-no-celular.tsx": faturasNoCelular, "faturas.ts": faturasDados },
          { layout: "wide", width: "mobile" },
        ),
      },
      {
        title: "Cabeçalho, células e linhas",
        text: "O `header` aceita nó (ícone, selo) com `textValue`, que dá o nome acessível. `hint` põe um ? com a explicação num tooltip; `headerClassName` e `cellClassName` (função da linha) estilizam uma coluna. Para todas, `classNames.headerCell` e `classNames.cell`; para trocar o desenho de todo cabeçalho, `slots.headerCell`. `rowProps` leva eventos e atributos a cada linha, e `slotProps` alcança as subpeças (`pagination`, `statusChip`, `actionMenu`, `bulkBar`…).",
        example: exampleRef(
          "data-table-cabecalho-e-celulas",
          { "cabecalho-e-celulas.tsx": cabecalhoECelulas, "faturas.ts": faturasDados },
          "wide",
        ),
      },
      {
        title: "Linha expandida",
        text: "`renderExpanded` liga o botão de expandir em cada linha e abre o conteúdo logo abaixo dela, na largura da tabela (no cartão, no pé). Aqui, o saldo de cada produto por depósito, em densidade `compact`.",
        example: exampleRef(
          "data-table-estoque",
          { "estoque.tsx": estoque, "estoque.ts": estoqueDados },
          "wide",
        ),
      },
      {
        title: "Link do item",
        text: "`itemHref` faz do nome da linha um link pelo `linkRenderer` do `KitProvider`; o clique fora de controle e o Enter na linha seguem o mesmo destino, e Ctrl ou ⌘ abre em nova aba.",
        example: exampleRef(
          "data-table-link-do-item",
          {
            "link-do-item.tsx": linkDoItem,
            "colunas.tsx": colunas,
            "pedidos.ts": pedidosDados,
          },
          "wide",
        ),
      },
      {
        title: "Vazio, erro e carregando",
        text: '`empty` diz o que falta e a ação que resolve; `query` com `status: "error"` mostra o erro com Tentar de novo (pelo `refetch`); `loading` sem itens desenha o esqueleto com o cabeçalho real.',
        example: exampleRef(
          "data-table-vazio-e-erro",
          {
            "vazio-e-erro.tsx": vazioEErro,
            "colunas.tsx": colunas,
            "pedidos.ts": pedidosDados,
          },
          "wide",
        ),
      },
    ],
    events: [
      {
        title: "onStateChange no servidor",
        text: 'Com `mode="server"`, `items` é só a página e `total` dá o número de páginas. A tabela chama `onStateChange` com a página, o tamanho, a ordem e a busca novos, e o app pede ao backend. Só ordena a coluna com `sortable: true`.',
        example: exampleRef(
          "data-table-paginacao-no-servidor",
          {
            "paginacao-no-servidor.tsx": paginacaoNoServidor,
            "servidor.ts": servidor,
            "colunas.tsx": colunas,
            "pedidos.ts": pedidosDados,
          },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Pedidos com filtros e ações em lote",
        text: "Busca, filtros e seleção juntos. Marque pedidos: a faixa de lote aparece presa embaixo, com as ações para os marcados que passam nos filtros, de todas as páginas. A ação sem pedido que sirva diz o motivo, e o cancelamento confirma antes.",
        example: exampleRef(
          "data-table-pedidos-com-lote",
          {
            "pedidos-com-lote.tsx": pedidosComLote,
            "colunas.tsx": colunas,
            "pedidos.ts": pedidosDados,
          },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action:
          "Leva às linhas da página: elas são uma parada só. Com linhas expansíveis, o botão de expandir de cada linha também é uma parada.",
      },
      { keys: ["↑", "↓", "Home", "End"], action: "Andam entre as linhas." },
      { keys: ["Espaço"], action: "Marca ou desmarca a linha focada, com seleção." },
      { keys: ["Enter"], action: "Abre a linha focada (`itemHref` ou `onItemClick`)." },
      { keys: ["→"], action: "Leva ao menu de ações da linha, que fica fora do Tab." },
      {
        keys: ["←", "Esc"],
        action: "Volta do menu de ações à linha (o Esc com o menu aberto só o fecha).",
      },
    ],
    notes: [
      "Cada linha tem `aria-selected`; a caixa e o radio da seleção ficam fora do Tab, e a linha é a parada.",
      "O botão de expandir marca `aria-expanded`.",
      "O texto cortado numa célula abre inteiro num tooltip, no mouse e no foco.",
      "A faixa de lote é a região Ações em lote, com a contagem dos marcados.",
    ],
  },
  related: ["TableFilters", "List", "Metric"],
  whenToUse:
    "Use para registros que se comparam por coluna: pedidos, faturas, estoque.\n\n- Para poucos itens com mídia e texto, sem colunas, use a **List**.\n- Para um número só, de resumo, use a **Metric**.\n- Para os filtros de outra lista, sem a tabela, use o **TableFilters**.",
});
