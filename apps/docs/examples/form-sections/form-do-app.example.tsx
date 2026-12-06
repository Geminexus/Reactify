import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FormSections, createKitErrorMap, toast, useKit } from "@geminexus/reactify";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import { customerSchema, customerSections, type Customer } from "./cliente";

const emptyCustomer: Customer = {
  legalName: "",
  taxId: "",
  email: "",
  phone: "",
  paymentTerm: "",
  notes: "",
};

export default function AppCustomerForm() {
  // O mapa de erros do kit põe as mensagens do zod no idioma do provider.
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  // O formulário é do app: o resolver, o envio e o botão.
  const form = useForm<Customer>({
    resolver: zodResolver(customerSchema, { error: errorMap }),
    defaultValues: emptyCustomer,
  });
  const save = async (customer: Customer) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    toast.success(`${customer.legalName} cadastrado`);
    form.reset(emptyCustomer);
  };
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(save)}
      className="flex w-full max-w-2xl flex-col gap-6"
    >
      <FormSections form={form} sections={customerSections} />
      <div className="flex justify-end gap-2">
        <Button variant="text" onClick={() => form.reset(emptyCustomer)}>
          Limpar
        </Button>
        <Button type="submit" variant="flat" color="primary" loading={form.formState.isSubmitting}>
          Cadastrar cliente
        </Button>
      </div>
    </form>
  );
}
