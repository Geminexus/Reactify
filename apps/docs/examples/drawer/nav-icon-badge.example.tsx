import { NavIconBadge } from "@geminexus/reactify";
import { PackageIcon, TruckIcon } from "lucide-react";

const itens = [
  { label: "Pedidos", icon: <PackageIcon aria-hidden />, badge: 3, legenda: "Pedidos, com 3" },
  { label: "Entregas", icon: <TruckIcon aria-hidden />, badge: 12, legenda: "Entregas, com 12" },
  // Sem ícone: a inicial do rótulo ocupa o lugar dele.
  { label: "Centro", icon: undefined, badge: undefined, legenda: "Centro, sem ícone" },
];

export default function IconeComSelo() {
  return (
    <ul className="m-0 flex list-none flex-wrap justify-center gap-6 p-0">
      {itens.map((item) => (
        <li key={item.label} className="flex flex-col items-center gap-2">
          <span className="flex size-11 items-center justify-center rounded-sm bg-sidebar text-foreground">
            <NavIconBadge icon={item.icon} label={item.label} badge={item.badge} />
          </span>
          <span className="text-meta text-muted-foreground">{item.legenda}</span>
        </li>
      ))}
    </ul>
  );
}
