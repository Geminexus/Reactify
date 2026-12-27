import { Feature, Grid } from "@geminexus/reactify";

const steps = [
  {
    title: "Importe o catálogo",
    description: "Suba a planilha de produtos ou conecte a loja virtual que você já usa.",
  },
  {
    title: "Receba os pedidos",
    description: "Cada venda entra na fila de separação, com o estoque já reservado.",
  },
  {
    title: "Acompanhe a entrega",
    description: "O cliente recebe o rastreio e você vê o que está atrasado.",
  },
];

export default function HowItWorks() {
  return (
    <Grid minItemWidth={14} gap="lg" className="w-full">
      {steps.map((step, index) => (
        <Feature
          key={step.title}
          centered
          color="neutral"
          // O "ícone" é o número do passo: qualquer nó cabe no quadro.
          icon={<span className="text-ui font-semibold tabular-nums">{index + 1}</span>}
          title={step.title}
          description={step.description}
          classNames={{ icon: "rounded-full" }}
        />
      ))}
    </Grid>
  );
}
