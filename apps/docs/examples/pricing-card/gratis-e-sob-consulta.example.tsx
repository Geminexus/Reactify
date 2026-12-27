import { Button, Grid, PricingCard } from "@geminexus/reactify";

export default function FreeAndCustom() {
  return (
    <Grid minItemWidth={16} maxColumns={2} className="w-full max-w-3xl">
      <PricingCard
        name="Inicial"
        description="Para conhecer o sistema, sem prazo."
        // O zero vira o texto de `messages.pricingFree`, e o período some.
        price={0}
        period="/mês"
        features={["1 loja", "Até 50 pedidos por mês", "1 usuário"]}
        action={
          <Button variant="outlined" color="primary" href="/cadastro" block>
            Criar conta grátis
          </Button>
        }
      />
      <PricingCard
        name="Sob medida"
        description="Para operações com integração própria."
        price="Sob consulta"
        features={["Tudo do plano Rede", "Integração com o seu ERP", "Gerente de conta"]}
        action={
          <Button variant="outlined" color="primary" href="/contato" block>
            Falar com vendas
          </Button>
        }
      />
    </Grid>
  );
}
