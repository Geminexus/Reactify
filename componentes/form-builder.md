# FormBuilder

O formulário inteiro por configuração: seções, colunas, validação pelo schema zod, envio e erro do servidor.

```tsx
import { FormBuilder } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `schema` (obrigatória) | `ZodObject<$ZodLooseShape, $strip>` | — | Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). |
| `sections` | `FormSection<output<S>>[]` | — | Seções e campos do formulário, na ordem da tela: cada campo diz o `name` (chave do schema), o tipo e o `colSpan` na grade de 12 colunas. Entre os campos cabe conteúdo (`type: "content"`, como o total do pedido). Para uma seção só, sem título, use `fields`. |
| `fields` | `FormEntry<output<S>>[]` | — | Atalho de uma seção sem título: os campos (e conteúdo) direto, sem `sections`. Com as duas, vale `sections` e o kit avisa em dev. |
| `actions` | `FormActions` | — | Ações na linha do enviar, antes dele (Cancelar, Excluir). Use o `Button` do kit: ele é `type="button"` e não envia o formulário. Em função, recebe `{ submitting }` para desabilitar a ação enquanto o envio corre. |
| `headingLevel` | `2 \| 3` | `3` | Nível do título das seções: `3` (padrão) ou `2`, quando o formulário é o conteúdo principal da página. As seções de dentro ficam um nível abaixo. |
| `defaultValues` | `(BrowserNativeObject \| NestedValue) & Record<string, unknown> \| { [x: string]: unknown; }` | — | Valores iniciais dos campos; o que falta começa vazio. O vazio de texto (`""`) vira `undefined`. Mudar depois (dado que chegou) preenche os campos que a pessoa não editou; objeto novo com o mesmo conteúdo não reinicia. |
| `loadDefaults` | `() => Promise<DefaultValues<output<S>>>` | — | Valores iniciais buscados ao montar (no `FormDialog`, ao abrir), por cima do `defaultValues`. Enquanto carrega, mostra o esqueleto; a falha mostra o erro com "Tentar de novo". O que chega não conta como alteração. |
| `validateOn` | `ValidateOn` | `"submit"` | Quando o campo valida: `"submit"` (padrão) no envio, e depois a cada mudança; `"blur"` ao sair do campo; `"change"` a cada mudança. Campo com erro sempre revalida quando o valor muda. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`). Padrão `"submit"`. |
| `formRef` | `Ref<FormBuilderHandle<output<S>>>` | — | Acesso de fora ao formulário (`FormBuilderHandle`): `reset`, `validate`, `resetValidation`, `setValues`, `getValues`, `setErrors`, `isDirty` e `submit` (o envio do botão, que devolve se deu certo). Dentro de um `component`, o `useFormContext` do react-hook-form também lê e escreve os campos. |
| `id` | `string` | — | `id` do `<form>`, para um botão de fora enviar com `form={id}`. |
| `submitLabel` | `string` | — | Rótulo do botão de enviar no fim do formulário; sem ele, o botão fica de fora. |
| `className` | `string` | — | Classes do `<form>`. |
| `classNames` | `ClassNames<FormBuilderPart>` | — | Classes por parte (`formBuilderParts`), somadas às do kit e às dos padrões (chave `FormBuilder`); no conflito, vence a da instância. |
| `saveBar` | `boolean \| Pick<SaveBarProps, "placement" \| "persistent" \| "warnOnUnload" \| "slots" \| "className" \| "classNames">` | — | Barra de salvar (`SaveBar`) ligada ao formulário: aparece com alteração pendente (`isDirty`), Salvar envia pelo fluxo normal (valida e chama o `onSubmit`) e Descartar volta ao que estava salvo. Todo envio que dá certo (com ou sem `saveBar`) faz dos valores enviados a nova base, e o `onDirtyChange(false)` chega. `true` usa a posição padrão; o objeto aceita `placement`, `slots`, `className` e `classNames`. Os botões de envio do formulário (`submitLabel`) seguem como estão. |
| `slotProps` | `SlotProps<FormBuilderSlotProps>` | — | Props das subpeças do kit (`FormBuilderSlotProps`): `card` (a seção), `saveErrorAlert` e `loadErrorAlert`. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`). @example <FormBuilder schema={schema} fields={fields} onSubmit={save} slotProps={{ card: { variant: "outlined" } }} /> |
| `disabled` | `boolean` | `false` | Formulário todo desabilitado: os campos esmaecem e não recebem edição, o botão de enviar fica desabilitado e o envio é ignorado (também o Enter). Os valores seguem no formulário. Cada campo também aceita o próprio `disabled`, inclusive como função dos valores. |
| `readonly` | `boolean` | `false` | Formulário só para ler: os campos viram só leitura (valor visível, selecionável e focável, sem edição), o botão de enviar e a `saveBar` não aparecem e o envio é ignorado. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSubmit` | `((values: output<S>) => void) \| Promise<void>` | Envia os valores já validados (síncrono ou `async`). Para mostrar erro do servidor no campo, lance `FormSubmitError`; o que não tem campo vai para o erro geral. Outro erro vai ao console em dev e o topo mostra a mensagem do `onSubmitError` (ou a do kit). |
| `onSubmitError` | `(error: unknown) => string \| void` | Erro do `onSubmit` que não é `FormSubmitError` (rede, falha inesperada). Devolva um texto para trocar a mensagem do topo. Sem texto, o topo mostra o detalhe do servidor quando o erro o traz (`error.detail` ou `error.problem.detail`, como no `QueryState`) e, sem ele, a mensagem do kit (`messages.formSubmitError`). |
| `onDirtyChange` | `(dirty: boolean) => void` | Avisa quando o formulário passa a ter (ou deixa de ter) alteração pendente. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.section`
- `classNames.sectionToggle`
- `classNames.grid`
- `classNames.error`
- `classNames.loading`
- `classNames.actions`
- `classNames.submit`
- `classNames.repeatItem`
- `classNames.repeatItemTitle`
- `classNames.repeatAdd`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FormActions](https://geminexus.github.io/Reactify/api/tipos/FormActions.md), [FormBuilderHandle](https://geminexus.github.io/Reactify/api/tipos/FormBuilderHandle.md), [FormBuilderPart](https://geminexus.github.io/Reactify/api/tipos/FormBuilderPart.md), [FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [ValidateOn](https://geminexus.github.io/Reactify/api/tipos/ValidateOn.md).

## Guia

### Props

#### Seções e colunas

Cada seção tem título, descrição e uma grade de 12 colunas. `colSpan` aceita um valor por breakpoint: `{ base: 12, md: 6 }` ocupa a linha toda abaixo de 768px (`md`) e meia linha a partir dele. O exemplo abre na largura Tablet (820px); no Celular, cada campo desce para a própria linha.

```tsx title="cadastro-de-cliente.tsx"
import { FormBuilder, toast, type FormSection } from "@geminexus/reactify";

import { customerSchema, saveCustomer, states, type Customer } from "./cliente";

const sections: FormSection<Customer>[] = [
  {
    title: "Dados do cliente",
    description: "Como aparece na nota fiscal.",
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
    title: "Endereço de entrega",
    description: "Onde os pedidos chegam.",
    fields: [
      { name: "zipCode", type: "text", label: "CEP", mask: "cep", colSpan: { base: 12, md: 3 } },
      { name: "street", type: "text", label: "Rua", colSpan: { base: 12, md: 6 } },
      { name: "number", type: "text", label: "Número", colSpan: { base: 6, md: 3 } },
      { name: "complement", type: "text", label: "Complemento", colSpan: { base: 6, md: 4 } },
      { name: "city", type: "text", label: "Cidade", colSpan: { base: 8, md: 5 } },
      { name: "state", type: "select", label: "UF", options: states, colSpan: { base: 4, md: 3 } },
    ],
  },
];

function CustomerSignup() {
  return (
    <FormBuilder
      className="p-4"
      schema={customerSchema}
      sections={sections}
      // O rascunho que a pessoa já começou; o resto ela preenche.
      defaultValues={{
        legalName: "Mercado Bom Preço Ltda.",
        taxId: "11222333000181",
        email: "compras@bompreco.com.br",
        zipCode: "30140071",
        street: "Rua da Bahia",
        city: "Belo Horizonte",
        state: "MG",
      }}
      submitLabel="Cadastrar cliente"
      onSubmit={async (customer) => {
        await saveCustomer(customer);
        toast.success(`${customer.legalName} cadastrado`);
      }}
    />
  );
}
```

```ts title="cliente.ts"
import { rules } from "@geminexus/reactify";
import { z } from "zod";

export const customerSchema = z.object({
  legalName: z.string().min(3, "Informe a razão social."),
  taxId: rules.cnpj(),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false }),
  zipCode: rules.cep(),
  street: z.string().min(1, "Informe a rua."),
  number: z.string().min(1, "Informe o número."),
  complement: z.string().optional(),
  city: z.string().min(1, "Informe a cidade."),
  state: z.string({ error: "Escolha a UF." }).length(2, "Escolha a UF."),
});

export type Customer = z.infer<typeof customerSchema>;

export const states = ["BA", "DF", "MG", "PR", "RJ", "RS", "SC", "SP"];

// No app, a chamada à API.
export async function saveCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return customer;
}
```

#### Seções em cartão

`classNames.section` vale para cada seção: aqui, cada uma num cartão. A parte `error` customiza o aviso do topo, e `actions` a linha do enviar. `slotProps.card` troca as props do `Card` de cada seção (`variant`, `density`) e `slotProps.saveErrorAlert` e `loadErrorAlert`, as dos avisos de erro; as props nativas do `<form>` (`data-*`, `ref`) chegam à raiz.

```tsx title="secoes-em-cartao.tsx"
import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const deliverySchema = z.object({
  zipCode: rules.cep(),
  city: z.string().min(1, "Informe a cidade."),
  street: z.string().min(1, "Informe a rua."),
  window: z.string({ error: "Escolha a janela de entrega." }),
});

function DeliveryCards() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      // Cada seção num cartão, pela parte `section`.
      classNames={{ section: "rounded-lg border border-border bg-card p-4" }}
      schema={deliverySchema}
      defaultValues={{
        zipCode: "30140071",
        city: "Belo Horizonte",
        street: "Rua da Bahia, 1148",
      }}
      sections={[
        {
          title: "Endereço de entrega",
          fields: [
            {
              name: "zipCode",
              type: "text",
              label: "CEP",
              mask: "cep",
              colSpan: { base: 12, md: 5 },
            },
            { name: "city", type: "text", label: "Cidade", colSpan: { base: 12, md: 7 } },
            { name: "street", type: "text", label: "Rua e número" },
          ],
        },
        {
          title: "Recebimento",
          fields: [
            {
              name: "window",
              type: "radio",
              label: "Janela de entrega",
              inline: true,
              options: [
                { value: "morning", label: "Manhã", description: "8h às 12h" },
                { value: "afternoon", label: "Tarde", description: "13h às 18h" },
              ],
            },
          ],
        },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Endereço salvo");
      }}
    />
  );
}
```

#### Validação

O schema zod valida e dá as mensagens; o que ele não diz sai das mensagens do kit. Com `validateOn="blur"`, o campo mostra o erro ao perder o foco; o envio com erro leva o foco ao primeiro campo marcado. Passe pelos campos com Tab.

```tsx title="validacao.tsx"
import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const contactSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  zipCode: rules.cep({ message: "O CEP tem 8 dígitos." }),
  phone: rules.phone({ required: false, message: "Informe o telefone com DDD." }),
});

function ContactValidation() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={contactSchema}
      validateOn="blur"
      defaultValues={{ email: "compras@bompreco", zipCode: "3014071" }}
      sections={[
        {
          title: "Contato",
          fields: [
            {
              name: "email",
              type: "text",
              inputType: "email",
              label: "E-mail",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "zipCode",
              type: "text",
              label: "CEP",
              mask: "cep",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "phone",
              type: "text",
              label: "Telefone",
              mask: "phone",
              hint: "Com DDD.",
              colSpan: { base: 12, md: 6 },
            },
          ],
        },
      ]}
      submitLabel="Salvar contato"
      onSubmit={() => {
        toast.success("Contato salvo");
      }}
    />
  );
}
```

#### Campo condicional

`show` é uma função pura dos valores: com `false`, o campo some e sai da validação e do envio. Por isso ele é `.optional()` no schema, e um `refine` o exige quando aparece: salve com a chave desligada e depois ligada, sem o e-mail.

```tsx title="campo-condicional.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

// O campo com `show` é opcional no schema (escondido, ele não chega ao
// `onSubmit`); o `refine` o exige só quando a chave está ligada.
const branchSchema = z
  .object({
    branch: z.string().min(1, "Informe a filial."),
    invoiceByEmail: z.boolean().optional(),
    invoiceEmail: z.email("Informe um e-mail válido.").optional(),
  })
  .refine((values) => !values.invoiceByEmail || values.invoiceEmail !== undefined, {
    path: ["invoiceEmail"],
    message: "Informe o e-mail para a nota.",
  });

function BranchInvoice() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={branchSchema}
      defaultValues={{ branch: "Loja Centro", invoiceByEmail: false }}
      fields={[
        { name: "branch", type: "text", label: "Filial" },
        { name: "invoiceByEmail", type: "switch", label: "Enviar a nota fiscal por e-mail" },
        {
          name: "invoiceEmail",
          type: "text",
          inputType: "email",
          label: "E-mail para a nota",
          show: (values) => values.invoiceByEmail === true,
        },
      ]}
      submitLabel="Salvar filial"
      onSubmit={(values) => {
        toast.success(
          values.invoiceEmail ? `Nota vai para ${values.invoiceEmail}` : "Filial salva, sem e-mail",
        );
      }}
    />
  );
}
```

#### Obrigatório por condição

`required` na config do campo é uma função pura dos valores, como o `show`: quando devolve `true` (ou a mensagem do erro, em texto), o campo ganha o `aria-required` (e a marca no rótulo, com `Field.requiredMark` nos padrões do app), e o envio reprova o vazio, sem `refine` no schema. O campo fica `.optional()` no schema; o obrigatório fixo continua vindo dele. Não vale em campo de seção repetível. Troque para Empresa e envie sem o CNPJ.

```tsx title="obrigatorio-por-condicao.tsx"
import { FormBuilder, KitDefaults, toast } from "@geminexus/reactify";
import { z } from "zod";

// O CNPJ e a razão social ficam opcionais no schema: quem os exige, só para
// empresa, é o `required` da config.
const customerSchema = z.object({
  kind: z.enum(["person", "company"]),
  name: z.string().min(1, "Informe o nome."),
  taxId: z.string().optional(),
  legalName: z.string().optional(),
});

// A marca do obrigatório é um padrão do app (`Field.requiredMark`); sem ela, o
// campo leva só o `aria-required`. Constante de módulo, como o `KitDefaults` pede.
const withRequiredMark: KitDefaults = { Field: { requiredMark: "required" } };

function CustomerKind() {
  return (
    <KitDefaults value={withRequiredMark}>
      <FormBuilder
        className="w-full max-w-md"
        schema={customerSchema}
        defaultValues={{ kind: "person" }}
        fields={[
          {
            name: "kind",
            type: "radio",
            label: "Tipo de cliente",
            options: [
              { value: "person", label: "Pessoa física" },
              { value: "company", label: "Empresa" },
            ],
          },
          { name: "name", type: "text", label: "Nome" },
          {
            name: "taxId",
            type: "text",
            label: "CNPJ",
            mask: "cnpj",
            // O texto devolvido é a mensagem do erro.
            required: (values) => values.kind === "company" && "Informe o CNPJ da empresa.",
          },
          {
            name: "legalName",
            type: "text",
            label: "Razão social",
            // Com `true`, vale a mensagem do kit.
            required: (values) => values.kind === "company",
          },
        ]}
        submitLabel="Cadastrar cliente"
        onSubmit={(values) => {
          toast.success(`${values.name} entrou nos clientes`);
        }}
      />
    </KitDefaults>
  );
}
```

#### Campo próprio

`component` troca o controle do `type` por um seu, e o valor segue pelo formulário (validação, alterado, `show`). Ele recebe `CustomFieldProps`: ponha o `id` no controle focável e o `describedBy` na descrição; o rótulo, a ajuda e o erro ficam com o `FormBuilder`. Envie sem escolher o horário.

```tsx title="campo-proprio.tsx"
import { Button, FormBuilder, toast, type CustomFieldProps } from "@geminexus/reactify";
import { z } from "zod";

const presets = [
  { label: "Abertura", time: "08:00" },
  { label: "Almoço", time: "12:30" },
  { label: "Fim do dia", time: "17:00" },
];

// O controle próprio: o input leva o `id` (o rótulo e o foco do erro chegam
// nele) e cita a ajuda e o erro pelo `describedBy`; os atalhos preenchem.
function PickupTime({
  id,
  name,
  value,
  onChange,
  onBlur,
  error,
  describedBy,
  disabled,
  readonly,
}: CustomFieldProps) {
  const time = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2">
      <input
        id={id}
        name={name}
        type="time"
        value={time}
        disabled={disabled}
        readOnly={readonly}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="h-11 w-36 rounded-sm border border-input bg-transparent px-2.5 text-body text-foreground tabular-nums aria-invalid:border-destructive"
      />
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.time}
            size="sm"
            variant={time === preset.time ? "tonal" : "outlined"}
            aria-pressed={time === preset.time}
            disabled={disabled || readonly}
            onClick={() => onChange(preset.time)}
          >
            {preset.label} · {preset.time}
          </Button>
        ))}
      </div>
    </div>
  );
}

const pickupSchema = z.object({
  carrier: z.string().min(2, "Informe a transportadora."),
  pickupTime: z
    .string({ error: "Escolha o horário da coleta." })
    .min(1, "Escolha o horário da coleta."),
});

function CarrierPickup() {
  return (
    <FormBuilder
      className="w-full max-w-lg"
      schema={pickupSchema}
      defaultValues={{ carrier: "Rápido Sul" }}
      fields={[
        { name: "carrier", type: "text", label: "Transportadora" },
        {
          name: "pickupTime",
          type: "text",
          label: "Horário da coleta",
          hint: "O motorista chega até 30 minutos depois.",
          component: PickupTime,
        },
      ]}
      submitLabel="Agendar coleta"
      onSubmit={(values) => {
        toast.success(`Coleta agendada para ${values.pickupTime}`);
      }}
    />
  );
}
```

#### Ações ao lado do enviar

`actions` põe botões antes do enviar. Em função, recebe `{ submitting }`: aqui, o Salvar rascunho fica desabilitado, com o motivo, enquanto a fatura é emitida.

```tsx title="acoes.tsx"
import { Button, FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const invoiceSchema = z.object({
  customer: z.string({ error: "Escolha o cliente." }),
  amount: z.number({ error: "Informe o valor." }).min(0.01, "Informe o valor."),
  dueDate: z.date({ error: "Escolha o vencimento." }),
});

const customers = [
  { value: "c-12", label: "Mercado Bom Preço" },
  { value: "c-18", label: "Padaria Trigo Fino" },
  { value: "c-23", label: "Café Serra Azul" },
];

function NewInvoice() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={invoiceSchema}
      defaultValues={{ customer: "c-18", amount: 386, dueDate: new Date(2026, 11, 20) }}
      fields={[
        { name: "customer", type: "select", label: "Cliente", options: customers, colSpan: 12 },
        { name: "amount", type: "currency", label: "Valor", colSpan: { base: 12, md: 6 } },
        { name: "dueDate", type: "date", label: "Vencimento", colSpan: { base: 12, md: 6 } },
      ]}
      actions={({ submitting }) => (
        <Button
          variant="text"
          disabled={submitting ? "Espere a fatura terminar de ser emitida." : false}
          onClick={() => toast("Rascunho da fatura salvo")}
        >
          Salvar rascunho
        </Button>
      )}
      submitLabel="Emitir fatura"
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        toast.success("Fatura emitida");
      }}
    />
  );
}
```

#### Seção repetível

Uma entrada `type: "repeat"` repete um grupo de campos em itens, com adicionar e remover entre `min` e `max`. Uma entrada `type: "content"` desenha o total a partir dos valores atuais.

```tsx title="itens-do-pedido.tsx"
import { FormBuilder, toast, useFormat } from "@geminexus/reactify";
import { z } from "zod";

import { products } from "./produtos";

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string({ error: "Escolha o produto." }),
        quantity: z.number({ error: "Informe a quantidade." }).int().min(1, "Use ao menos 1."),
      }),
    )
    .min(1),
});

type Order = z.infer<typeof orderSchema>;

function OrderTotal({ items }: { items: Partial<Order["items"][number]>[] }) {
  const { formatNumber } = useFormat();
  const total = items.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.value === item.product);
    return sum + (product?.price ?? 0) * (item.quantity ?? 0);
  }, 0);
  return (
    <p className="flex justify-between border-t border-border pt-3 text-body">
      <span className="text-muted-foreground">Total do pedido</span>
      <strong className="tabular-nums">{formatNumber("currency", total)}</strong>
    </p>
  );
}

function OrderItems() {
  return (
    <FormBuilder
      className="w-full max-w-2xl"
      schema={orderSchema}
      defaultValues={{ items: [{ product: "caf-1kg", quantity: 4 }] }}
      fields={[
        {
          type: "repeat",
          name: "items",
          min: 1,
          max: 5,
          addLabel: "Adicionar item",
          renderItemTitle: ({ index, item }) =>
            products.find((product) => product.value === item.product)?.label ??
            `Novo item (${index + 1})`,
          fields: [
            {
              name: "product",
              type: "select",
              label: "Produto",
              options: products,
              colSpan: { base: 12, md: 8 },
            },
            {
              name: "quantity",
              type: "number",
              label: "Quantidade",
              min: 1,
              colSpan: { base: 12, md: 4 },
            },
          ],
        },
        {
          type: "content",
          id: "total",
          render: (values) => <OrderTotal items={values.items ?? []} />,
        },
      ]}
      submitLabel="Registrar pedido"
      onSubmit={(order) => {
        const count = order.items.length;
        toast.success(`Pedido com ${count} ${count === 1 ? "item" : "itens"} registrado`);
      }}
    />
  );
}
```

```ts title="produtos.ts"
export const products = [
  { value: "caf-1kg", label: "Café torrado em grãos 1 kg", price: 64.9 },
  { value: "acu-5kg", label: "Açúcar cristal 5 kg", price: 24.5 },
  { value: "lei-1l", label: "Leite integral 1 L (caixa com 12)", price: 71.4 },
  { value: "fil-103", label: "Filtro de papel 103 (caixa com 30)", price: 8.9 },
];
```

#### Arquivos com envio

O campo `file` com `upload` sobe cada arquivo assim que ele entra, com a barra de progresso. Enquanto um envio corre ou falhou, o formulário não envia e diz o motivo.

```tsx title="comprovante-de-entrega.tsx"
import { FormBuilder, toast, type FileUpload } from "@geminexus/reactify";
import { z } from "zod";

const proofSchema = z.object({
  receivedBy: z.string().min(2, "Informe quem recebeu."),
  photos: z.array(z.instanceof(File)).min(1, "Anexe ao menos uma foto da entrega."),
});

// No app, o envio ao armazenamento; aqui, o progresso simulado em 1,5 s.
const upload: FileUpload = (file, onProgress) =>
  new Promise((resolve) => {
    let ratio = 0;
    const timer = setInterval(() => {
      ratio = Math.min(ratio + 0.2, 1);
      onProgress(ratio);
      if (ratio === 1) {
        clearInterval(timer);
        resolve();
      }
    }, 300);
  });

function DeliveryProof() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={proofSchema}
      defaultValues={{ receivedBy: "Marina Lopes" }}
      fields={[
        { name: "receivedBy", type: "text", label: "Recebido por" },
        {
          name: "photos",
          type: "file",
          label: "Fotos da entrega",
          hint: "JPG ou PNG, até 5 MB cada.",
          accept: "image/*",
          multiple: true,
          maxFiles: 4,
          maxSize: 5 * 1024 * 1024,
          upload,
        },
      ]}
      submitLabel="Confirmar entrega"
      onSubmit={(proof) => {
        const count = proof.photos.length;
        toast.success(`Entrega confirmada com ${count} ${count === 1 ? "foto" : "fotos"}`);
      }}
    />
  );
}
```

### Eventos

#### onSubmit com erro do servidor

Lance `FormSubmitError` com o erro de cada campo: ele aparece no campo, e o `formError` vai ao aviso do topo. Clique em Cadastrar cliente: o servidor recusa o CNPJ. Troque-o por outro válido (`45.723.174/0001-10`) e envie de novo.

```tsx title="erro-do-servidor.tsx"
import { FormBuilder, FormSubmitError, toast } from "@geminexus/reactify";

import { customerSchema } from "./cliente";

const schema = customerSchema.pick({ legalName: true, taxId: true });

// O CNPJ que o servidor do exemplo já tem cadastrado.
const takenTaxId = "11222333000181";

function DuplicatedTaxId() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={schema}
      defaultValues={{ legalName: "Mercado Bom Preço Ltda.", taxId: takenTaxId }}
      sections={[
        {
          title: "Dados do cliente",
          fields: [
            {
              name: "legalName",
              type: "text",
              label: "Razão social",
              colSpan: { base: 12, md: 7 },
            },
            {
              name: "taxId",
              type: "text",
              label: "CNPJ",
              mask: "cnpj",
              colSpan: { base: 12, md: 5 },
            },
          ],
        },
      ]}
      submitLabel="Cadastrar cliente"
      onSubmit={async (customer) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        // O app converte o erro do servidor no formato do kit.
        if (customer.taxId === takenTaxId) {
          throw new FormSubmitError({
            fieldErrors: { taxId: "Este CNPJ já está cadastrado." },
            formError: "Já existe um cliente com este CNPJ. Revise o campo marcado.",
          });
        }
        toast.success(`${customer.legalName} cadastrado`);
      }}
    />
  );
}
```

```ts title="cliente.ts"
import { rules } from "@geminexus/reactify";
import { z } from "zod";

export const customerSchema = z.object({
  legalName: z.string().min(3, "Informe a razão social."),
  taxId: rules.cnpj(),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false }),
  zipCode: rules.cep(),
  street: z.string().min(1, "Informe a rua."),
  number: z.string().min(1, "Informe o número."),
  complement: z.string().optional(),
  city: z.string().min(1, "Informe a cidade."),
  state: z.string({ error: "Escolha a UF." }).length(2, "Escolha a UF."),
});

export type Customer = z.infer<typeof customerSchema>;

export const states = ["BA", "DF", "MG", "PR", "RJ", "RS", "SC", "SP"];

// No app, a chamada à API.
export async function saveCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return customer;
}
```

### Exemplos

#### Edição de produto com SaveBar

Com `saveBar`, a barra aparece quando algo muda, presa ao pé da área que rola: Salvar envia pelo fluxo normal e Descartar volta ao que estava salvo. Mude o preço.

```tsx title="edicao-de-produto.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto."),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  minStock: z.number().int().min(0).optional(),
  category: z.string({ error: "Escolha a categoria." }),
  description: z.string().max(280).optional(),
});

const saved = {
  name: "Café torrado em grãos 1 kg",
  price: 64.9,
  minStock: 30,
  category: "cafes",
  description: "Torra média, 100% arábica, do sul de Minas. Pacote com válvula.",
};

function ProductEdit() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-md bg-secondary text-meta font-semibold text-secondary-foreground"
        >
          CAF
        </span>
        <div className="min-w-0">
          <p className="text-body font-semibold">{saved.name}</p>
          <p className="font-mono text-meta text-muted-foreground">CAF-1KG</p>
        </div>
      </div>
      <FormBuilder
        schema={productSchema}
        defaultValues={saved}
        fields={[
          { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 8 } },
          { name: "price", type: "currency", label: "Preço", colSpan: { base: 6, md: 4 } },
          {
            name: "minStock",
            type: "number",
            label: "Estoque mínimo",
            suffix: "un.",
            min: 0,
            colSpan: { base: 6, md: 4 },
          },
          {
            name: "category",
            type: "select",
            label: "Categoria",
            options: [
              { value: "cafes", label: "Mercearia · Cafés" },
              { value: "acucares", label: "Mercearia · Açúcares" },
              { value: "laticinios", label: "Frios · Laticínios" },
            ],
            colSpan: { base: 12, md: 8 },
          },
          { name: "description", type: "textarea", label: "Descrição", counter: 280, rows: 3 },
        ]}
        saveBar
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          toast.success("Produto atualizado");
        }}
      />
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Percorre os campos na ordem da grade, linha a linha. |
| `Enter` | Num campo de texto, envia o formulário. |

- O envio com erro leva o foco ao primeiro campo com erro; a mensagem é a descrição acessível dele.
- O campo obrigatório pelo schema leva `aria-required`; o aviso de erro do topo é anunciado (`role="alert"`).
- A `saveBar` é uma região com nome (“Alterações não salvas”).

## Quando usar e quando não usar

Use quando o formulário cabe numa config e o schema zod é a fonte da validação.

- Para pôr campos do kit num `useForm` que o app já tem, use o **FormSections**.
- Para o formulário num diálogo, com etapas, use o **FormDialog**.

## Veja também

- [FormSections](https://geminexus.github.io/Reactify/componentes/form-sections.md)
- [FormDialog](https://geminexus.github.io/Reactify/componentes/form-dialog.md)
- [SaveBar](https://geminexus.github.io/Reactify/componentes/save-bar.md)
