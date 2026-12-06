import { Breadcrumbs } from "@geminexus/reactify";
import { FileTextIcon, HouseIcon, TruckIcon } from "lucide-react";

export default function WithIcons() {
  return (
    <Breadcrumbs
      items={[
        { label: "Início", href: "/inicio", icon: <HouseIcon aria-hidden /> },
        { label: "Entregas", href: "/entregas", icon: <TruckIcon aria-hidden /> },
        { label: "Entrega ENT-3107", icon: <FileTextIcon aria-hidden /> },
      ]}
    />
  );
}
