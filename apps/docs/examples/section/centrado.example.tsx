import { Card, Grid, Section } from "@geminexus/reactify";
import { BellRingIcon, InboxIcon, TruckIcon } from "lucide-react";

const resources = [
  {
    id: "pedidos",
    icon: <InboxIcon aria-hidden />,
    title: "Pedidos num lugar só",
    text: "Loja virtual, marketplace e balcão entram na mesma fila.",
  },
  {
    id: "estoque",
    icon: <BellRingIcon aria-hidden />,
    title: "Estoque que avisa",
    text: "O alerta chega antes de o produto acabar.",
  },
  {
    id: "entrega",
    icon: <TruckIcon aria-hidden />,
    title: "Entrega rastreada",
    text: "O cliente acompanha cada etapa sem precisar ligar.",
  },
];

export default function CenteredHeader() {
  return (
    <Section
      id="recursos"
      eyebrow="Recursos"
      title="Tudo o que a loja precisa, sem planilha"
      description="Pedidos, estoque e entregas na mesma tela, do balcão ao depósito."
      align="center"
      spacing="md"
    >
      <Grid minItemWidth={13}>
        {resources.map((resource) => (
          <Card key={resource.id} variant="tonal" title={resource.title}>
            <span className="text-primary [&_svg]:size-5">{resource.icon}</span>
            <p className="text-body text-muted-foreground">{resource.text}</p>
          </Card>
        ))}
      </Grid>
    </Section>
  );
}
