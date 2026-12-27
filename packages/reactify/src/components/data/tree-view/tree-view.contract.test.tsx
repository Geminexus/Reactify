import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { TreeView, treeViewParts, treeViewStates } from "./tree-view";

const items = [
  {
    id: "bebidas",
    label: "Bebidas",
    icon: <svg />,
    meta: "12",
    children: [
      { id: "cafes", label: "Cafés" },
      { id: "chas", label: "Chás", disabled: "Categoria sem produtos." },
    ],
  },
  { id: "limpeza", label: "Limpeza" },
];

describePieceContract({
  name: "TreeView",
  slot: "tree-view",
  parts: treeViewParts,
  states: treeViewStates,
  // A chave do nó na linha: o foco por teclado a procura.
  internalAttrs: ["data-tree-id"],
  // O trecho da busca e os blocos do carregando são peças do kit.
  subpieceSlots: ["highlight", "skeleton"],
  render: (probe) => (
    <TreeView
      {...probe}
      ref={probe.ref as RefObject<HTMLUListElement | null>}
      label="Categorias"
      selection="checkbox"
      guides
      density="compact"
      defaultExpanded="all"
      defaultValue={["cafes"]}
      items={items}
    />
  ),
  extra: [
    () => <TreeView label="Categorias" items={[]} empty="Nenhuma categoria." />,
    () => <TreeView label="Categorias" items={[]} loading />,
    () => <TreeView label="Categorias" selection="single" defaultValue="limpeza" items={items} />,
    () => <TreeView label="Categorias" items={items} query="caf" />,
  ],
});
