import {
  Card,
  DescriptionList,
  SplitLayout,
  TreeView,
  type TreeViewItem,
} from "@geminexus/reactify";
import { useState } from "react";

const accounts: TreeViewItem[] = [
  {
    id: "receitas",
    label: "1. Receitas",
    children: [
      { id: "vendas", label: "1.1 Vendas de produtos", meta: "R$ 184,2 mil" },
      { id: "fretes", label: "1.2 Fretes cobrados", meta: "R$ 9,4 mil" },
    ],
  },
  {
    id: "despesas",
    label: "2. Despesas",
    children: [
      {
        id: "pessoal",
        label: "2.1 Pessoal",
        children: [
          { id: "salarios", label: "2.1.1 Salários", meta: "R$ 41,0 mil" },
          { id: "beneficios", label: "2.1.2 Benefícios", meta: "R$ 7,8 mil" },
        ],
      },
      { id: "aluguel", label: "2.2 Aluguel e condomínio", meta: "R$ 12,5 mil" },
    ],
  },
];

// O nome da conta pelo id, para o painel do detalhe.
const names = new Map(
  accounts
    .flatMap((group) => [group, ...(group.children ?? [])])
    .flatMap((node) => [node, ...(node.children ?? [])])
    .map((node) => [node.id, String(node.label)]),
);

const notes: Record<string, string> = {
  vendas: "Tudo o que sai faturado pelo balcão e pela loja virtual.",
  fretes: "O frete repassado ao cliente no pedido.",
  salarios: "Folha do mês, com encargos.",
  beneficios: "Vale-transporte, refeição e plano de saúde.",
  aluguel: "Loja da Rua das Laranjeiras e depósito.",
};

export default function ChartOfAccounts() {
  const [account, setAccount] = useState<string | null>("salarios");
  return (
    <Card title="Plano de contas" className="w-full">
      <SplitLayout
        asideSide="start"
        asideLabel="Contas"
        aside={
          <TreeView
            label="Plano de contas"
            items={accounts}
            defaultExpanded="all"
            density="compact"
            selection="single"
            value={account}
            onValueChange={setAccount}
          />
        }
      >
        <DescriptionList
          layout="stacked"
          items={[
            { label: "Conta", value: (account && names.get(account)) ?? "Nenhuma" },
            {
              label: "O que entra",
              value: (account && notes[account]) ?? "Escolha uma conta de lançamento.",
            },
          ]}
        />
      </SplitLayout>
    </Card>
  );
}
