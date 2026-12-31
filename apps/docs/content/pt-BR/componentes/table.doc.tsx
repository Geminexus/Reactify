import { Table, tableParts, type TableProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cabecalhoPreso from "../../../examples/table/cabecalho-preso.example.tsx?raw";
import estilo from "../../../examples/table/estilo.example.tsx?raw";
import itensDoPedido from "../../../examples/table/itens-do-pedido.example.tsx?raw";
import larga from "../../../examples/table/larga.example.tsx?raw";
import linhaQueAbre from "../../../examples/table/linha-que-abre.example.tsx?raw";
import pedido from "../../../examples/table/pedido.ts?raw";
import vazio from "../../../examples/table/vazio.example.tsx?raw";

const itens = [
  { id: "1", produto: "Café torrado 500 g", quantidade: 12, total: 478.8 },
  { id: "2", produto: "Leite integral 1 l", quantidade: 48, total: 287.52 },
  { id: "3", produto: "Arroz tipo 1, 5 kg", quantidade: 20, total: 538 },
];

const colunas = [
  { id: "produto", header: "Produto", footer: "Total" },
  { id: "quantidade", header: "Qtd", format: "integer" as const },
  { id: "total", header: "Total", format: "currency" as const, footer: "R$ 1.304,32" },
];

type UsageProps = Pick<TableProps<unknown>, "striped" | "dividers" | "density">;

// O Uso desenha os itens de um pedido numa largura de leitura.
function ItensDoPedido(props: UsageProps) {
  return (
    <div className="w-full max-w-lg">
      <Table {...props} label="Itens do pedido" items={itens} columns={colunas} />
    </div>
  );
}

export default defineComponentDoc({
  name: "Table",
  slug: "table",
  category: "dados",
  summary:
    "A tabela comum, por dados: colunas, número formatado e alinhado, linha de totais, cabeçalho que prende e rolagem de lado com sinal.",
  thumbnail: (
    <div className="w-80 rounded-lg border border-border bg-card p-2">
      <Table label="Itens do pedido" items={itens} columns={colunas} density="compact" />
    </div>
  ),
  thumbnailScale: 0.75,
  usage: {
    component: ItensDoPedido,
    codeProps: { label: '"Itens do pedido"', items: "itens", columns: "colunas" },
    controls: [
      { prop: "striped", kind: "switch" },
      { prop: "dividers", kind: "switch", initial: true },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
    ],
  },
  api: ["Table"],
  anatomy: {
    parts: tableParts,
    labels: {
      root: "Raiz (a caixa que rola de lado)",
      table: "Tabela",
      headerCell: "Célula do cabeçalho",
      row: "Linha",
      cell: "Célula",
      footer: "Linha de totais",
      caption: "Legenda",
      empty: "Vazio",
    },
    render: (classNames) => (
      <Table
        caption="Itens do pedido 1042"
        items={itens.slice(0, 2)}
        columns={colunas}
        classNames={classNames}
        className="w-96 max-w-full"
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Colunas e totais",
        text: "Cada coluna tem `id` e `header`; sem `accessor`, a célula lê o campo `id` do item. `format` escreve o número pelo `locale` e pela `currency` do `KitProvider`, alinha ao fim e usa algarismos de mesma largura. A linha de totais aparece quando alguma coluna tem `footer`. A `caption` é a legenda visível e dá o nome à tabela; sem ela, passe `label`.",
        example: exampleRef("table-itens-do-pedido", {
          "itens-do-pedido.tsx": itensDoPedido,
          "pedido.ts": pedido,
        }),
      },
      {
        title: "Fios, listras e densidade",
        text: '`dividers` (padrão <ApiDefault of="Table.dividers" />) põe o fio entre as linhas e `striped` alterna o fundo: use um ou outro. `density` muda o respiro das linhas, também por breakpoint. Na coluna, `width` fixa a largura e `nowrap` impede a quebra.',
        example: exampleRef("table-estilo", { "estilo.tsx": estilo, "pedido.ts": pedido }),
      },
      {
        title: "Linha que abre",
        text: "Com `onItemClick`, a linha vira parada de Tab e abre no clique, no Enter e no espaço; um botão ou um link dentro da célula continua sendo dele. Com `itemHref`, a célula que nomeia a linha vira o link do item, pelo `linkRenderer`, e o clique no resto da linha o segue.",
        example: exampleRef("table-linha-que-abre", { "linha-que-abre.tsx": linhaQueAbre }),
      },
      {
        title: "Cabeçalho preso",
        text: "`stickyHeader` faz a tabela rolar por dentro até `maxHeight` (padrão: 70% da área visível), com o cabeçalho no topo e os totais no fim da rolagem.",
        example: exampleRef("table-cabecalho-preso", { "cabecalho-preso.tsx": cabecalhoPreso }),
      },
      {
        title: "Mais colunas que largura",
        text: "A tabela não troca de forma no celular: quando as colunas não cabem, a caixa rola de lado, esmaece a ponta que esconde colunas e vira uma região com nome e parada de Tab. Abra o quadro no Celular. Se no celular cada linha deve virar um cartão, é a `DataTable`.",
        example: exampleRef("table-larga", { "larga.tsx": larga }, "wide"),
      },
      {
        title: "Sem linhas",
        text: "Sem itens, uma célula ocupa todas as colunas com o `empty` (padrão: o texto do idioma); `empty={null}` não desenha nada. Para carregando e erro, embrulhe a tabela no `QueryState`, com o `Skeleton` de tabela.",
        example: exampleRef("table-vazio", { "vazio.tsx": vazio }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "Leva à linha que abre (`onItemClick`), ao link do item e à caixa que rola.",
      },
      { keys: ["Enter", "Espaço"], action: "Abre a linha em foco." },
      { keys: ["←", "→"], action: "Rolam a tabela de lado, com o foco na caixa." },
    ],
    notes: [
      'É uma `<table>` de verdade: cabeçalhos com `scope="col"` e a coluna que nomeia a linha em `<th scope="row">` (a primeira, ou a do `rowHeader`; `rowHeader={false}` tira).',
      "O nome vem da `caption` ou do `label`; sem nenhum dos dois, a peça avisa em dev.",
      "O alinhamento ao fim e a largura igual dos algarismos deixam as casas dos números uma embaixo da outra.",
      "Quando rola de lado, a caixa é uma região com o `label` e recebe o foco, para o teclado alcançar as colunas escondidas.",
    ],
  },
  agent: {
    usage: `<Table
  label="Itens do pedido"
  items={itens}
  columns={[
    { id: "produto", header: "Produto" },
    { id: "total", header: "Total", format: "currency" },
  ]}
/>`,
  },
  related: ["DataTable", "List", "DescriptionList"],
  whenToUse:
    "Use para poucas linhas que só precisam ser lidas e comparadas em colunas: os itens de um pedido, as parcelas de uma fatura, os limites de um plano.\n\n- Com busca, ordem, filtros, seleção, página ou cartões no celular, use a **DataTable**.\n- Para itens com título, descrição e ações, sem colunas a comparar, use a **List**.\n- Para os campos de um único registro (rótulo e valor), use a **DescriptionList**.\n- Para montar a tabela célula a célula, com mesclas e cabeçalhos em grupo, use o primitivo `Table` de `@geminexus/reactify/primitives`.",
});
