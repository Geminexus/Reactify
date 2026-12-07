import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-BPsh7KBR.js";import{t as i}from"./doc-example-5E_SVwDw.js";var a=t(),o=`import { rules } from "@geminexus/reactify";
import { z } from "zod";

// O mesmo schema nos dois modos: a regra do cadastro mora num lugar só. O
// vazio chega como \`undefined\` no FormBuilder e como \`""\` no campo solto: a
// mensagem do tipo e a do \`min\` são a mesma, e o erro sai igual nos dois.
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
`,s=`import { zodResolver } from "@hookform/resolvers/zod";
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

// Convencional: os campos soltos dentro do formulário do app. O \`useForm\`,
// o \`<form>\`, a ordem e o botão são do app; o campo entrega o valor, não o evento.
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
    toast.success(\`\${customer.legalName} cadastrado\`);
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
      {/* A mesma grade do FormBuilder: lado a lado a partir do \`md\`, empilhados abaixo. */}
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
`,c=`import { Card, Col, Row } from "@geminexus/reactify";

import { ConventionalSignup } from "./convencional";
import { SchemaSignup } from "./por-schema";

// O mesmo cadastro, o mesmo schema e o mesmo desenho de campo nos dois modos.
export default function SideBySide() {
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
`,l=`import { FormBuilder, toast } from "@geminexus/reactify";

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
        toast.success(\`\${customer.legalName} cadastrado\`);
      }}
    />
  );
}
`,u={toc:[{id:`o-mesmo-cadastro`,title:`O mesmo cadastro`,level:2},{id:`cadastro-de-cliente-nos-dois-modos`,title:`Cadastro de cliente nos dois modos`,level:3},{id:`quando-cada-um-rende-mais`,title:`Quando cada um rende mais`,level:2}]};function d(e){let t={a:`a`,code:`code`,h2:`h2`,p:`p`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)(t.p,{children:[`O kit monta formulário de dois jeitos. `,(0,a.jsx)(t.strong,{children:`Por schema`}),`, o `,(0,a.jsx)(t.code,{children:`FormBuilder`}),` desenha os campos a partir de uma config e de um schema Zod. `,(0,a.jsx)(t.strong,{children:`Convencional`}),`, você põe os campos soltos (`,(0,a.jsx)(t.code,{children:`TextField`}),`, `,(0,a.jsx)(t.code,{children:`SelectField`}),`…) no seu próprio formulário. O campo é o mesmo nos dois: mesmo desenho, mesmo erro, mesmo teclado. No convencional, passe ao resolver o mapa de erros do kit (`,(0,a.jsx)(t.code,{children:`createKitErrorMap`}),`), que o `,(0,a.jsx)(t.code,{children:`FormBuilder`}),` já usa sozinho: sem ele, a mensagem padrão do Zod sai em inglês.`]}),`
`,(0,a.jsx)(t.h2,{id:`o-mesmo-cadastro`,children:`O mesmo cadastro`}),`
`,(0,a.jsx)(t.p,{children:`Os dois lados usam o mesmo schema. Envie vazio para ver a validação; o código de cada modo está nas abas.`}),`
`,(0,a.jsx)(i,{title:`Cadastro de cliente nos dois modos`,example:r(`schema-ou-convencional-lado-a-lado`,{"lado-a-lado.tsx":c,"por-schema.tsx":l,"convencional.tsx":s,"cliente.ts":o},{layout:`app`,height:`content`}),id:`cadastro-de-cliente-nos-dois-modos`}),`
`,(0,a.jsx)(t.h2,{id:`quando-cada-um-rende-mais`,children:`Quando cada um rende mais`}),`
`,(0,a.jsxs)(t.table,{children:[(0,a.jsx)(t.thead,{children:(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.th,{children:`Situação`}),(0,a.jsx)(t.th,{children:`Modo`})]})}),(0,a.jsxs)(t.tbody,{children:[(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:`Cadastro e edição de registro, CRUD`}),(0,a.jsx)(t.td,{children:`Schema`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:`Formulário num diálogo, com etapas`}),(0,a.jsx)(t.td,{children:`Schema`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:`Barra de salvar, erro do servidor no campo`}),(0,a.jsx)(t.td,{children:`Schema`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:`Um ou dois campos numa barra de filtros ou num cartão`}),(0,a.jsx)(t.td,{children:`Convencional`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:`Formulário com desenho próprio, campo entre outras peças`}),(0,a.jsx)(t.td,{children:`Convencional`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsxs)(t.td,{children:[`O app já tem o `,(0,a.jsx)(t.code,{children:`useForm`}),` dele`]}),(0,a.jsxs)(t.td,{children:[`Convencional, ou o `,(0,a.jsx)(t.code,{children:`FormSections`})]})]})]})]}),`
`,(0,a.jsxs)(t.p,{children:[`Os dois se misturam: o `,(0,a.jsx)(t.code,{children:`FormSections`}),` põe as seções do `,(0,a.jsx)(t.code,{children:`FormBuilder`}),` dentro do `,(0,a.jsx)(t.code,{children:`useForm`}),` do app, e um campo próprio entra no `,(0,a.jsx)(t.code,{children:`FormBuilder`}),` por `,(0,a.jsx)(t.code,{children:`component`}),`. Veja o `,(0,a.jsx)(t.a,{href:`/componentes/form-builder`,children:`FormBuilder`}),` e os `,(0,a.jsx)(t.a,{href:`/componentes/campos-de-texto`,children:`campos de texto`}),`.`]})]})}var f=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(d,{...e})}):d(e)});export{f as default,u as handle};