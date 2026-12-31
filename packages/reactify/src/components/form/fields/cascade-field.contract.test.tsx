import { describeFieldContract } from "../../../test/field-contract";
import { cascadeFieldParts, cascadeFieldStates } from "../field-types";
import { CascadeField } from "./cascade-field";

const categories = [
  {
    value: "bebidas",
    label: "Bebidas",
    icon: <span />,
    children: [
      {
        value: "cafes",
        label: "Cafés",
        description: "Torrados na semana",
        children: [
          { value: "graos", label: "Em grãos" },
          { value: "capsulas", label: "Cápsulas", disabled: "Sem estoque" },
        ],
      },
      { value: "chas", label: "Chás" },
    ],
  },
  { value: "mercearia", label: "Mercearia", hasChildren: true },
];

describeFieldContract({
  name: "CascadeField",
  slot: "cascade-field",
  // Cada opção desenha o `ListItem`, e o gatilho é o `TruncatedText` no botão.
  subpieceSlots: ["list-item", "truncated-text"],
  parts: cascadeFieldParts,
  states: cascadeFieldStates,
  // A árvore que junta as colunas (as partes visíveis são `column` e `option`).
  internalSlots: ["cascade-field-tree"],
  // O nível e a chave de cada opção: é por eles que a árvore acha a opção em foco.
  internalAttrs: ["data-level", "data-key"],
  render: (probe) => (
    <CascadeField
      {...probe}
      label="Categoria"
      defaultValue={["bebidas", "cafes", "graos"]}
      options={categories}
      clearable
      hint="A categoria do produto no catálogo."
      defaultOpen
    />
  ),
  extra: [
    // Vazio (o placeholder) e somente leitura.
    () => <CascadeField label="Categoria" options={categories} />,
    () => (
      <CascadeField
        label="Categoria"
        options={categories}
        defaultValue={["bebidas", "chas"]}
        readonly
      />
    ),
  ],
});
