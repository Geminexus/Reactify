import { Button, FormBuilder, Skeleton, toast } from "@geminexus/reactify";
import { useState } from "react";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string().optional(),
  city: z.string().optional(),
});

export default function FormSkeleton() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Button className="self-start" onClick={() => setLoading((current) => !current)}>
        {loading ? "Mostrar o cliente" : "Carregar de novo"}
      </Button>
      {/* Quatro campos, dois por linha a partir de 768px, e o botão de salvar. */}
      <Skeleton
        preset="form"
        fields={4}
        columns={2}
        loading={loading}
        aria-label="Carregando o cliente"
      >
        <FormBuilder
          schema={customerSchema}
          defaultValues={{
            name: "Mercado Bom Preço",
            email: "compras@bompreco.com.br",
            phone: "31999990000",
            city: "Belo Horizonte",
          }}
          fields={[
            { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 6 } },
            {
              name: "email",
              type: "text",
              inputType: "email",
              label: "E-mail",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "phone",
              type: "text",
              label: "Telefone",
              mask: "phone",
              colSpan: { base: 12, md: 6 },
            },
            { name: "city", type: "text", label: "Cidade", colSpan: { base: 12, md: 6 } },
          ]}
          submitLabel="Salvar cliente"
          onSubmit={() => {
            toast.success("Cliente salvo");
          }}
        />
      </Skeleton>
    </div>
  );
}
