import { Button, Grid, PricingCard } from "@geminexus/reactify";

import { plans } from "./planos";

export default function Plans() {
  return (
    // #region planos
    <Grid minItemWidth={16} maxColumns={3} className="w-full">
      {plans.map((plan) => (
        <PricingCard
          key={plan.id}
          name={plan.name}
          description={plan.description}
          price={plan.monthly}
          period="/mês"
          features={plan.features}
          featured={plan.featured}
          action={
            <Button
              variant={plan.featured ? "flat" : "outlined"}
              color="primary"
              href={`/cadastro?plano=${plan.id}`}
              block
            >
              {plan.cta}
            </Button>
          }
        />
      ))}
    </Grid>
    // #endregion
  );
}
