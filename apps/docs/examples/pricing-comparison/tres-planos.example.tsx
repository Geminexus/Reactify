import { Button, PricingComparison } from "@geminexus/reactify";

import { groups, plans } from "./planos";

export default function ThreePlans() {
  return (
    // #region comparacao
    <PricingComparison
      label="Comparação dos planos"
      plans={plans.map(({ cta, ...plan }) => ({
        ...plan,
        action: (
          <Button
            variant={plan.featured ? "flat" : "outlined"}
            color="primary"
            href={`/cadastro?plano=${plan.id}`}
            block
          >
            {cta}
          </Button>
        ),
      }))}
      groups={groups}
    />
    // #endregion
  );
}
