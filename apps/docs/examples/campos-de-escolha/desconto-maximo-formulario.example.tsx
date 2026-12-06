import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  maxDiscount: z.number().max(30, "O desconto vai até 30%."),
});

export default function MaxDiscountForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ maxDiscount: 12 }}
      fields={[
        {
          name: "maxDiscount",
          type: "slider",
          label: "Desconto máximo no pedido",
          min: 0,
          max: 30,
          marks: [
            { value: 0, label: "0%" },
            { value: 15, label: "15%" },
            { value: 30, label: "30%" },
          ],
          formatValue: (value) => `${value}%`,
          hint: "Acima disso, o pedido vai para aprovação.",
        },
      ]}
      submitLabel="Salvar política"
      onSubmit={() => {
        toast.success("Política de desconto salva");
      }}
    />
  );
}
