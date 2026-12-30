import{t as e}from"./autocomplete-field-U6jMN42I.js";import{t}from"./checkbox-field-D3H8BZq7.js";import{t as n}from"./color-field-COhZOvrU.js";import{t as r}from"./radio-field-DnZhNgpm.js";import{t as i}from"./select-field-TdCdTU3z.js";import{t as a}from"./slider-field-BM6VGMiH.js";import{t as o}from"./switch-field-C0oXluRY.js";import{r as s,t as c}from"./define-C6gg7Qwt.js";import{t as l}from"./clientes-DhZ4SNmY.js";import{n as u,t as d}from"./pedidos-BEJvF1HE.js";import{Nn as f}from"./base-ui-DhyQ_J3G.js";var p=`import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Chip,
  ColorField,
  colorContrast,
  Progress,
  type KitColor,
} from "@geminexus/reactify";

const suggestions = [
  { value: "#1D4ED8", label: "Azul" },
  { value: "#0F766E", label: "Verde-petróleo" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#FDE047", label: "Amarelo claro" },
];

export default function Appearance() {
  const [brand, setBrand] = useState<string | undefined>("#0F766E");
  // Só uma cor de verdade vai à prévia: o texto em edição que ainda não é cor
  // mantém a anterior.
  const valid = brand !== undefined && /^#[0-9A-F]{6}$/.test(brand);
  const [shown, setShown] = useState<KitColor>("#0F766E");
  if (valid && brand !== shown) setShown(brand as KitColor);
  // O contraste da cor com o branco, para avisar antes de salvar.
  const contrast = colorContrast(shown, "#FFFFFF") ?? 1;

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ColorField
        label="Cor da marca"
        value={brand}
        onChange={setBrand}
        swatches={suggestions}
        hint="Vale nos botões, nos selos e nas barras de progresso."
      />
      {contrast < 3 && (
        <Alert tone="warning" title="Cor clara demais para ícones e fios">
          O contraste com o branco é de {contrast.toFixed(1)}:1; abaixo de 3:1, a cor some sobre o
          fundo claro.
        </Alert>
      )}
      {/* As peças aceitam a cor livre em \`color\`: a prévia muda na hora. */}
      <Card title="Prévia" subtitle="Como a cor aparece no app">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="flat" color={shown}>
              Novo pedido
            </Button>
            <Button variant="outlined" color={shown}>
              Exportar
            </Button>
            <Chip variant="tonal" color={shown}>
              Em separação
            </Chip>
          </div>
          <Progress label="Pedidos despachados hoje" value={64} color={shown} />
        </div>
      </Card>
    </div>
  );
}
`,m=`import { SwitchField, toast } from "@geminexus/reactify";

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
`,h=`import { useState } from "react";
import { ColorField } from "@geminexus/reactify";

export default function HighlightColor() {
  const [color, setColor] = useState<string | undefined>("rgb(245 158 11 / 0.35)");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Cor do destaque"
        // Com \`alpha\`, o painel ganha o trilho de opacidade; \`format\` muda a
        // notação do valor (a digitação aceita as três).
        alpha
        format="rgb"
        value={color}
        onChange={setColor}
        hint="O marca-texto sobre o trecho encontrado na busca."
      />
      <p className="m-0 text-body text-foreground">
        Pedido 4F2A9C:{" "}
        <mark
          className="rounded-sm bg-transparent px-1 text-foreground"
          style={{ backgroundColor: color }}
        >
          café torrado e moído
        </mark>
        , 12 pacotes.
      </p>
    </div>
  );
}
`,g=`import { useState } from "react";
import { ColorField } from "@geminexus/reactify";

// A paleta sugerida: cada cor com o nome que o leitor de tela diz.
const brandColors = [
  { value: "#1D4ED8", label: "Azul" },
  { value: "#0F766E", label: "Verde-petróleo" },
  { value: "#16A34A", label: "Verde" },
  { value: "#F59E0B", label: "Âmbar" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#DC2626", label: "Vermelho" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#334155", label: "Grafite" },
];

export default function BrandColor() {
  // O \`onChange\` recebe o texto da cor (\`"#1D4ED8"\`) e \`undefined\` ao limpar.
  const [color, setColor] = useState<string | undefined>("#1D4ED8");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Cor da marca"
        value={color}
        onChange={setColor}
        swatches={brandColors}
        clearable
        hint="Digite em hex, rgb() ou hsl(), ou escolha no painel."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{color ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,_=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "Dê um nome à etiqueta."),
  // O campo entrega a cor em hex maiúsculo; texto que não é cor chega como foi
  // digitado, e a regra o recusa.
  color: z
    .string({ error: "Escolha a cor da etiqueta." })
    .regex(/^#[0-9A-F]{6}$/, "Use uma cor em hex, como #1D4ED8."),
});

export default function OrderLabelForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ name: "Entrega expressa", color: "#EA580C" }}
      fields={[
        { name: "name", type: "text", label: "Nome da etiqueta" },
        {
          name: "color",
          type: "color",
          label: "Cor da etiqueta",
          swatches: ["#1D4ED8", "#16A34A", "#F59E0B", "#EA580C", "#DC2626", "#9333EA"],
        },
      ]}
      submitLabel="Salvar etiqueta"
      onSubmit={(values) => {
        toast.success(\`Etiqueta "\${values.name}" salva em \${values.color}\`);
      }}
    />
  );
}
`,v=`import { useState } from "react";
import { Chip, ColorField } from "@geminexus/reactify";

// Os tons do kit, pelo nome: o valor do campo é o próprio nome do tom.
const tones = [
  { value: "primary", label: "Marca" },
  { value: "info", label: "Informação" },
  { value: "success", label: "Sucesso" },
  { value: "warning", label: "Atenção" },
  { value: "danger", label: "Perigo" },
  { value: "neutral", label: "Neutro" },
] as const;

type Tone = (typeof tones)[number]["value"];

export default function StampTone() {
  const [tone, setTone] = useState<Tone>("success");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Tom do selo"
        // Só a paleta: o painel não traz a área livre, e o valor é sempre
        // uma das cores dela, como foi escrita.
        swatchesOnly
        swatches={tones}
        value={tone}
        onChange={(value) => setTone((value as Tone | undefined) ?? "neutral")}
        hint="A cor acompanha o tema do app."
      />
      <div>
        <Chip variant="tonal" color={tone}>
          Pedido conferido
        </Chip>
      </div>
    </div>
  );
}
`,y=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,b=`import { useState } from "react";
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
`,x=`import type { ReactNode } from "react";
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
`,S=`import { useState } from "react";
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
`,C=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,w=`import type { FieldOption } from "@geminexus/reactify";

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
`,T=`import {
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
`,E=`import { useState } from "react";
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
`,D=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,O=`import {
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
`,k=`import { ListItem, RadioField, SelectField } from "@geminexus/reactify";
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
`,A=`import { useState } from "react";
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
`,j=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,M=`import { useState } from "react";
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
`,N=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,P=`import type { FieldOption } from "@geminexus/reactify";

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
`,F=`import type { ReactNode } from "react";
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
`,I=`import {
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
`,L=`import { SelectField, toast } from "@geminexus/reactify";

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
`,R=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,z=`import { useEffect, useState } from "react";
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
`,B=f(),V=`O cliente recebe um aviso a cada troca.`,H={min:0,max:30,value:12};function U(e){return(0,B.jsx)(i,{...e,className:`w-72 max-w-full`,label:`Status do pedido`,options:u,defaultValue:`picking`,hint:V})}var W=c({name:`SelectField`,title:`Campos de escolha`,slug:`campos-de-escolha`,category:`formulario`,summary:"Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.",thumbnail:(0,B.jsx)(i,{className:`w-72`,label:`Status do pedido`,options:u,defaultValue:`picking`,hint:V}),thumbnailScale:.75,usage:{component:U,codeProps:{label:`"Status do pedido"`,options:`orderStatuses`,defaultValue:`"picking"`,hint:`"${V}"`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`},{prop:`loading`,kind:`switch`}]},api:[`SelectField`,`AutocompleteField`,`RadioField`,`CheckboxField`,`SwitchField`,`SliderField`,`ColorField`],members:[{name:`AutocompleteField`,text:`Busca entre muitas opções enquanto digita, sem caixa nem acento. Digite “bom”.`,example:s(`campos-de-escolha-cliente`,{"convencional.tsx":S,"schema.tsx":C,"clientes.ts":w}),thumbnail:(0,B.jsx)(e,{className:`w-72`,label:`Cliente`,options:l,defaultValue:`c-104`}),thumbnailScale:.75},{name:`RadioField`,text:`Poucas opções, todas à vista, cada uma com uma linha de apoio. Uma parada de Tab; as setas trocam a marcada.`,example:s(`campos-de-escolha-forma-de-entrega`,{"convencional.tsx":A,"schema.tsx":j,"pedidos.ts":P}),thumbnail:(0,B.jsx)(r,{className:`w-72`,label:`Forma de entrega`,options:d,defaultValue:`standard`}),thumbnailScale:.6},{name:`CheckboxField`,text:"Um sim ou não que vale no envio, com a explicação ao lado. Com `options`, vira um grupo de caixas e o valor, a lista das marcadas.",example:s(`campos-de-escolha-nota-por-email`,{"convencional.tsx":M,"schema.tsx":N}),thumbnail:(0,B.jsx)(t,{className:`w-72`,label:`Enviar a nota fiscal por e-mail`,hint:`Vai para compras@bompreco.com.br.`,defaultValue:!0}),thumbnailScale:.75},{name:`SwitchField`,text:`Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva.`,example:s(`campos-de-escolha-aviso-ao-cliente`,{"convencional.tsx":m,"schema.tsx":y}),thumbnail:(0,B.jsx)(o,{className:`w-72`,label:`Avisar o cliente a cada mudança de status`,hint:`Por e-mail e WhatsApp.`,defaultValue:!0}),thumbnailScale:.75},{name:`SliderField`,text:"Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. Com `range`, dois polegares e o valor `[de, até]`.",example:s(`campos-de-escolha-desconto-maximo`,{"convencional.tsx":E,"schema.tsx":D}),thumbnail:(0,B.jsx)(`div`,{style:{"--thumb-at":`${100*(H.value-H.min)/(H.max-H.min)}%`},className:`[&_[data-slot=slider-range]]:visible! [&_[data-slot=slider-range]]:w-(--thumb-at)! [&_[data-slot=slider-thumb]]:visible! [&_[data-slot=slider-thumb]]:[--position:var(--thumb-at)]! [&_[data-slot=slider-track]]:bg-border!`,children:(0,B.jsx)(a,{className:`w-72`,label:`Desconto máximo no pedido`,min:H.min,max:H.max,defaultValue:H.value,marks:[{value:H.min,label:`0%`},{value:H.max,label:`30%`}]})}),thumbnailScale:.75},{name:`ColorField`,text:'Uma cor: digitada em hex, `rgb()` ou `hsl()`, ou escolhida no painel que a amostra abre, com a área de saturação e brilho, o trilho de matiz e a paleta. O valor é o texto da cor (`"#1D4ED8"`); sem cor, `undefined`.',example:s(`campos-de-escolha-cor-da-marca`,{"convencional.tsx":g,"schema.tsx":_}),thumbnail:(0,B.jsx)(n,{className:`w-72`,label:`Cor da marca`,defaultValue:`#1D4ED8`,swatches:[`#1D4ED8`,`#F59E0B`]}),thumbnailScale:.75}],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "select"`, com a validação do schema zod. Troque o status.',example:s(`campos-de-escolha-status-do-pedido`,{"convencional.tsx":L,"schema.tsx":R,"pedidos.ts":P})},{title:`Várias escolhas e grupos`,text:"Com `multiple`, o valor é a lista dos `value` e a lista segue aberta a cada escolha; o gatilho mostra dois rótulos e “+N”. A opção com `group` vai para o grupo dela: texto, ou `{ label, textValue }` para um cabeçalho com ícone (o `textValue` junta as opções e nomeia o grupo). Com `disabled`, a opção aparece sem poder ser escolhida.",example:s(`campos-de-escolha-produtos-do-kit`,{"produtos-do-kit.tsx":F,"pedidos.ts":P})},{title:`Marcar todas`,text:"No `CheckboxField` em grupo, `selectAll` põe a caixa mestre antes das opções: marca ou desmarca as que se escolhem, fica mista com parte marcada e mostra a contagem. `true` usa o texto do kit; um texto ou nó é o rótulo. O `onChange` recebe a lista com o tipo das `options`.",example:s(`campos-de-escolha-permissoes`,{"permissoes.tsx":b})},{title:`Opção desenhada`,text:"`renderItem(option, { selected, active, disabled })` desenha cada opção da lista: aqui, um `ListItem` com o ícone do canal e a descrição; `selected` marca a escolhida. O papel de opção, o teclado e a escolha continuam do campo. Vale no `AutocompleteField`, no `SelectField`, no `RadioField` e no `CheckboxField` (nos dois últimos, o texto ao lado do controle).",example:s(`campos-de-escolha-canais-de-venda`,{"canais-de-venda.tsx":x})},{title:`Objeto da API e motivo da opção`,text:"Com `optionLabel` e `optionValue`, o objeto da API vai em `option.item`, e o `renderItem` chega aos dados dele. A opção com `disabled` em texto mostra o motivo, legível, sob o rótulo. O `label` da opção aceita nó (ícone, selo): dê o `textValue`, que vira o nome acessível e o texto do gatilho e da busca.",example:s(`campos-de-escolha-fornecedor`,{"fornecedor.tsx":k})},{title:`Carregando as opções`,text:"Com `loading`, um traço anda pela borda enquanto as opções chegam da API; o campo segue focável. Use “Restaurar o exemplo” para carregar de novo.",example:s(`campos-de-escolha-transportadora`,{"transportadora.tsx":z})},{title:`Somente leitura`,text:"Com `readonly`, o valor fica visível e focável, sem edição: a moldura fica tracejada, a lista não abre e a chave não vira.",example:s(`campos-de-escolha-somente-leitura`,{"somente-leitura.tsx":I,"clientes.ts":w,"pedidos.ts":P})},{title:`Desabilitado, com o motivo`,text:"Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.",example:s(`campos-de-escolha-desabilitado`,{"desabilitado.tsx":T,"clientes.ts":w,"pedidos.ts":P})},{title:`Cor: só a paleta`,text:'`swatches` é a paleta sugerida do painel: cada cor é o texto dela ou `{ value, label }`, com o nome que o leitor de tela diz. Com `swatchesOnly`, o painel traz só a paleta, o valor é sempre uma das cores dela, como foi escrita, e o texto de fora é recusado. A cor pode ser um tom do kit pelo nome (`"primary"`, `"success"`): o valor continua sendo o nome do tom e acompanha o tema.',example:s(`campos-de-escolha-tom-do-selo`,{"tom-do-selo.tsx":v})},{title:`Cor: transparência e notação`,text:"`alpha` acrescenta o trilho de opacidade, e o valor leva a transparência quando ela é menor que 100%. `format` escolhe a notação do valor: `hex` (o padrão), `rgb` ou `hsl`; a digitação aceita as três e converte ao sair. Onde o navegador oferece, o conta-gotas pega uma cor de qualquer ponto da tela (`eyeDropper={false}` o tira).",example:s(`campos-de-escolha-cor-com-transparencia`,{"cor-com-transparencia.tsx":h})},{title:`Erro`,text:"`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. No `FormBuilder`, o erro sai do schema sozinho.",example:s(`campos-de-escolha-erro`,{"erro.tsx":O,"clientes.ts":w,"pedidos.ts":P})}],examples:[{title:`Tela de aparência`,text:"A cor escolhida vai direto às peças, que aceitam uma cor livre em `color`: a prévia muda enquanto a pessoa arrasta. O `colorContrast` (de `helpers`, com o `parseColor` e o `formatColor`) mede o contraste com o branco e avisa quando a cor é clara demais. Escolha o amarelo claro.",example:s(`campos-de-escolha-aparencia`,{"aparencia.tsx":p})}]},a11y:{keys:[{keys:[`↑`,`↓`],action:`Na lista aberta, anda entre as opções; no grupo de opção, troca a marcada.`},{keys:[`Enter`],action:`Escolhe a opção em destaque e fecha a lista.`},{keys:[`Espaço`],action:`Marca a caixa ou vira a chave.`},{keys:[`Esc`],action:`Fecha a lista sem trocar o valor.`},{keys:[`Tab`],action:"No `AutocompleteField` com `popupHeader` ou `popupFooter`, vai do campo às ações do painel aberto; Shift+Tab na primeira volta ao campo."},{keys:[`←`,`→`],action:`Na faixa, move o polegar um passo.`},{keys:[`←`,`→`,`↑`,`↓`],action:`No painel de cor, movem a saturação e o brilho na área, e o matiz ou a opacidade nos trilhos; com Shift, dez vezes mais. Na paleta, andam entre as cores.`},{keys:[`Alt`,`↓`],action:`No campo de cor, abre o painel.`}],notes:[`Cada campo liga o rótulo, a ajuda e o erro ao controle; o erro entra na descrição acessível.`,`O grupo de opção é uma parada de Tab só; as setas andam dentro dele.`,"Com `required`, o controle leva `aria-required` e o rótulo, a marca; quem valida é o schema.","No campo de cor, a área e os trilhos são `slider` com o valor lido em texto (“Saturação 75%, brilho 85%”); os marcadores têm fio e anel que aparecem sobre qualquer cor, e a cor escolhida na paleta leva o ✓."]},related:[`FormBuilder`,`TextField`,`DateField`,`FileField`],whenToUse:`- Até 5 opções que cabem à vista: **RadioField**.
- Mais que isso: **SelectField**; acima de 15, ou com busca no servidor, **AutocompleteField**.
- Preferência que vale na hora: **SwitchField**; aceite que vale no envio: **CheckboxField**.
- Um número numa faixa conhecida: **SliderField**; um número exato, o **NumberField**.
- Uma cor, livre ou de uma paleta: **ColorField**.`});export{W as default};