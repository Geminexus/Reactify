# FormSections

As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele.

```tsx
import { FormSections } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `form` (obrigatória) | `UseFormReturn<V>` | — | O formulário do app (o retorno do `useForm` dele, com o resolver dele): os campos leem e escrevem nele. Precisa ser a mesma cópia do react-hook-form que o kit usa (é dependência par do pacote). |
| `sections` | `FormSection<V>[]` | — | Seções e campos, como no `FormBuilder` (grade de 12 colunas, repetível, conteúdo). |
| `fields` | `FormEntry<V>[]` | — | Atalho de uma seção sem título; com `sections`, vale `sections` e o kit avisa em dev. |
| `disabled` | `boolean` | — | Todos os campos desabilitados. O `disabled` do `useForm` do app também desabilita. |
| `readonly` | `boolean` | — | Todos os campos só para ler (valor visível e focável, sem edição). |
| `headingLevel` | `2 \| 3` | — | Nível do título das seções: `3` (padrão) ou `2`; as de dentro ficam um nível abaixo. |
| `className` | `string` | — | Classes da raiz (o bloco das seções). |
| `classNames` | `ClassNames<FormBuilderPart>` | — | Classes por parte, as do `FormBuilder` (`formBuilderParts`): aqui valem `section`, `sectionToggle`, `grid`, `repeatItem`, `repeatItemTitle` e `repeatAdd` (sem formulário nem botão, `error`, `loading`, `actions` e `submit` não aparecem). Somam aos padrões da chave `FormBuilder`. |
| `slotProps` | `SlotProps<Pick<FormBuilderSlotProps, "card" \| "repeatItemCard">>` | — | Props das subpeças do kit: `card` e `repeatItemCard`, os `Card` da seção e do item da repetível (como no `FormBuilder`). Somam aos padrões da chave `FormBuilder`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.section`
- `classNames.grid`
- `classNames.error`
- `classNames.loading`
- `classNames.sectionToggle`
- `classNames.actions`
- `classNames.submit`
- `classNames.repeatItem`
- `classNames.repeatItemTitle`
- `classNames.repeatAdd`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FormBuilderPart](https://geminexus.github.io/Reactify/api/tipos/FormBuilderPart.md), [FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Guia

### Props

#### No formulário do app

O app cria o `useForm` com o resolver dele e passa em `form`; o kit desenha os campos, que escrevem nesse formulário. O `<form>`, o `handleSubmit` e o botão de enviar ficam no app. Envie vazio para ver os erros do schema.

```tsx title="form-do-app.tsx"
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

function AppCustomerForm() {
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
```

```ts title="cliente.ts"
import { rules, type FormSection } from "@geminexus/reactify";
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
```

#### Somente leitura até editar

`readonly` mostra os valores sem edição, ainda focáveis e selecionáveis. Aqui o app liga a edição pelo botão e volta a ler ao salvar ou cancelar.

```tsx title="editar-cliente.tsx"
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FormSections, createKitErrorMap, toast, useKit } from "@geminexus/reactify";
import { PencilIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { customerSchema, customerSections, savedCustomer, type Customer } from "./cliente";

function EditCustomer() {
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
```

```ts title="cliente.ts"
import { rules, type FormSection } from "@geminexus/reactify";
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
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Percorre os campos na ordem da grade, linha a linha. |

- O envio com erro do app (`handleSubmit`) leva o foco ao primeiro campo com erro; a mensagem é a descrição acessível dele.
- Sem schema próprio, o kit não marca o obrigatório: diga-o no rótulo ou na ajuda do campo.

## Quando usar e quando não usar

Use quando o app já tem o `useForm` (ou precisa controlá-lo por inteiro) e quer os campos e a grade do kit.

- Para o formulário inteiro por config, com envio, erro do servidor e `saveBar`, use o **FormBuilder**.
- O `FormSections` não normaliza o vazio de texto, não tem `validateOn` nem erro geral no topo: isso é do formulário do app.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [FormDialog](https://geminexus.github.io/Reactify/componentes/form-dialog.md)
