import { ButtonToggle, DataTable, Stack } from "@geminexus/reactify";
import { PackagePlusIcon, ShoppingBagIcon } from "lucide-react";
import { useState } from "react";

import { orderColumns } from "./colunas";
import type { Order } from "./pedidos";

const states = [
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "loading", label: "Carregando" },
];

export default function EmptyAndError() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da tabela"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      {/* #region estados */}
      <DataTable
        items={[] as Order[]}
        columns={orderColumns}
        loading={state === "loading"}
        empty={{
          icon: <ShoppingBagIcon aria-hidden />,
          title: "Nenhum pedido ainda",
          description: "Os pedidos da loja aparecem aqui assim que o primeiro cliente comprar.",
          action: {
            label: "Criar pedido manual",
            icon: <PackagePlusIcon aria-hidden />,
            onSelect: () => setSelected(["loading"]),
          },
        }}
        query={
          state === "error"
            ? { status: "error", refetch: () => setSelected(["loading"]) }
            : undefined
        }
        errorMessage="Não deu para carregar os pedidos. Confira a conexão e tente de novo."
      />
      {/* #endregion */}
    </Stack>
  );
}
