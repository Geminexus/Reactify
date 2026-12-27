import { Button, ButtonToggle, Grid, PricingCard, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { plans } from "./planos";

const billing = [
  { value: "monthly", label: "Mensal" },
  { value: "yearly", label: "Anual (até 23% a menos)" },
];

export default function MonthlyOrYearly() {
  const [cycle, setCycle] = useState("yearly");
  const yearly = cycle === "yearly";
  return (
    <Stack gap="lg" className="w-full items-center">
      <ButtonToggle
        label="Ciclo de cobrança"
        items={billing}
        value={[cycle]}
        onValueChange={([next]) => next !== undefined && setCycle(next)}
        mandatory
      />
      <Grid minItemWidth={16} maxColumns={3} className="w-full">
        {plans.map((plan) => (
          // #region anual
          <PricingCard
            key={plan.id}
            name={plan.name}
            description={plan.description}
            price={yearly ? plan.yearly : plan.monthly}
            previousPrice={yearly ? plan.monthly : undefined}
            period="/mês"
            featured={plan.featured}
            features={plan.features}
            footnote={
              yearly ? "Cobrado uma vez por ano." : "Cobrado todo mês. Cancele quando quiser."
            }
            action={
              <Button
                variant={plan.featured ? "flat" : "outlined"}
                color="primary"
                href={`/cadastro?plano=${plan.id}&ciclo=${cycle}`}
                block
              >
                {plan.cta}
              </Button>
            }
          />
          // #endregion
        ))}
      </Grid>
    </Stack>
  );
}
