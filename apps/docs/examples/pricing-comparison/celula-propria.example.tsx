import { Badge, PricingComparison } from "@geminexus/reactify";

import { plans } from "./planos";

export default function CustomCell() {
  return (
    // #region celula
    <PricingComparison
      label="Limites de cada plano"
      plans={plans.map(({ cta: _cta, description: _description, ...plan }) => plan)}
      // Recursos soltos, sem grupo.
      features={[
        { label: "Lojas", values: { essencial: "1", profissional: "3", rede: "Ilimitadas" } },
        {
          id: "api",
          label: "Acesso à API",
          hint: "Para ligar o sistema de pedidos ao seu site.",
          values: { profissional: "Em breve", rede: true },
        },
      ]}
      slots={{
        // O "Em breve" vira selo; o resto segue o desenho do kit.
        cell: ({ value }, renderDefault) =>
          value === "Em breve" ? <Badge color="warning">Em breve</Badge> : renderDefault(),
      }}
    />
    // #endregion
  );
}
