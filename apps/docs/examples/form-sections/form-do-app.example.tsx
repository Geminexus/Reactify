import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FormSections, toast } from "@geminexus/reactify";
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
  // O formulário é do app: o resolver, o envio e o botão.
  const form = useForm<Customer>({
    resolver: zodResolver(customerSchema),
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
