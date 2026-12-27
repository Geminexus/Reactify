import { Button, PricingCard } from "@geminexus/reactify";

export default function Promotion() {
  return (
    <PricingCard
      className="w-full max-w-sm"
      name="Profissional"
      description="Para a loja que cresce e precisa de controle."
      price={99}
      previousPrice={129}
      period="/mês"
      featured="Oferta de lançamento"
      features={["3 lojas", "Pedidos ilimitados", "10 usuários", "Conciliação de faturas"]}
      action={
        <Button variant="flat" color="primary" href="/cadastro?plano=profissional" block>
          Aproveitar a oferta
        </Button>
      }
      footnote="Preço válido nos 12 primeiros meses. Depois, R$ 129 por mês."
    />
  );
}
