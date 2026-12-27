import { CallToAction } from "@geminexus/reactify";

import { MonthPanel } from "./painel";

export default function SplitCall() {
  return (
    // Com `media`, o texto e as ações ficam de um lado e a peça, do outro.
    <CallToAction
      layout="split"
      eyebrow="Financeiro"
      title="O fechamento do mês em uma tarde"
      description="As faturas se conciliam sozinhas com os pedidos: você só confere as exceções."
      actions={[
        { label: "Experimentar", href: "/cadastro" },
        { label: "Como funciona", href: "/recursos/faturas" },
      ]}
      media={<MonthPanel />}
    />
  );
}
