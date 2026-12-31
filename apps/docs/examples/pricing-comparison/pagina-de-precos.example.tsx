import { Button, Grid, PricingCard, PricingComparison, Section } from "@geminexus/reactify";

import { groups, plans } from "./planos";

export default function PricingPage() {
  return (
    <div className="flex w-full flex-col">
      {/* #region pagina */}
      <Section align="center" eyebrow="Planos" title="Um plano para cada tamanho de loja">
        <Grid minItemWidth={16} maxColumns={3}>
          {plans.map(({ id, cta, ...plan }) => (
            <PricingCard
              key={id}
              {...plan}
              action={
                <Button
                  variant={plan.featured ? "flat" : "outlined"}
                  color="primary"
                  href={`/cadastro?plano=${id}`}
                  block
                >
                  {cta}
                </Button>
              }
            />
          ))}
        </Grid>
      </Section>
      <Section title="Compare os planos" description="O que cada um inclui, linha a linha.">
        {/* Os cartões já trazem o botão: a tabela fica só com o nome e o preço. */}
        <PricingComparison
          label="Comparação dos planos"
          plans={plans.map(({ cta: _cta, description: _description, ...plan }) => plan)}
          groups={groups}
        />
      </Section>
      {/* #endregion */}
    </div>
  );
}
