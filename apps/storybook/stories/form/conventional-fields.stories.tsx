import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { AutocompleteField } from "@geminexus/reactify/components/form/fields/autocomplete-field";
import { CheckboxField } from "@geminexus/reactify/components/form/fields/checkbox-field";
import { CurrencyField } from "@geminexus/reactify/components/form/fields/currency-field";
import { DateField } from "@geminexus/reactify/components/form/fields/date-field";
import { FileField } from "@geminexus/reactify/components/form/fields/file-field";
import type {
  DateRangeValue,
  FileFieldItem,
} from "@geminexus/reactify/components/form/field-types";
import { NumberField } from "@geminexus/reactify/components/form/fields/number-field";
import { OtpField } from "@geminexus/reactify/components/form/fields/otp-field";
import { RadioField } from "@geminexus/reactify/components/form/fields/radio-field";
import { SecretField } from "@geminexus/reactify/components/form/fields/secret-field";
import { SelectField } from "@geminexus/reactify/components/form/fields/select-field";
import { SliderField } from "@geminexus/reactify/components/form/fields/slider-field";
import { SwitchField } from "@geminexus/reactify/components/form/fields/switch-field";
import { TextareaField } from "@geminexus/reactify/components/form/fields/textarea-field";
import { TextField } from "@geminexus/reactify/components/form/fields/text-field";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos convencionais",
  component: TextField,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "Os campos do formulário como componentes soltos, para usar sem o `FormBuilder`: `TextField`, `TextareaField`, `NumberField`, `CurrencyField`, `OtpField`, `SecretField`, `SelectField`, `AutocompleteField`, `RadioField`, `CheckboxField`, `SwitchField`, `SliderField`, `DateField` e `FileField`. O desenho é o mesmo do campo do formulário.",
          "",
          "**Quando usar**",
          "",
          "- Um campo ou dois fora de um formulário (filtros, busca, preferências).",
          "- Formulário já escrito com react-hook-form, no `Controller` (`{...field}`).",
          "",
          "**Quando não usar**",
          "",
          "- Formulário inteiro com validação, seções e envio: use o `FormBuilder`.",
          "",
          "Controlado é ter a prop `value`; sem ela, o campo guarda o valor e parte do `defaultValue`. O `onChange` recebe o valor, não o evento.",
        ].join("\n"),
      },
    },
  },
});

const statusOptions = [
  { value: "open", label: "Aberto" },
  { value: "paid", label: "Pago" },
  { value: "late", label: "Atrasado" },
];

const customerOptions = [
  { value: "c1", label: "Padaria Estrela" },
  { value: "c2", label: "Mercado Boa Safra" },
  { value: "c3", label: "Oficina do Bairro" },
  { value: "c4", label: "Livraria Horizonte" },
];

const channelOptions = [
  { value: "web", label: "Loja virtual" },
  { value: "store", label: "Balcão" },
  { value: "phone", label: "Telefone" },
];

function Summary({ value }: { value: unknown }) {
  return (
    <pre
      aria-label="Resumo do valor"
      className="bg-muted text-body-sm overflow-auto rounded-md p-3 tabular-nums"
    >
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

function CustomerForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [limit, setLimit] = useState<number | undefined>(2500);
  const [quantity, setQuantity] = useState<number | undefined>(1);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <TextField label="Nome" placeholder="Nome do cliente" value={name} onChange={setName} />
        <TextField
          label="E-mail"
          placeholder="contato@empresa.com"
          value={email}
          onChange={setEmail}
        />
        <TextareaField
          label="Observações"
          hint="Prazos combinados, restrições de entrega."
          value={notes}
          onChange={setNotes}
        />
        <CurrencyField label="Limite de crédito" value={limit} onChange={setLimit} />
        <NumberField
          label="Pedidos em aberto"
          min={0}
          max={20}
          value={quantity}
          onChange={setQuantity}
        />
        <OtpField label="Código de verificação" length={6} value={code} onChange={setCode} />
        <SecretField label="Senha de acesso" revealable value={password} onChange={setPassword} />
      </div>
      <Summary value={{ name, email, notes, limit, quantity, code, password }} />
    </div>
  );
}

export const Cadastro = meta.story({
  name: "Cadastro",
  render: () => <CustomerForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Nome"), "Ana Souza");
    await expect(canvas.getByLabelText("Resumo do valor")).toHaveTextContent('"name": "Ana Souza"');
  },
  parameters: {
    docs: {
      description: {
        story:
          "Campos controlados com o estado do próprio componente, sem `FormBuilder`; o resumo ao lado mostra o valor que cada `onChange` entrega.",
      },
    },
  },
});

function OrderFilters() {
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [customer, setCustomer] = useState<string | undefined>(undefined);
  const [channel, setChannel] = useState<string | undefined>("web");
  const [urgent, setUrgent] = useState(false);
  const [withInvoice, setWithInvoice] = useState(true);
  const [range, setRange] = useState<[number, number] | undefined>([200, 800]);

  return (
    <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <SelectField label="Situação" options={statusOptions} value={status} onChange={setStatus} />
        <AutocompleteField
          label="Cliente"
          options={customerOptions}
          value={customer}
          onChange={setCustomer}
        />
        <RadioField label="Canal" options={channelOptions} value={channel} onChange={setChannel} />
        <SwitchField label="Só urgentes" value={urgent} onChange={setUrgent} />
        <CheckboxField label="Com nota" value={withInvoice} onChange={setWithInvoice} />
        <SliderField
          label="Faixa de valor"
          range
          min={0}
          max={1000}
          step={50}
          value={range}
          onChange={setRange}
        />
      </div>
      <Summary value={{ status, customer, channel, urgent, withInvoice, range }} />
    </div>
  );
}

export const Filtros = meta.story({
  name: "Filtros",
  render: () => <OrderFilters />,
  parameters: {
    docs: {
      description: {
        story:
          "Filtros de pedidos: escolha, busca, opção única, liga e desliga, sim ou não e faixa de valor com dois polegares (`range`).",
      },
    },
  },
});

function CustomerPicker() {
  const [customers, setCustomers] = useState<string[]>(["c1"]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <AutocompleteField
        label="Clientes"
        multiple
        options={customerOptions}
        value={customers}
        onChange={setCustomers}
      />
      <Summary value={{ customers }} />
    </div>
  );
}

export const VariosClientes = meta.story({
  name: "Autocomplete com vários",
  render: () => <CustomerPicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Resumo do valor")).toHaveTextContent('"c1"');
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com `multiple`, o valor é a lista dos `value` (`string[]`) e o `onChange` recebe a lista.",
      },
    },
  },
});

// Envio simulado: avança o progresso em passos e termina sem rede.
function sendInvoice(_file: File, onProgress: (ratio: number) => void) {
  return new Promise<void>((resolve) => {
    let ratio = 0;
    const timer = setInterval(() => {
      ratio += 0.25;
      onProgress(Math.min(ratio, 1));
      if (ratio >= 1) {
        clearInterval(timer);
        resolve();
      }
    }, 300);
  });
}

function DeliverySchedule() {
  const [delivery, setDelivery] = useState<Date | undefined>(undefined);
  const [pickup, setPickup] = useState<DateRangeValue | undefined>(undefined);
  const [invoices, setInvoices] = useState<FileFieldItem[]>([]);
  const today = new Date();

  return (
    <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <DateField label="Entrega" min={today} clearable value={delivery} onChange={setDelivery} />
        <DateField
          label="Janela de coleta"
          hint="Escolha o primeiro e o último dia no calendário."
          range
          min={today}
          clearable
          value={pickup}
          onChange={setPickup}
        />
        <FileField
          label="Nota fiscal"
          hint="PDF de até 2 MB."
          accept=".pdf"
          maxSize={2_000_000}
          multiple
          upload={sendInvoice}
          value={invoices}
          onChange={setInvoices}
        />
      </div>
      <Summary
        value={{
          delivery: delivery?.toLocaleDateString("pt-BR"),
          pickup: pickup && [
            pickup.from.toLocaleDateString("pt-BR"),
            pickup.to.toLocaleDateString("pt-BR"),
          ],
          invoices: invoices.map((file) => file.name),
        }}
      />
    </div>
  );
}

export const AgendamentoEAnexo = meta.story({
  name: "Agendamento e anexo",
  render: () => <DeliverySchedule />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Entrega" }), "15032099");
    await expect(canvas.getByLabelText("Resumo do valor")).toHaveTextContent("15/03/2099");
  },
  parameters: {
    docs: {
      description: {
        story:
          "Agendamento de entrega (data e intervalo no calendário) e anexo da nota fiscal com envio simulado: a barra avança e o arquivo fica concluído.",
      },
    },
  },
});

export const NaoControlado = meta.story({
  name: "Não controlado",
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TextField label="Produto" defaultValue="Caixa de papelão 40 cm" />
      <SwitchField label="Entrega expressa" defaultValue />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Sem `value`, o campo guarda o valor e parte do `defaultValue`; o `onChange` ainda avisa a cada mudança.",
      },
    },
  },
});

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
      <TextField label="Cliente" defaultValue="Padaria Estrela" disabled />
      <TextField label="Pedido" defaultValue="PED-1042" readonly />
    </div>
  ),
});
