import { Markdown } from "@geminexus/reactify";

const note = `O [pedido 2026-0457](/pedidos/2026-0457) segue com a fatura [FT-2026-1187](/faturas/FT-2026-1187).

Acompanhe a entrega no [site da transportadora](https://rastreio.example.com/BR8812345) com o código **BR8812345**.`;

export default function DeliveryNote() {
  return (
    // O relativo vai pelo `linkRenderer` do app; o externo abre em nova aba.
    <Markdown className="w-full max-w-xl">{note}</Markdown>
  );
}
