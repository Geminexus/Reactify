import { RadioField, TextField, useFormat } from "@geminexus/reactify";
import type { ReactNode } from "react";

// Os painéis do checkout do pedido #4821: o carrinho, a entrega, o pagamento.
export const itens = [
  { id: "caneca", nome: "Caneca esmaltada 350 ml", quantidade: 2, preco: 59.9 },
  { id: "pano", nome: "Pano de prato de algodão (kit com 3)", quantidade: 1, preco: 44.9 },
  { id: "pote", nome: "Pote de vidro com tampa de bambu 1 L", quantidade: 1, preco: 38.5 },
];

export const total = itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);

/** O título do painel e uma linha de contexto. */
export function Cabecalho({ titulo, detalhe }: { titulo: string; detalhe: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="text-title">{titulo}</h3>
      <p className="text-meta text-muted-foreground">{detalhe}</p>
    </div>
  );
}

export function Carrinho() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-col gap-3">
      <Cabecalho titulo="Confira o carrinho" detalhe={`Pedido #4821 · ${itens.length} itens`} />
      <ul className="flex flex-col divide-y divide-border">
        {itens.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-4 py-2 text-ui">
            <span className="min-w-0">
              {item.nome}
              <span className="tabular-nums text-muted-foreground"> × {item.quantidade}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantidade * item.preco)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Pagamento() {
  return (
    <div className="flex flex-col gap-3">
      <Cabecalho titulo="Forma de pagamento" detalhe="O valor é cobrado quando o pedido sai." />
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
export const CEP = /^\d{5}-?\d{3}$/;

export function Entrega({
  cep,
  onCepChange,
  erro,
}: {
  cep: string;
  onCepChange: (cep: string) => void;
  erro?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Cabecalho titulo="Endereço de entrega" detalhe="Chega em 3 dias úteis pela Rota Sul." />
      <TextField label="Rua e número" defaultValue="Rua das Acácias, 128" />
      <TextField
        label="CEP"
        placeholder="01310-100"
        value={cep}
        onChange={(valor) => onCepChange(valor ?? "")}
        error={erro}
      />
    </div>
  );
}
