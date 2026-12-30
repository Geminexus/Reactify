import { CallToAction, Countdown } from "@geminexus/reactify";

import { day, hour, minute, useDeadline } from "./prazo";

export default function Promocao() {
  // No app: `to={promotion.endsAt}`.
  const endsAt = useDeadline(2 * day + 7 * hour + 42 * minute);
  return (
    <CallToAction
      eyebrow="Semana do lojista"
      title="Frete grátis em todos os pedidos"
      description="Vale para compras acima de R$ 200, até o fim da contagem."
      actions={[{ label: "Ver os produtos", href: "/produtos" }]}
    >
      <Countdown to={endsAt} aria-label="Fim da promoção" />
    </CallToAction>
  );
}
