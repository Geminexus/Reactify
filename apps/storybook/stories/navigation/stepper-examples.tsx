import { useState, type ReactNode } from "react";

import { RadioField } from "@geminexus/reactify/components/form/fields/radio-field";
import { TextField } from "@geminexus/reactify/components/form/fields/text-field";
import { useFormat } from "@geminexus/reactify/helpers";
import {
  Stepper,
  type StepConfig,
  type StepperLayout,
  type StepperProps,
} from "@geminexus/reactify/components/navigation/stepper/stepper";

// Exemplos das stories do Stepper em modo assistente (fora do dist): um
// checkout de pedido com painéis de verdade.

const cartItems = [
  { id: "mug", name: "Caneca esmaltada 350 ml", quantity: 2, price: 59.9 },
  { id: "towel", name: "Pano de prato de algodão (kit com 3)", quantity: 1, price: 44.9 },
  { id: "jar", name: "Pote de vidro com tampa de bambu 1 L", quantity: 1, price: 38.5 },
];

const cartTotal = cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

const paymentOptions = [
  { value: "pix", label: "Pix", description: "Aprovação na hora" },
  { value: "card", label: "Cartão de crédito", description: "Em até 3 vezes sem juros" },
  { value: "boleto", label: "Boleto", description: "Compensa em até 2 dias úteis" },
];

/** Cabeçalho do painel: o que a etapa pede e uma linha de contexto. */
function PanelHeading({ title, meta }: { title: string; meta: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title font-semibold text-foreground">{title}</h3>
      <p className="text-meta text-muted-foreground">{meta}</p>
    </div>
  );
}

function CartPanel() {
  const { formatNumber } = useFormat();
  const money = (value: number) => formatNumber("currency", value);
  return (
    <div className="flex flex-col gap-4">
      <PanelHeading
        title="Confira o carrinho"
        meta={`Pedido PED-01042 · ${cartItems.length} itens`}
      />
      <ul className="flex flex-col divide-y divide-border">
        {cartItems.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.name}
              <span className="text-muted-foreground tabular-nums"> × {item.quantity}</span>
            </span>
            <span className="shrink-0 tabular-nums">{money(item.quantity * item.price)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between text-ui font-medium">
        <span>Subtotal</span>
        <span className="tabular-nums">{money(cartTotal)}</span>
      </p>
    </div>
  );
}

function ShippingPanel({ cep, onCepChange, cepError }: ShippingFields) {
  return (
    <div className="flex flex-col gap-4">
      <PanelHeading title="Endereço de entrega" meta="Chega em 3 dias úteis pela transportadora." />
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <TextField label="Rua" defaultValue="Rua das Acácias" />
        <TextField label="Número" defaultValue="128" />
      </div>
      {onCepChange ? (
        <TextField
          label="CEP"
          value={cep ?? ""}
          onChange={(next) => onCepChange(next ?? "")}
          error={cepError}
        />
      ) : (
        <TextField label="CEP" defaultValue="01310-100" />
      )}
    </div>
  );
}

function PaymentPanel() {
  return (
    <div className="flex flex-col gap-4">
      <PanelHeading title="Forma de pagamento" meta="O valor é cobrado só quando o pedido sai." />
      <RadioField label="Pagar com" options={paymentOptions} defaultValue="pix" />
    </div>
  );
}

function ConfirmPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-2">
      <PanelHeading title="Revise e confirme" meta="Entrega em Rua das Acácias, 128 · Pix" />
      <p className="text-heading font-semibold tabular-nums">
        {formatNumber("currency", cartTotal)}
      </p>
    </div>
  );
}

interface ShippingFields {
  cep?: string;
  onCepChange?: (cep: string) => void;
  cepError?: string;
}

/** As quatro etapas do checkout, com painel; `shipping` pode receber o CEP controlado. */
export function checkoutWizardSteps(shipping: ShippingFields = {}): StepConfig[] {
  return [
    { id: "cart", title: "Carrinho", panel: <CartPanel /> },
    { id: "shipping", title: "Entrega", panel: <ShippingPanel {...shipping} /> },
    { id: "payment", title: "Pagamento", panel: <PaymentPanel /> },
    { id: "confirm", title: "Confirmação", panel: <ConfirmPanel /> },
  ];
}

/** O assistente de checkout sem estado no app, em qualquer layout. */
export function CheckoutWizard({
  layout,
  ...props
}: { layout?: StepperLayout } & Omit<StepperProps, "steps">) {
  return (
    <Stepper
      steps={checkoutWizardSteps()}
      layout={layout}
      label="Etapas do pedido"
      finishLabel="Concluir pedido"
      {...props}
    />
  );
}

/** CEP no formato 00000-000. */
const CEP = /^\d{5}-?\d{3}$/;

/**
 * Checkout que confere o CEP antes de sair da Entrega: a consulta leva 600 ms
 * (como uma chamada ao serviço de CEP) e recusa o CEP incompleto.
 */
export function ValidatedCheckout(props: Omit<StepperProps, "steps">) {
  const [cep, setCep] = useState("");
  const [cepError, setCepError] = useState<string>();
  const canAdvance = async (id: string) => {
    if (id !== "shipping") return true;
    await new Promise((resolve) => setTimeout(resolve, 600));
    const ok = CEP.test(cep);
    setCepError(ok ? undefined : "Informe o CEP com 8 dígitos, como 01310-100.");
    return ok;
  };
  return (
    <Stepper
      steps={checkoutWizardSteps({ cep, onCepChange: setCep, cepError })}
      defaultValue="shipping"
      label="Etapas do pedido"
      finishLabel="Concluir pedido"
      canAdvance={canAdvance}
      {...props}
    />
  );
}
