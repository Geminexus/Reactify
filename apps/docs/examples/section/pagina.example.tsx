import { Button, Card, Grid, Section, useFormat } from "@geminexus/reactify";

import { orders } from "./orders";

const steps = [
  {
    id: "cadastro",
    title: "1. Cadastre os produtos",
    text: "Importe a planilha ou cadastre um a um.",
  },
  { id: "venda", title: "2. Receba os pedidos", text: "Cada canal de venda cai na mesma fila." },
  {
    id: "envio",
    title: "3. Despache",
    text: "A etiqueta sai pronta e o cliente recebe o rastreio.",
  },
];

export default function LandingSections() {
  const { formatNumber } = useFormat();
  return (
    <div className="w-full">
      <Section
        id="como-funciona"
        eyebrow="Como funciona"
        title="Da vitrine à entrega em três passos"
        align="center"
        spacing="md"
      >
        <Grid minItemWidth={13}>
          {steps.map((step) => (
            <Card key={step.id} title={step.title}>
              <p className="text-body text-muted-foreground">{step.text}</p>
            </Card>
          ))}
        </Grid>
      </Section>
      {/* A faixa suave separa da vizinha sem fio. */}
      <Section
        id="ao-vivo"
        tone="muted"
        spacing="md"
        eyebrow="Ao vivo"
        title="Pedidos chegando agora"
        description="Uma amostra da fila de uma loja de demonstração."
        actions={<Button variant="outlined">Abrir a demonstração</Button>}
      >
        <Grid minItemWidth={13}>
          {orders.map((order) => (
            <Card key={order.id} title={`Pedido #${order.id}`} subtitle={order.customer}>
              <div className="flex items-baseline justify-between gap-3 text-ui">
                <span className="text-muted-foreground">{order.status}</span>
                <span className="font-semibold tabular-nums">
                  {formatNumber("currency", order.total)}
                </span>
              </div>
            </Card>
          ))}
        </Grid>
      </Section>
      <Section
        id="criar-conta"
        tone="inverse"
        align="center"
        spacing="md"
        title="Pronto para a primeira venda?"
        description="Sem cartão de crédito e sem prazo de teste."
        actions={
          <Button variant="flat" color="primary" size="lg">
            Criar conta grátis
          </Button>
        }
      />
    </div>
  );
}
