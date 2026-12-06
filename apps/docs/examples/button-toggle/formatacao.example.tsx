import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react";

const estilos: ButtonToggleItem[] = [
  { value: "negrito", label: "Negrito", icon: <BoldIcon aria-hidden /> },
  { value: "italico", label: "Itálico", icon: <ItalicIcon aria-hidden /> },
  { value: "sublinhado", label: "Sublinhado", icon: <UnderlineIcon aria-hidden /> },
];

const alinhamentos: ButtonToggleItem[] = [
  { value: "esquerda", label: "Alinhar à esquerda", icon: <AlignLeftIcon aria-hidden /> },
  { value: "centro", label: "Centralizar", icon: <AlignCenterIcon aria-hidden /> },
  { value: "direita", label: "Alinhar à direita", icon: <AlignRightIcon aria-hidden /> },
];

export default function DescricaoDoProduto() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Cada estilo liga e desliga sozinho. */}
      <ButtonToggle
        label="Estilo do texto"
        items={estilos}
        defaultValue={["negrito"]}
        multiple
        iconOnly
      />
      {/* Um alinhamento por vez, e sempre um marcado. */}
      <ButtonToggle
        label="Alinhamento do texto"
        items={alinhamentos}
        defaultValue={["esquerda"]}
        mandatory
        iconOnly
      />
    </div>
  );
}
