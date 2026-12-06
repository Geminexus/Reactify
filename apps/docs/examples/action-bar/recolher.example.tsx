import { ActionBar } from "@geminexus/reactify";

import { acoesDaFatura, enviarFatura } from "./acoes";

export default function CabecalhoDaFatura() {
  return (
    // A barra mede a própria largura: estreita, só a primária fica à vista e
    // o resto vai para "Mais ações". A destrutiva vai sempre para o menu.
    <ActionBar
      variant="bar"
      className="w-full"
      aria-label="Ações da fatura"
      primaryAction={enviarFatura}
      actions={acoesDaFatura}
      overflowBelow={480}
    >
      Fatura 2026-0412 · Farmácia Vida Nova
    </ActionBar>
  );
}
