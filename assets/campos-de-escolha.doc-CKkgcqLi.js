import{t as e}from"./autocomplete-field-BAMl_1Jx.js";import{t}from"./checkbox-field-xylUUD8w.js";import{t as n}from"./radio-field-mHmq5S9S.js";import{t as r}from"./select-field-XbbUm2ta.js";import{t as i}from"./slider-field-BABqxM-8.js";import{t as a}from"./switch-field-FUD0Aeh3.js";import{r as o,t as s}from"./define-D4OSswxm.js";import{t as c}from"./clientes-DhZ4SNmY.js";import{n as l,t as u}from"./pedidos-BEJvF1HE.js";import{On as d}from"./base-ui-BfAuwm1M.js";var f=`import { SwitchField, toast } from "@geminexus/reactify";

// A chave vale na hora: cada troca já salva a preferência.
export default function CustomerNotice() {
  return (
    <SwitchField
      className="w-full max-w-sm"
      label="Avisar o cliente a cada mudança de status"
      hint="Por e-mail e WhatsApp."
      defaultValue
      onChange={(on) => {
        toast.success(on ? "Avisos ligados" : "Avisos desligados");
      }}
    />
  );
}
`,p=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ notifyCustomer: z.boolean() });

export default function CustomerNoticeForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ notifyCustomer: true }}
      fields={[
        {
          name: "notifyCustomer",
          type: "switch",
          label: "Avisar o cliente a cada mudança de status",
          hint: "Por e-mail e WhatsApp.",
        },
      ]}
      submitLabel="Salvar preferências"
      onSubmit={() => {
        toast.success("Preferências salvas");
      }}
    />
  );
}
`,m=`import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

const orderPermissions = [
  { value: "view", label: "Ver pedidos" },
  { value: "create", label: "Criar pedidos" },
  { value: "edit", label: "Editar pedidos" },
  { value: "cancel", label: "Cancelar pedidos", description: "Devolve o estoque reservado." },
  { value: "refund", label: "Estornar pagamento", disabled: "Só o financeiro estorna." },
];

// A caixa mestre marca as opções que se escolhem (o estorno, desabilitado,
// fica como está), fica mista com parte marcada e mostra a contagem.
export default function Permissions() {
  // O tipo do valor sai das \`options\`: \`string[]\`, sem anotar o \`onChange\`.
  const [granted, setGranted] = useState(["view", "create"]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Pedidos"
        options={orderPermissions}
        selectAll="Todas de pedidos"
        value={granted}
        onChange={setGranted}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(granted)}</code>
      </p>
    </div>
  );
}
`,h=`import type { ReactNode } from "react";
import { AutocompleteField, ListItem, type FieldOption } from "@geminexus/reactify";
import { GlobeIcon, PackageIcon, PhoneIcon, ShoppingBagIcon, StoreIcon } from "lucide-react";

const channels: FieldOption[] = [
  { value: "online-store", label: "Loja virtual", description: "Pedidos pelo site" },
  { value: "marketplace", label: "Marketplace", description: "Mercado Livre e Amazon" },
  { value: "physical-store", label: "Loja física", description: "Balcão da Rua das Palmeiras" },
  { value: "wholesale", label: "Atacado", description: "Pedido mínimo de 20 caixas" },
  { value: "phone-sales", label: "Televendas", description: "(31) 3222-4800" },
];

const icons: Record<string, ReactNode> = {
  "online-store": <GlobeIcon aria-hidden />,
  marketplace: <ShoppingBagIcon aria-hidden />,
  "physical-store": <StoreIcon aria-hidden />,
  wholesale: <PackageIcon aria-hidden />,
  "phone-sales": <PhoneIcon aria-hidden />,
};

// \`renderItem\` só desenha: o papel de opção e o teclado continuam do campo.
export default function SalesChannels() {
  return (
    <AutocompleteField
      className="w-full max-w-sm"
      label="Canais de venda do produto"
      multiple
      options={channels}
      defaultValue={["online-store", "physical-store"]}
      renderItem={(option, { selected }) => (
        <ListItem
          density="compact"
          icon={icons[option.value]}
          title={option.label}
          description={option.description}
          selected={selected}
        />
      )}
    />
  );
}
`,g=`import { useState } from "react";
import { AutocompleteField } from "@geminexus/reactify";

import { customers } from "./clientes";

export default function CustomerPicker() {
  // O \`onChange\` recebe o \`value\` da opção; limpo, \`undefined\`.
  const [customerId, setCustomerId] = useState<string | number | undefined>(undefined);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <AutocompleteField
        label="Cliente"
        name="customerId"
        options={customers}
        placeholder="Busque pelo nome"
        clearable
        value={customerId}
        onChange={setCustomerId}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(customerId) ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,_=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { customers } from "./clientes";

const schema = z.object({ customerId: z.string({ error: "Escolha o cliente." }) });

export default function CustomerPickerForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "customerId",
          type: "autocomplete",
          label: "Cliente",
          options: customers,
          placeholder: "Busque pelo nome",
        },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Cliente escolhido");
      }}
    />
  );
}
`,v=`import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
`,y=`import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
export default function BlockedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-118"
        disabled
        hint="Pedido com nota emitida: o cliente não muda."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="new"
        disabled
        hint="Libera depois da aprovação do pagamento."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="pickup"
        disabled
        hint="A loja de retirada está fechada hoje."
      />
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        disabled
        hint="O cliente não tem e-mail cadastrado."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        disabled
        hint="O cliente pediu para não receber avisos."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={0}
        formatValue={(value) => \`\${value}%\`}
        disabled
        hint="Produtos em promoção não aceitam desconto."
      />
    </div>
  );
}
`,b=`import { useState } from "react";
import { SliderField } from "@geminexus/reactify";

const marks = [
  { value: 0, label: "0%" },
  { value: 15, label: "15%" },
  { value: 30, label: "30%" },
];

export default function MaxDiscount() {
  // O \`onChange\` recebe o número a cada passo do polegar.
  const [discount, setDiscount] = useState<number | undefined>(12);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        marks={marks}
        value={discount}
        onChange={setDiscount}
        formatValue={(value) => \`\${value}%\`}
        hint="Acima disso, o pedido vai para aprovação."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{discount ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,x=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  maxDiscount: z.number().max(30, "O desconto vai até 30%."),
});

export default function MaxDiscountForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ maxDiscount: 12 }}
      fields={[
        {
          name: "maxDiscount",
          type: "slider",
          label: "Desconto máximo no pedido",
          min: 0,
          max: 30,
          marks: [
            { value: 0, label: "0%" },
            { value: 15, label: "15%" },
            { value: 30, label: "30%" },
          ],
          formatValue: (value) => \`\${value}%\`,
          hint: "Acima disso, o pedido vai para aprovação.",
        },
      ]}
      submitLabel="Salvar política"
      onSubmit={() => {
        toast.success("Política de desconto salva");
      }}
    />
  );
}
`,S=`import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
export default function OrderWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField label="Cliente" options={customers} required error="Escolha o cliente." />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="delivered"
        error="O pedido ainda não saiu do depósito."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        required
        error="Escolha a forma de entrega."
      />
      <CheckboxField
        label="Li e aceito as condições de troca"
        required
        error="Aceite as condições para finalizar."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        defaultValue
        error="O WhatsApp do cliente não está confirmado."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={25}
        formatValue={(value) => \`\${value}%\`}
        error="Acima de 20%, peça a aprovação do gerente."
      />
    </div>
  );
}
`,C=`import { ListItem, RadioField, SelectField } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

interface Supplier {
  id: number;
  nome: string;
  cidade: string;
  prazo: number;
}

const suppliers: Supplier[] = [
  { id: 11, nome: "Embalagens Serra Azul", cidade: "Contagem", prazo: 2 },
  { id: 12, nome: "Papelaria Central", cidade: "Belo Horizonte", prazo: 1 },
  { id: 13, nome: "Distribuidora Vale Verde", cidade: "Betim", prazo: 4 },
];

// \`option.item\` é o fornecedor da API: o \`renderItem\` chega à cidade e ao prazo.
export default function SupplierPicker() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <SelectField
        label="Fornecedor"
        options={suppliers}
        optionLabel="nome"
        optionValue="id"
        defaultValue={12}
        renderItem={(option, { selected }) => (
          <ListItem
            density="compact"
            icon={<TruckIcon aria-hidden />}
            title={option.label}
            description={\`\${option.item?.cidade} · entrega em \${option.item?.prazo} dia(s)\`}
            selected={selected}
          />
        )}
      />
      <RadioField
        label="Frete"
        defaultValue="normal"
        options={[
          { value: "normal", label: "Normal", description: "Até 5 dias úteis" },
          { value: "expressa", label: "Expressa", description: "No dia seguinte" },
          { value: "agendada", label: "Agendada", disabled: "Só para pedidos acima de R$ 500" },
        ]}
      />
    </div>
  );
}
`,w=`import { useState } from "react";
import { RadioField } from "@geminexus/reactify";

import { deliveryOptions } from "./pedidos";

export default function DeliveryMethod() {
  // O \`onChange\` recebe o \`value\` da opção marcada.
  const [delivery, setDelivery] = useState<string | number | undefined>("standard");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        value={delivery}
        onChange={setDelivery}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(delivery) ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,T=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { deliveryOptions } from "./pedidos";

const schema = z.object({
  delivery: z.enum(["pickup", "standard", "express"], { error: "Escolha a forma de entrega." }),
});

export default function DeliveryMethodForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ delivery: "standard" }}
      fields={[
        { name: "delivery", type: "radio", label: "Forma de entrega", options: deliveryOptions },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Forma de entrega salva");
      }}
    />
  );
}
`,E=`import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

export default function InvoiceByEmail() {
  // O \`onChange\` recebe \`true\` ou \`false\`.
  const [byEmail, setByEmail] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        hint="Vai para compras@bompreco.com.br."
        value={byEmail}
        onChange={setByEmail}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{String(byEmail)}</code>
      </p>
    </div>
  );
}
`,D=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ invoiceByEmail: z.boolean() });

export default function InvoiceByEmailForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ invoiceByEmail: true }}
      fields={[
        {
          name: "invoiceByEmail",
          type: "checkbox",
          label: "Enviar a nota fiscal por e-mail",
          hint: "Vai para compras@bompreco.com.br.",
        },
      ]}
      submitLabel="Finalizar pedido"
      onSubmit={() => {
        toast.success("Pedido finalizado");
      }}
    />
  );
}
`,O=`import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do \`SelectField\` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
`,k=`import type { ReactNode } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";
import { SprayCanIcon, WheatIcon } from "lucide-react";

import { products } from "./pedidos";

const groupIcons: Record<string, ReactNode> = {
  Mercearia: <WheatIcon aria-hidden className="size-3.5" />,
  Limpeza: <SprayCanIcon aria-hidden className="size-3.5" />,
};

// O cabeçalho do grupo em nó: o ícone à vista e o \`textValue\`, que junta as
// opções e é o nome do grupo para o leitor de tela.
const options: FieldOption[] = products.map((product) => {
  const name = typeof product.group === "string" ? product.group : "";
  return {
    ...product,
    group: {
      label: (
        <span className="inline-flex items-center gap-1.5">
          {groupIcons[name]}
          {name}
        </span>
      ),
      textValue: name,
    },
  };
});

export default function KitProducts() {
  return (
    <SelectField
      className="w-full max-w-sm"
      label="Produtos do kit"
      multiple
      clearable
      options={options}
      defaultValue={["cafe-500", "acucar-1k", "detergente"]}
      hint="Sabão em pó está sem estoque."
    />
  );
}
`,A=`import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O pedido já faturado: os valores ficam à vista e focáveis, sem edição.
export default function InvoicedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-104"
        readonly
        hint="Definido na abertura do pedido."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="shipped"
        readonly
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="express"
        readonly
      />
      <CheckboxField label="Enviar a nota fiscal por e-mail" defaultValue readonly />
      <SwitchField label="Avisar o cliente a cada mudança de status" defaultValue readonly />
      <SliderField
        label="Desconto aplicado"
        min={0}
        max={30}
        defaultValue={8}
        formatValue={(value) => \`\${value}%\`}
        readonly
      />
    </div>
  );
}
`,j=`import { SelectField, toast } from "@geminexus/reactify";

import { orderStatuses } from "./pedidos";

export default function OrderStatus() {
  return (
    <SelectField
      className="w-full max-w-xs"
      label="Status do pedido"
      options={orderStatuses}
      defaultValue="picking"
      hint="O cliente recebe um aviso a cada troca."
      onChange={(status) => {
        const label = orderStatuses.find((option) => option.value === status)?.label;
        toast.success(\`Pedido marcado como “\${label}”\`);
      }}
    />
  );
}
`,M=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { orderStatuses } from "./pedidos";

const schema = z.object({ status: z.string({ error: "Escolha o status." }) });

export default function OrderStatusForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ status: "picking" }}
      fields={[
        {
          name: "status",
          type: "select",
          label: "Status do pedido",
          options: orderStatuses,
          hint: "O cliente recebe um aviso a cada troca.",
        },
      ]}
      submitLabel="Salvar status"
      onSubmit={() => {
        toast.success("Status salvo");
      }}
    />
  );
}
`,N=`import { useEffect, useState } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";

const carriers: FieldOption[] = [
  { value: "rapido-sul", label: "Rápido Sul", description: "Coleta até 16h" },
  { value: "translog", label: "Translog Express", description: "Coleta até 18h" },
  { value: "correios", label: "Correios · Sedex", description: "Postagem na agência" },
];

// As opções chegam da API depois de um tempo; enquanto isso, o campo carrega.
export default function Carrier() {
  const [options, setOptions] = useState<FieldOption[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setOptions(carriers), 2000);
    return () => clearTimeout(timer);
  }, []);
  const loading = options.length === 0;

  return (
    <SelectField
      className="w-full max-w-xs"
      label="Transportadora"
      options={options}
      loading={loading}
      placeholder={loading ? "Carregando transportadoras…" : "Escolha a transportadora"}
    />
  );
}
`,P=d(),F=`O cliente recebe um aviso a cada troca.`,I={min:0,max:30,value:12};function L(e){return(0,P.jsx)(r,{...e,className:`w-72 max-w-full`,label:`Status do pedido`,options:l,defaultValue:`picking`,hint:F})}var R=s({name:`SelectField`,title:`Campos de escolha`,slug:`campos-de-escolha`,category:`formulario`,summary:"Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.",thumbnail:(0,P.jsx)(r,{className:`w-72`,label:`Status do pedido`,options:l,defaultValue:`picking`,hint:F}),thumbnailScale:.75,usage:{component:L,codeProps:{label:`"Status do pedido"`,options:`orderStatuses`,defaultValue:`"picking"`,hint:`"${F}"`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`},{prop:`loading`,kind:`switch`}]},api:[`SelectField`,`AutocompleteField`,`RadioField`,`CheckboxField`,`SwitchField`,`SliderField`],members:[{name:`AutocompleteField`,text:`Busca entre muitas opções enquanto digita, sem caixa nem acento. Digite “bom”.`,example:o(`campos-de-escolha-cliente`,{"convencional.tsx":g,"schema.tsx":_,"clientes.ts":v}),thumbnail:(0,P.jsx)(e,{className:`w-72`,label:`Cliente`,options:c,defaultValue:`c-104`}),thumbnailScale:.75},{name:`RadioField`,text:`Poucas opções, todas à vista, cada uma com uma linha de apoio. Uma parada de Tab; as setas trocam a marcada.`,example:o(`campos-de-escolha-forma-de-entrega`,{"convencional.tsx":w,"schema.tsx":T,"pedidos.ts":O}),thumbnail:(0,P.jsx)(n,{className:`w-72`,label:`Forma de entrega`,options:u,defaultValue:`standard`}),thumbnailScale:.6},{name:`CheckboxField`,text:"Um sim ou não que vale no envio, com a explicação ao lado. Com `options`, vira um grupo de caixas e o valor, a lista das marcadas.",example:o(`campos-de-escolha-nota-por-email`,{"convencional.tsx":E,"schema.tsx":D}),thumbnail:(0,P.jsx)(t,{className:`w-72`,label:`Enviar a nota fiscal por e-mail`,hint:`Vai para compras@bompreco.com.br.`,defaultValue:!0}),thumbnailScale:.75},{name:`SwitchField`,text:`Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva.`,example:o(`campos-de-escolha-aviso-ao-cliente`,{"convencional.tsx":f,"schema.tsx":p}),thumbnail:(0,P.jsx)(a,{className:`w-72`,label:`Avisar o cliente a cada mudança de status`,hint:`Por e-mail e WhatsApp.`,defaultValue:!0}),thumbnailScale:.75},{name:`SliderField`,text:"Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. Com `range`, dois polegares e o valor `[de, até]`.",example:o(`campos-de-escolha-desconto-maximo`,{"convencional.tsx":b,"schema.tsx":x}),thumbnail:(0,P.jsx)(`div`,{style:{"--thumb-at":`${100*(I.value-I.min)/(I.max-I.min)}%`},className:`[&_[data-slot=slider-range]]:visible! [&_[data-slot=slider-range]]:w-(--thumb-at)! [&_[data-slot=slider-thumb]]:visible! [&_[data-slot=slider-thumb]]:[--position:var(--thumb-at)]! [&_[data-slot=slider-track]]:bg-border!`,children:(0,P.jsx)(i,{className:`w-72`,label:`Desconto máximo no pedido`,min:I.min,max:I.max,defaultValue:I.value,marks:[{value:I.min,label:`0%`},{value:I.max,label:`30%`}]})}),thumbnailScale:.75}],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "select"`, com a validação do schema zod. Troque o status.',example:o(`campos-de-escolha-status-do-pedido`,{"convencional.tsx":j,"schema.tsx":M,"pedidos.ts":O})},{title:`Várias escolhas e grupos`,text:"Com `multiple`, o valor é a lista dos `value` e a lista segue aberta a cada escolha; o gatilho mostra dois rótulos e “+N”. A opção com `group` vai para o grupo dela: texto, ou `{ label, textValue }` para um cabeçalho com ícone (o `textValue` junta as opções e nomeia o grupo). Com `disabled`, a opção aparece sem poder ser escolhida.",example:o(`campos-de-escolha-produtos-do-kit`,{"produtos-do-kit.tsx":k,"pedidos.ts":O})},{title:`Marcar todas`,text:"No `CheckboxField` em grupo, `selectAll` põe a caixa mestre antes das opções: marca ou desmarca as que se escolhem, fica mista com parte marcada e mostra a contagem. `true` usa o texto do kit; um texto ou nó é o rótulo. O `onChange` recebe a lista com o tipo das `options`.",example:o(`campos-de-escolha-permissoes`,{"permissoes.tsx":m})},{title:`Opção desenhada`,text:"`renderItem(option, { selected, active, disabled })` desenha cada opção da lista: aqui, um `ListItem` com o ícone do canal e a descrição; `selected` marca a escolhida. O papel de opção, o teclado e a escolha continuam do campo. Vale no `AutocompleteField`, no `SelectField`, no `RadioField` e no `CheckboxField` (nos dois últimos, o texto ao lado do controle).",example:o(`campos-de-escolha-canais-de-venda`,{"canais-de-venda.tsx":h})},{title:`Objeto da API e motivo da opção`,text:"Com `optionLabel` e `optionValue`, o objeto da API vai em `option.item`, e o `renderItem` chega aos dados dele. A opção com `disabled` em texto mostra o motivo, legível, sob o rótulo. O `label` da opção aceita nó (ícone, selo): dê o `textValue`, que vira o nome acessível e o texto do gatilho e da busca.",example:o(`campos-de-escolha-fornecedor`,{"fornecedor.tsx":C})},{title:`Carregando as opções`,text:"Com `loading`, um traço anda pela borda enquanto as opções chegam da API; o campo segue focável. Use “Restaurar o exemplo” para carregar de novo.",example:o(`campos-de-escolha-transportadora`,{"transportadora.tsx":N})},{title:`Somente leitura`,text:"Com `readonly`, o valor fica visível e focável, sem edição: a moldura fica tracejada, a lista não abre e a chave não vira.",example:o(`campos-de-escolha-somente-leitura`,{"somente-leitura.tsx":A,"clientes.ts":v,"pedidos.ts":O})},{title:`Desabilitado, com o motivo`,text:"Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.",example:o(`campos-de-escolha-desabilitado`,{"desabilitado.tsx":y,"clientes.ts":v,"pedidos.ts":O})},{title:`Erro`,text:"`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. No `FormBuilder`, o erro sai do schema sozinho.",example:o(`campos-de-escolha-erro`,{"erro.tsx":S,"clientes.ts":v,"pedidos.ts":O})}],examples:[]},a11y:{keys:[{keys:[`↑`,`↓`],action:`Na lista aberta, anda entre as opções; no grupo de opção, troca a marcada.`},{keys:[`Enter`],action:`Escolhe a opção em destaque e fecha a lista.`},{keys:[`Espaço`],action:`Marca a caixa ou vira a chave.`},{keys:[`Esc`],action:`Fecha a lista sem trocar o valor.`},{keys:[`Tab`],action:"No `AutocompleteField` com `popupHeader` ou `popupFooter`, vai do campo às ações do painel aberto; Shift+Tab na primeira volta ao campo."},{keys:[`←`,`→`],action:`Na faixa, move o polegar um passo.`}],notes:[`Cada campo liga o rótulo, a ajuda e o erro ao controle; o erro entra na descrição acessível.`,`O grupo de opção é uma parada de Tab só; as setas andam dentro dele.`,"Com `required`, o controle leva `aria-required` e o rótulo, a marca; quem valida é o schema."]},related:[`FormBuilder`,`TextField`,`DateField`,`FileField`],whenToUse:`- Até 5 opções que cabem à vista: **RadioField**.
- Mais que isso: **SelectField**; acima de 15, ou com busca no servidor, **AutocompleteField**.
- Preferência que vale na hora: **SwitchField**; aceite que vale no envio: **CheckboxField**.
- Um número numa faixa conhecida: **SliderField**; um número exato, o **NumberField**.`});export{R as default};