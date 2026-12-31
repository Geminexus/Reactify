import { useState } from "react";
import { TreeSelectField } from "@geminexus/reactify";

import { departments } from "./departamentos";

export default function Department() {
  // O `onChange` recebe o `id` do nó; limpo, `undefined`.
  const [department, setDepartment] = useState<string | undefined>("separacao");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <TreeSelectField
        label="Departamento"
        items={departments}
        clearable
        value={department}
        onChange={setDepartment}
        hint="Quem responde pelas entregas atrasadas."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(department) ?? "undefined"}</code>
      </p>
    </div>
  );
}
