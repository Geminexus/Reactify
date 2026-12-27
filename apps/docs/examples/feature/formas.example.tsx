import { Feature, Grid } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

const delivery = {
  icon: <TruckIcon aria-hidden />,
  title: "Entregas rastreadas",
  description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
};

export default function Layouts() {
  return (
    <Grid minItemWidth={14} gap="lg" className="w-full">
      <Feature {...delivery} />
      <Feature {...delivery} centered />
      <Feature {...delivery} layout="horizontal" />
    </Grid>
  );
}
