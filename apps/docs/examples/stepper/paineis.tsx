import { RadioField, TextField, useFormat } from "@geminexus/reactify";
import type { ReactNode } from "react";

// Os painéis do checkout do pedido #4821: o carrinho, a entrega, o pagamento.
export const items = [
  { id: "caneca", name: "Caneca esmaltada 350 ml", quantity: 2, price: 59.9 },
  { id: "pano", name: "Pano de prato de algodão (kit com 3)", quantity: 1, price: 44.9 },
  { id: "pote", name: "Pote de vidro com tampa de bambu 1 L", quantity: 1, price: 38.5 },
];

export const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

/** O título do painel e uma linha de contexto. */
export function PanelHeader({ title, detail }: { title: string; detail: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title">{title}</h3>
      <p className="text-meta text-muted-foreground">{detail}</p>
    </div>
  );
}

export function CartPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Confira o carrinho" detail={`Pedido #4821 · ${items.length} itens`} />
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.name}
              <span className="tabular-nums text-muted-foreground"> × {item.quantity}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantity * item.price)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaymentPanel() {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Forma de pagamento" detail="O valor é cobrado quando o pedido sai." />
      <RadioField
        label="Pagar com"
        defaultValue="pix"
        options={[
          { value: "pix", label: "Pix", description: "Aprovação na hora" },
          { value: "cartao", label: "Cartão de crédito", description: "Em até 3 vezes" },
          { value: "boleto", label: "Boleto", description: "Compensa em até 2 dias úteis" },
        ]}
      />
    </div>
  );
}

/** O CEP no formato 00000-000. */
export const POSTAL_CODE = /^\d{5}-?\d{3}$/;

export function ShippingPanel({
  postalCode,
  onPostalCodeChange,
  error,
}: {
  postalCode: string;
  onPostalCodeChange: (postalCode: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <PanelHeader title="Endereço de entrega" detail="Chega em 3 dias úteis pela Rota Sul." />
      <TextField label="Rua e número" defaultValue="Rua das Acácias, 128" />
      <TextField
        label="CEP"
        placeholder="01310-100"
        value={postalCode}
        onChange={(value) => onPostalCodeChange(value ?? "")}
        error={error}
      />
    </div>
  );
}
