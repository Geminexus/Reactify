import { Card, Feature, Grid } from "@geminexus/reactify";
import { BoxesIcon, FileTextIcon, PackageIcon } from "lucide-react";

const modules = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos",
    description: "Acompanhe cada pedido, da compra à entrega.",
    href: "/recursos/pedidos",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque",
    description: "Saldo por depósito, inventário e reposição.",
    href: "/recursos/estoque",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas",
    description: "Emissão, cobrança e conciliação bancária.",
    href: "/recursos/faturas",
  },
];

export default function LinkedFeatures() {
  return (
    <Grid minItemWidth={14} className="w-full">
      {modules.map((module) => (
        // O bloco não tem moldura: o `Card` a dá, e o link cobre o cartão todo.
        <Card key={module.title} variant="outlined">
          <Feature {...module} />
        </Card>
      ))}
    </Grid>
  );
}
