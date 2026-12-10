import { fn } from "storybook/test";

import { SelectField } from "@geminexus/reactify/components/form/fields/select-field";
import { SwitchField } from "@geminexus/reactify/components/form/fields/switch-field";
import { TextField } from "@geminexus/reactify/components/form/fields/text-field";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos convencionais",
  component: TextField,
  args: {
    label: "Razão social",
    defaultValue: "Mercado Bom Preço Ltda.",
    hint: "Como está no cartão do CNPJ.",
    variant: "outlined",
    density: "default",
    clearable: false,
    required: false,
    readonly: false,
    disabled: false,
    loading: false,
    error: "",
    onChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "Rótulo do campo." },
    defaultValue: { control: "text", description: "Valor inicial, no modo não controlado." },
    hint: {
      control: "text",
      description: "Ajuda sob o campo; no desabilitado, diga aqui o motivo.",
    },
    variant: {
      control: "inline-radio",
      options: ["outlined", "filled", "underlined"],
      description: "Estilo da moldura.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura da moldura.",
      table: { defaultValue: { summary: "default" } },
    },
    clearable: { control: "boolean", description: "Botão de limpar quando há valor." },
    required: { control: "boolean", description: "Marca do rótulo e `aria-required`." },
    readonly: { control: "boolean", description: "Valor à vista e focável, sem edição." },
    disabled: { control: "boolean", description: "Esmaece e tira do Tab." },
    loading: { control: "boolean", description: "Traço na borda e `aria-busy`." },
    error: { control: "text", description: "Erro à vista; vazio conta como sem erro." },
    onChange: { action: "onChange", description: "Recebe o valor, nunca o evento." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Os campos do formulário soltos, sem o `FormBuilder`: `value` ou `defaultValue` e `onChange(valor)`.",
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => (
    <div className="w-full max-w-sm">
      <TextField {...args} />
    </div>
  ),
});

const statusOptions = [
  { value: "open", label: "Aberto" },
  { value: "paid", label: "Pago" },
  { value: "late", label: "Atrasado" },
];

export const Estados = meta.story({
  name: "Erro, desabilitado e só leitura",
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TextField
        label="E-mail"
        defaultValue="contato@"
        error="Informe um e-mail válido."
        required
      />
      <TextField
        label="Cliente"
        defaultValue="Padaria Estrela"
        disabled
        hint="O pedido já foi faturado: o cliente não muda."
      />
      <SelectField
        label="Situação da fatura"
        options={statusOptions}
        defaultValue="paid"
        disabled
        hint="Muda sozinha quando o banco confirma o pagamento."
      />
      <SwitchField
        label="Entrega expressa"
        defaultValue
        disabled
        hint="A transportadora não atende o CEP de entrega."
      />
      <TextField label="Pedido" defaultValue="PED-1042" readonly />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "Erro, desabilitado com o motivo na ajuda e só leitura.",
      },
    },
  },
});
