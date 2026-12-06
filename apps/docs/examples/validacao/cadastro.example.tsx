import {
  ButtonToggle,
  FormBuilder,
  FormSubmitError,
  rules,
  unmask,
  toast,
  type ValidateOn,
} from "@geminexus/reactify";
import { useState } from "react";
import { z } from "zod";

// #region schema
const customerSchema = z.object({
  name: z.string().min(3),
  cnpj: rules.cnpj(),
  phone: rules.phone({ required: false }),
  cep: rules.cep(),
  email: z.email(),
});
// #endregion

// O CNPJ que o servidor do exemplo já tem cadastrado.
const takenCnpj = "11222333000181";

// #region submit
async function saveCustomer(values: z.infer<typeof customerSchema>) {
  // No app, a resposta 409 da API vira este erro.
  if (unmask(values.cnpj, "cnpj") === takenCnpj) {
    throw new FormSubmitError({
      fieldErrors: { cnpj: "Já existe um cliente com este CNPJ." },
    });
  }
  toast.success(`${values.name} cadastrado`);
}
// #endregion

const modes = [
  { value: "submit", label: "No envio" },
  { value: "blur", label: "Ao sair" },
  { value: "change", label: "Ao digitar" },
];

export default function CustomerSignup() {
  const [validateOn, setValidateOn] = useState<ValidateOn>("submit");
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <ButtonToggle
        label="Quando validar"
        mandatory
        value={[validateOn]}
        onValueChange={([next]) => next && setValidateOn(next as ValidateOn)}
        items={modes}
      />
      <FormBuilder
        // Remonta ao trocar o modo, para começar sem erros.
        key={validateOn}
        schema={customerSchema}
        validateOn={validateOn}
        defaultValues={{ name: "", cnpj: "11.222.333/0001-81", phone: "", cep: "", email: "" }}
        submitLabel="Cadastrar cliente"
        onSubmit={saveCustomer}
        sections={[
          {
            title: "Novo cliente",
            fields: [
              { type: "text", name: "name", label: "Razão social", colSpan: 12 },
              { type: "text", name: "cnpj", label: "CNPJ", mask: "cnpj", colSpan: 6 },
              { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
              { type: "text", name: "cep", label: "CEP", mask: "cep", colSpan: 6 },
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
            ],
          },
        ]}
      />
    </div>
  );
}
