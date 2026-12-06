import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Col,
  Row,
  SelectField,
  TextField,
  createKitErrorMap,
  toast,
  useKit,
} from "@geminexus/reactify";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";

import { customerSchema, saveCustomer, states, type Customer } from "./cliente";

// Convencional: os campos soltos dentro do formulário do app. O `useForm`,
// o `<form>`, a ordem e o botão são do app; o campo entrega o valor, não o evento.
export function ConventionalSignup() {
  // O mapa de erros do kit dá ao Zod as mensagens no idioma do provider,
  // como o FormBuilder faz sozinho.
  const { messages, locale } = useKit();
  const error = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  const { control, handleSubmit, reset, formState } = useForm<Customer>({
    resolver: zodResolver(customerSchema, { error }),
    defaultValues: { legalName: "", taxId: "", email: "", phone: "" },
  });
  const save = async (customer: Customer) => {
    await saveCustomer(customer);
    toast.success(`${customer.legalName} cadastrado`);
    reset();
  };
  return (
    <form noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-4">
      <Controller
        name="legalName"
        control={control}
        render={({ field, fieldState }) => (
          <TextField label="Razão social" {...field} error={fieldState.error?.message} />
        )}
      />
      <Controller
        name="taxId"
        control={control}
        render={({ field, fieldState }) => (
          <TextField label="CNPJ" mask="cnpj" {...field} error={fieldState.error?.message} />
        )}
      />
      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            label="E-mail"
            inputType="email"
            {...field}
            error={fieldState.error?.message}
          />
        )}
      />
      {/* A mesma grade do FormBuilder: lado a lado a partir do `md`, empilhados abaixo. */}
      <Row gap="md">
        <Col cols={{ base: 12, md: 7 }}>
          <Controller
            name="phone"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                label="Telefone"
                mask="phone"
                {...field}
                error={fieldState.error?.message}
              />
            )}
          />
        </Col>
        <Col cols={{ base: 12, md: 5 }}>
          <Controller
            name="state"
            control={control}
            render={({ field, fieldState }) => (
              <SelectField
                label="UF"
                placeholder="Escolha"
                options={states}
                {...field}
                error={fieldState.error?.message}
              />
            )}
          />
        </Col>
      </Row>
      <div className="flex justify-end">
        <Button type="submit" variant="flat" color="primary" loading={formState.isSubmitting}>
          Cadastrar cliente
        </Button>
      </div>
    </form>
  );
}
