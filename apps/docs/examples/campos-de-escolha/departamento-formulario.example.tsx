import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { departments } from "./departamentos";

const schema = z.object({ departamento: z.string({ error: "Escolha o departamento." }) });

export default function DepartmentForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      fields={[
        {
          name: "departamento",
          type: "tree-select",
          label: "Departamento",
          items: departments,
          hint: "Quem responde pelas entregas atrasadas.",
        },
      ]}
      submitLabel="Salvar"
      onSubmit={() => {
        toast.success("Departamento salvo");
      }}
    />
  );
}
