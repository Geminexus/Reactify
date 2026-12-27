import { Button, PricingCard, Progress } from "@geminexus/reactify";

export default function CurrentPlan() {
  return (
    <PricingCard
      className="w-full max-w-sm"
      name="Essencial"
      description="O plano atual da Loja Aurora."
      price={49}
      period="/mês"
      features={["1 loja", "Até 500 pedidos por mês", "2 usuários"]}
      action={
        <Button variant="outlined" color="primary" href="/configuracoes/plano" block>
          Mudar de plano
        </Button>
      }
      footnote="Próxima cobrança em 12 de janeiro."
    >
      {/* O `children` entra entre o botão e a lista: aqui, o uso do mês. */}
      <Progress value={412} max={500} label="Pedidos no mês" showValue />
    </PricingCard>
  );
}
