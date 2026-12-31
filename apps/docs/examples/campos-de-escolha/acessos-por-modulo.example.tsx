import { TreeSelectField } from "@geminexus/reactify";
import { useState } from "react";

import { permissions } from "./departamentos";

export default function ModuleAccess() {
  const [value, setValue] = useState(["pedidos.ver", "pedidos.criar", "pedidos.cancelar"]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TreeSelectField
        label="Acessos da função"
        items={permissions}
        multiple
        // Só as folhas são permissão: os módulos não entram no valor.
        leafOnly
        clearable
        defaultExpanded="all"
        value={value}
        onChange={setValue}
        hint="Marcar o módulo marca tudo o que está nele."
      />
      <p className="m-0 text-meta text-muted-foreground">
        No valor: {value.length === 0 ? "nada" : value.join(", ")}.
      </p>
    </div>
  );
}
