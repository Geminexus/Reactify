import { TreeSelectField } from "@geminexus/reactify";

import { departments } from "./departamentos";

export default function DepartmentSearch() {
  return (
    <TreeSelectField
      className="w-full max-w-xs"
      label="Setor do chamado"
      items={departments}
      // A busca filtra a árvore; só os setores de ponta recebem chamado.
      searchable
      leafOnly
      placeholder="Escolha o setor"
    />
  );
}
