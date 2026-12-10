import {
  DescriptionList,
  descriptionListParts,
  type DescriptionListProps,
} from "@geminexus/reactify";
import { CalendarIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import colunas from "../../../examples/description-list/colunas.example.tsx?raw";
import customizacao from "../../../examples/description-list/customizacao.example.tsx?raw";
import estados from "../../../examples/description-list/estados.example.tsx?raw";
import layoutPorLargura from "../../../examples/description-list/layout-por-largura.example.tsx?raw";
import pedido from "../../../examples/description-list/pedido.example.tsx?raw";

const orderItems: DescriptionListProps["items"] = [
  { label: "Cliente", value: "Ana Souza" },
  { label: "Entrega prevista", value: "14/12/2026", icon: <CalendarIcon aria-hidden /> },
  { label: "Cupom", value: undefined },
  { label: "Total", value: "R$ 182,40" },
];

// O Uso desenha os dados de um pedido; o código mostra só as props dos controles.
function OrderOfUsage(props: Pick<DescriptionListProps, "layout" | "columns" | "loading">) {
  return <DescriptionList {...props} className="max-w-xl" items={orderItems} />;
}

export default defineComponentDoc({
  name: "DescriptionList",
  slug: "description-list",
  category: "dados",
  summary:
    "Pares de rótulo e valor em texto, como os dados de um pedido ou de um cliente, em linha ou empilhados pela largura da própria lista.",
  thumbnail: (
    <DescriptionList
      className="w-72 rounded-lg border border-border bg-card p-4"
      items={orderItems}
    />
  ),
  thumbnailScale: 0.85,
  usage: {
    component: OrderOfUsage,
    codeProps: {
      items: '[{ label: "Cliente", value: "Ana Souza" }, { label: "Total", value: "R$ 182,40" }]',
    },
    controls: [
      { prop: "layout", kind: "segment", options: ["inline", "stacked"], initial: "inline" },
      { prop: "columns", kind: "switch", on: { value: 2, code: "2" } },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["DescriptionList"],
  anatomy: {
    parts: descriptionListParts,
    labels: {
      list: "Lista (a grade)",
      item: "Par",
      label: "Rótulo",
      value: "Valor",
      icon: "Ícone do rótulo",
    },
    render: (classNames) => <DescriptionList items={orderItems} classNames={classNames} />,
  },
  guide: {
    props: [
      {
        title: "Colunas e par na linha inteira",
        text: "`columns` põe os pares em até 4 colunas, por breakpoint da largura da própria lista. `stacked` põe o rótulo acima do valor, que cabe melhor em colunas. O item com `fullWidth` ocupa a linha inteira (endereço, observação), e o `icon` vai antes do rótulo.",
        example: exampleRef("description-list-colunas", { "colunas.tsx": colunas }, "wide"),
      },
      {
        title: "Layout pela largura",
        text: 'O `layout` aceita valor por breakpoint, medido na largura da própria lista e não na da tela: com `{ base: "stacked", sm: "inline" }`, a lista empilha num cartão estreito e põe lado a lado num largo, na mesma tela. O layout em vigor sai em `data-layout`.',
        example: exampleRef(
          "description-list-layout-por-largura",
          { "layout-por-largura.tsx": layoutPorLargura },
          "wide",
        ),
      },
      {
        title: "Carregando e vazio",
        text: "`loading` troca os valores por esqueleto e mantém os rótulos; sem `items`, desenha três pares de esqueleto. Sem pares, a lista mostra o `empty`. Clique em Atualizar.",
        example: exampleRef("description-list-estados", { "estados.tsx": estados }, "wide"),
      },
      {
        title: "Customização",
        text: "Um par só, pelo `className` do item; todos, pelas `classNames` e pela `density`, na instância ou no `KitDefaults` (chave `DescriptionList`). Os slots `label` e `value` recebem o `item` e o `index` e embrulham o padrão com `renderDefault`: aqui, o total em negrito.",
        example: exampleRef(
          "description-list-customizacao",
          { "customizacao.tsx": customizacao },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Dados de um pedido",
        text: "Cada item é um par `{ label, value }`, e os dois aceitam um nó: um `Chip` de situação, um link, um valor formatado pelo `useFormat`. Valor vazio (`undefined`, `null` ou texto vazio) aparece como — e é lido como sem valor; o 0 é valor.",
        example: exampleRef("description-list-pedido", { "pedido.tsx": pedido }, "wide"),
      },
    ],
  },
  a11y: {
    notes: [
      "A lista é uma lista de definição (`dl`): cada rótulo é o termo (`dt`) e cada valor, a definição (`dd`).",
      "Valor vazio aparece como — e é lido como sem valor.",
      "O carregando anuncia Carregando uma vez e marca a lista como ocupada (`aria-busy`); os rótulos seguem legíveis.",
      "Par sem `label` gera aviso em dev: o valor ficaria sem nome no leitor de tela.",
    ],
  },
  related: ["Metric", "Card"],
  whenToUse:
    "Use para os dados de um registro em texto: os dados de um pedido, de um cliente, de uma fatura.\n\n- Para um número em destaque, com variação, use a **Metric**.\n- Para vários registros com as mesmas colunas, use a **DataTable** ou a **List**.",
});
