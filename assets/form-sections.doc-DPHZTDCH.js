import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{g as t,i as n}from"./use-form-controller-CZbdT5Ol.js";import{t as r}from"./form-sections-view-VLfKbmRi.js";import{_ as i,g as a}from"./schemas-D_QZLH7K.js";import{t as o}from"./error-map--oO-mn3P.js";import{n as s}from"./kit-provider-Z9jJH-ha.js";import{Sn as c,bn as l}from"./base-ui-D1DvZW_E.js";import{r as u,t as d}from"./define-BPsh7KBR.js";var f=e(c(),1),p=`import { rules, type FormSection } from "@geminexus/reactify";
import { z } from "zod";

// O schema e os valores iniciais são do app; o kit só desenha os campos.
export const customerSchema = z.object({
  legalName: z.string().min(3, "Informe a razão social."),
  taxId: rules.cnpj({ message: "Confira o CNPJ." }),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false, message: "Informe o telefone com DDD." }),
  paymentTerm: z.string().min(1, "Escolha o prazo."),
  notes: z.string().max(200, "Use até 200 caracteres."),
});

export type Customer = z.infer<typeof customerSchema>;

export const customerSections: FormSection<Customer>[] = [
  {
    title: "Dados do cliente",
    fields: [
      {
        name: "legalName",
        type: "text",
        label: "Razão social",
        colSpan: { base: 12, md: 8 },
      },
      { name: "taxId", type: "text", label: "CNPJ", mask: "cnpj", colSpan: { base: 12, md: 4 } },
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
    ],
  },
  {
    title: "Cobrança",
    fields: [
      {
        name: "paymentTerm",
        type: "select",
        label: "Prazo de pagamento",
        options: [
          { value: "a-vista", label: "À vista" },
          { value: "28-dias", label: "28 dias" },
          { value: "28-56-dias", label: "28 e 56 dias" },
        ],
        colSpan: { base: 12, md: 6 },
      },
      { name: "notes", type: "textarea", label: "Observações", counter: 200, rows: 2 },
    ],
  },
];

export const savedCustomer: Customer = {
  legalName: "Papelaria Ponto Final Ltda.",
  taxId: "11222333000181",
  email: "compras@pontofinal.com.br",
  phone: "8132224810",
  paymentTerm: "28-dias",
  notes: "Entregas só pela manhã, na doca dos fundos.",
};
`,m=`import { zodResolver } from "@hookform/resolvers/zod";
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
`,h=`import { zodResolver } from "@hookform/resolvers/zod";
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
    toast.success(\`\${customer.legalName} cadastrado\`);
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
`,g=l(),_=a({receiver:i().min(2,`Informe quem recebe.`),zipCode:i().min(8,`Informe o CEP.`),window:i().min(1,`Escolha a janela.`)}),v=[{title:`Entrega`,fields:[{name:`receiver`,type:`text`,label:`Quem recebe`},{name:`zipCode`,type:`text`,label:`CEP`,mask:`cep`,colSpan:6},{name:`window`,type:`select`,label:`Janela`,options:[`Manhã`,`Tarde`],colSpan:6}]}],y={receiver:`Marina Lopes`,zipCode:`50030230`,window:`Manhã`};function b(e){let{messages:i,locale:a}=s(),c=(0,f.useMemo)(()=>o(i,a),[i,a]),l=t({resolver:n(_,{error:c}),defaultValues:y});return(0,g.jsx)(r,{...e,className:`w-full max-w-sm`,form:l,sections:v})}var x=d({name:`FormSections`,slug:`form-sections`,category:`formulario`,summary:"As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele.",thumbnail:(0,g.jsx)(b,{}),thumbnailScale:.55,usage:{component:b,codeProps:{form:`form`,sections:`deliverySections`},controls:[{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`FormSections`],guide:{props:[{title:`No formulário do app`,text:"O app cria o `useForm` com o resolver dele e passa em `form`; o kit desenha os campos, que escrevem nesse formulário. O `<form>`, o `handleSubmit` e o botão de enviar ficam no app. Envie vazio para ver os erros do schema.",example:u(`form-sections-form-do-app`,{"form-do-app.tsx":h,"cliente.ts":p},`wide`)},{title:`Somente leitura até editar`,text:"`readonly` mostra os valores sem edição, ainda focáveis e selecionáveis. Aqui o app liga a edição pelo botão e volta a ler ao salvar ou cancelar.",example:u(`form-sections-editar-cliente`,{"editar-cliente.tsx":m,"cliente.ts":p},`wide`)}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Percorre os campos na ordem da grade, linha a linha.`}],notes:["O envio com erro do app (`handleSubmit`) leva o foco ao primeiro campo com erro; a mensagem é a descrição acessível dele.",`Sem schema próprio, o kit não marca o obrigatório: diga-o no rótulo ou na ajuda do campo.`]},related:[`FormBuilder`,`FormDialog`],whenToUse:"Use quando o app já tem o `useForm` (ou precisa controlá-lo por inteiro) e quer os campos e a grade do kit.\n\n- Para o formulário inteiro por config, com envio, erro do servidor e `saveBar`, use o **FormBuilder**.\n- O `FormSections` não normaliza o vazio de texto, não tem `validateOn` nem erro geral no topo: isso é do formulário do app."});export{x as default};