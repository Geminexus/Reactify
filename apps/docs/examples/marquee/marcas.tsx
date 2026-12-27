import {
  CakeSliceIcon,
  FlowerIcon,
  HammerIcon,
  MountainIcon,
  NotebookPenIcon,
  ShirtIcon,
  ShoppingBasketIcon,
  SproutIcon,
} from "lucide-react";
import type { ReactNode } from "react";

/** As lojas clientes: sem arquivo de imagem, a "marca" é um ícone e o nome. */
export const brands: { name: string; icon: ReactNode }[] = [
  { name: "Papelaria Modelo", icon: <NotebookPenIcon aria-hidden /> },
  { name: "Casa das Ferragens", icon: <HammerIcon aria-hidden /> },
  { name: "Empório Serra Azul", icon: <MountainIcon aria-hidden /> },
  { name: "Rede Bom Preço", icon: <ShoppingBasketIcon aria-hidden /> },
  { name: "Ateliê Girassol", icon: <FlowerIcon aria-hidden /> },
  { name: "Doceria Aurora", icon: <CakeSliceIcon aria-hidden /> },
  { name: "Malharia Litoral", icon: <ShirtIcon aria-hidden /> },
  { name: "Viveiro Boa Terra", icon: <SproutIcon aria-hidden /> },
];

export function Brand({ name, icon }: { name: string; icon: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-title whitespace-nowrap text-muted-foreground [&_svg]:size-5">
      {icon}
      {name}
    </span>
  );
}
