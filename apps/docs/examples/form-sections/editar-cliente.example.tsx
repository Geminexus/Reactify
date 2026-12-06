import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FormSections, createKitErrorMap, toast, useKit } from "@geminexus/reactify";
import { PencilIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { customerSchema, customerSections, savedCustomer, type Customer } from "./cliente";

export default function EditCustomer() {
  // O mapa de erros do kit põe as mensagens do zod no idioma do provider.
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  const [editing, setEditing] = useState(false);
  const form = useForm<Customer>({
    resolver: zodResolver(customerSchema, { error: errorMap }),
    defaultValues: savedCustomer,
  });
  const save = async (customer: Customer) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    form.reset(customer);
    setEditing(false);
    toast.success("Cliente atualizado");
  };
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(save)}
      className="flex w-full max-w-2xl flex-col gap-6"
    >
      <FormSections form={form} sections={customerSections} readonly={!editing} />
      <div className="flex justify-end gap-2">
        {editing ? (
          <>
            <Button
              variant="text"
              onClick={() => {
                form.reset();
                setEditing(false);
              }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="flat"
              color="primary"
              loading={form.formState.isSubmitting}
            >
              Salvar cliente
            </Button>
          </>
        ) : (
          <Button prependIcon={<PencilIcon aria-hidden />} onClick={() => setEditing(true)}>
            Editar cliente
          </Button>
        )}
      </div>
    </form>
  );
}
