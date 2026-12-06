import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";
import {
  AppleIcon,
  BeefIcon,
  CakeSliceIcon,
  CoffeeIcon,
  CupSodaIcon,
  MilkIcon,
  SandwichIcon,
  SprayCanIcon,
  WheatIcon,
} from "lucide-react";

const categorias: ChipGroupItem[] = [
  { value: "mercearia", label: "Mercearia", icon: <WheatIcon aria-hidden /> },
  { value: "hortifruti", label: "Hortifrúti", icon: <AppleIcon aria-hidden /> },
  { value: "acougue", label: "Açougue", icon: <BeefIcon aria-hidden /> },
  { value: "laticinios", label: "Laticínios e frios", icon: <MilkIcon aria-hidden /> },
  { value: "padaria", label: "Padaria", icon: <SandwichIcon aria-hidden /> },
  { value: "confeitaria", label: "Confeitaria", icon: <CakeSliceIcon aria-hidden /> },
  { value: "bebidas", label: "Bebidas", icon: <CupSodaIcon aria-hidden /> },
  { value: "cafes", label: "Cafés e chás", icon: <CoffeeIcon aria-hidden /> },
  { value: "limpeza", label: "Limpeza", icon: <SprayCanIcon aria-hidden /> },
];

export default function CategoriasDoEstoque() {
  return (
    // Os chips quebram de linha quando não cabem: nenhum fica escondido.
    <ChipGroup
      className="max-w-xl"
      label="Categorias do estoque"
      items={categorias}
      defaultValue={["mercearia", "bebidas"]}
      multiple
      filter
    />
  );
}
