import { Card, Grid } from "@geminexus/reactify";

const plans = [
  { id: "inicial", name: "Inicial", price: "R$ 0", detail: "Até 50 pedidos por mês" },
  { id: "loja", name: "Loja", price: "R$ 89", detail: "Pedidos sem limite e 3 usuários" },
  { id: "rede", name: "Rede", price: "R$ 249", detail: "Várias lojas e estoque por depósito" },
  {
    id: "sob-medida",
    name: "Sob medida",
    price: "A combinar",
    detail: "Integrações e suporte dedicado",
  },
];

export default function MaxColumns() {
  return (
    // Quatro planos caberiam numa linha só na tela larga; o teto os deixa em 2 × 2.
    <Grid minItemWidth={12} maxColumns={2}>
      {plans.map((plan) => (
        <Card key={plan.id} title={plan.name} subtitle={plan.detail}>
          <span className="text-title tabular-nums">{plan.price}</span>
        </Card>
      ))}
    </Grid>
  );
}
