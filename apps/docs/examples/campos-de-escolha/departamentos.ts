import type { TreeViewItem } from "@geminexus/reactify";

/** Os departamentos da empresa, em níveis: o `id` é o que vai ao valor do campo. */
export const departments: TreeViewItem[] = [
  {
    id: "vendas",
    label: "Vendas",
    children: [
      { id: "varejo", label: "Varejo" },
      { id: "atacado", label: "Atacado" },
      { id: "marketplaces", label: "Marketplaces" },
    ],
  },
  {
    id: "operacoes",
    label: "Operações",
    children: [
      {
        id: "estoque",
        label: "Estoque",
        children: [
          { id: "recebimento", label: "Recebimento" },
          { id: "separacao", label: "Separação de pedidos" },
        ],
      },
      { id: "entregas", label: "Entregas" },
    ],
  },
  {
    id: "financeiro",
    label: "Financeiro",
    children: [
      { id: "faturamento", label: "Faturamento" },
      { id: "cobranca", label: "Cobrança" },
    ],
  },
  { id: "atendimento", label: "Atendimento ao cliente" },
];

/** O que cada pessoa pode fazer, por módulo: só as folhas são permissão. */
export const permissions: TreeViewItem[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    children: [
      { id: "pedidos.ver", label: "Ver pedidos" },
      { id: "pedidos.criar", label: "Criar e editar pedidos" },
      { id: "pedidos.cancelar", label: "Cancelar pedidos" },
    ],
  },
  {
    id: "estoque",
    label: "Estoque",
    children: [
      { id: "estoque.ver", label: "Ver o saldo" },
      { id: "estoque.ajustar", label: "Ajustar o saldo" },
    ],
  },
  {
    id: "faturas",
    label: "Faturas",
    children: [
      { id: "faturas.ver", label: "Ver faturas" },
      { id: "faturas.emitir", label: "Emitir faturas" },
      {
        id: "faturas.estornar",
        label: "Estornar faturas",
        disabled: "Só o financeiro estorna.",
      },
    ],
  },
];
