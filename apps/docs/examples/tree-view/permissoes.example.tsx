import { TreeView, useFormat, type TreeViewItem } from "@geminexus/reactify";
import { useState } from "react";

const permissions: TreeViewItem[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    children: [
      { id: "pedidos.ver", label: "Ver pedidos" },
      { id: "pedidos.criar", label: "Criar e editar" },
      { id: "pedidos.cancelar", label: "Cancelar" },
    ],
  },
  {
    id: "faturas",
    label: "Faturas",
    children: [
      { id: "faturas.ver", label: "Ver faturas" },
      { id: "faturas.emitir", label: "Emitir nota fiscal" },
      {
        id: "faturas.estornar",
        label: "Estornar pagamento",
        disabled: "Só o dono da conta estorna pagamentos.",
      },
    ],
  },
  {
    id: "estoque",
    label: "Estoque",
    children: [
      { id: "estoque.ver", label: "Ver o estoque" },
      { id: "estoque.ajustar", label: "Ajustar quantidades" },
    ],
  },
];

export default function RolePermissions() {
  const { formatPlural } = useFormat();
  const [granted, setGranted] = useState<string[]>(["pedidos.ver", "pedidos.criar", "faturas.ver"]);
  // O valor traz as folhas marcadas e os pais completos: as permissões são as folhas.
  const count = granted.filter((id) => id.includes(".")).length;
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TreeView
        label="Permissões do papel Atendimento"
        selection="checkbox"
        items={permissions}
        defaultExpanded="all"
        value={granted}
        onValueChange={setGranted}
      />
      <p className="text-meta text-muted-foreground">
        {formatPlural(count, {
          0: "Nenhuma permissão concedida",
          one: "# permissão concedida",
          other: "# permissões concedidas",
        })}
      </p>
    </div>
  );
}
