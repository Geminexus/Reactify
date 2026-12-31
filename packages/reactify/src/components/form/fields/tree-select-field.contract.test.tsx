import { describeFieldContract } from "../../../test/field-contract";
import { treeSelectFieldParts, treeSelectFieldStates } from "../field-types";
import { TreeSelectField } from "./tree-select-field";

const departments = [
  {
    id: "vendas",
    label: "Vendas",
    children: [
      { id: "varejo", label: "Varejo" },
      { id: "atacado", label: "Atacado", disabled: "Sem equipe" },
    ],
  },
  { id: "financeiro", label: "Financeiro" },
];

describeFieldContract({
  name: "TreeSelectField",
  slot: "tree-select-field",
  // A árvore do painel é a `TreeView`, com guarda própria.
  subpieceSlots: ["tree-view"],
  parts: treeSelectFieldParts,
  states: treeSelectFieldStates,
  render: (probe) => (
    <TreeSelectField
      {...probe}
      label="Departamento"
      items={departments}
      defaultValue="varejo"
      clearable
      searchable
      defaultOpen
    />
  ),
  extra: [
    () => (
      <TreeSelectField
        label="Acessos"
        items={departments}
        multiple
        defaultValue={["varejo"]}
        defaultOpen
      />
    ),
    () => <TreeSelectField label="Departamento" items={departments} />,
  ],
});
