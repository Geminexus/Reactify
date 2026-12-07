# Schema ou convencional

O mesmo cadastro de cliente montado por schema e com os campos soltos, e quando cada modo rende mais.

O kit monta formulário de dois jeitos. **Por schema**, o `FormBuilder` desenha os campos a partir de uma config e de um schema Zod. **Convencional**, você põe os campos soltos (`TextField`, `SelectField`…) no seu próprio formulário. O campo é o mesmo nos dois: mesmo desenho, mesmo erro, mesmo teclado. No convencional, passe ao resolver o mapa de erros do kit (`createKitErrorMap`), que o `FormBuilder` já usa sozinho: sem ele, a mensagem padrão do Zod sai em inglês.

## O mesmo cadastro

Os dois lados usam o mesmo schema. Envie vazio para ver a validação; o código de cada modo está nas abas.

### Cadastro de cliente nos dois modos

```tsx title="lado-a-lado.tsx"
import { Card, Col, Row } from "@geminexus/reactify";

import { ConventionalSignup } from "./convencional";
import { SchemaSignup } from "./por-schema";

// O mesmo cadastro, o mesmo schema e o mesmo desenho de campo nos dois modos.
function SideBySide() {
  return (
    <Row gap="md" className="p-4">
      <Col cols={{ base: 12, md: 6 }}>
        <Card title="Por schema" subtitle="FormBuilder">
          <SchemaSignup />
        </Card>
      </Col>
      <Col cols={{ base: 12, md: 6 }}>
        <Card title="Convencional" subtitle="Campos soltos e useForm">
          <ConventionalSignup />
        </Card>
      </Col>
    </Row>
  );
}
```

```tsx title="por-schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";

import { customerSchema, saveCustomer, states } from "./cliente";

// Por schema: a config dos campos e o schema; o kit monta o formulário,
// valida, mostra o erro e desabilita o botão durante o envio.
export function SchemaSignup() {
  return (
    <FormBuilder
      schema={customerSchema}
      fields={[
        { name: "legalName", type: "text", label: "Razão social" },
        { name: "taxId", type: "text", label: "CNPJ", mask: "cnpj" },
        { name: "email", type: "text", inputType: "email", label: "E-mail" },
        {
          name: "phone",
          type: "text",
          label: "Telefone",
          mask: "phone",
          colSpan: { base: 12, md: 7 },
        },
        {
          name: "state",
          type: "select",
          label: "UF",
          options: states,
          placeholder: "Escolha",
          colSpan: { base: 12, md: 5 },
        },
      ]}
      submitLabel="Cadastrar cliente"
      onSubmit={async (customer) => {
        await saveCustomer(customer);
        toast.success(`${customer.legalName} cadastrado`);
      }}
    />
  );
}
```

```tsx title="convencional.tsx"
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
```

```ts title="cliente.ts"
import { rules } from "@geminexus/reactify";
import { z } from "zod";

// O mesmo schema nos dois modos: a regra do cadastro mora num lugar só. O
// vazio chega como `undefined` no FormBuilder e como `""` no campo solto: a
// mensagem do tipo e a do `min` são a mesma, e o erro sai igual nos dois.
export const customerSchema = z.object({
  legalName: z.string({ error: "Informe a razão social." }).min(3, "Informe a razão social."),
  taxId: z
    .string({ error: "Informe o CNPJ." })
    .min(1, "Informe o CNPJ.")
    .pipe(rules.cnpj({ message: "Confira o CNPJ." })),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false }),
  state: z.string({ error: "Escolha a UF." }).length(2, "Escolha a UF."),
});

export type Customer = z.infer<typeof customerSchema>;

export const states = ["BA", "DF", "MG", "PR", "RJ", "RS", "SC", "SP"];

// No app, a chamada à API.
export async function saveCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return customer;
}
```

## Quando cada um rende mais

| Situação                                                 | Modo                              |
| -------------------------------------------------------- | --------------------------------- |
| Cadastro e edição de registro, CRUD                      | Schema                            |
| Formulário num diálogo, com etapas                       | Schema                            |
| Barra de salvar, erro do servidor no campo               | Schema                            |
| Um ou dois campos numa barra de filtros ou num cartão    | Convencional                      |
| Formulário com desenho próprio, campo entre outras peças | Convencional                      |
| O app já tem o `useForm` dele                            | Convencional, ou o `FormSections` |

Os dois se misturam: o `FormSections` põe as seções do `FormBuilder` dentro do `useForm` do app, e um campo próprio entra no `FormBuilder` por `component`. Veja o [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md) e os [campos de texto](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md).
