import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import { PackageIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";

const status: ButtonToggleItem[] = [
  { value: "separacao", label: "Em separação", icon: <PackageIcon aria-hidden /> },
  { value: "transito", label: "Em trânsito", icon: <TruckIcon aria-hidden /> },
  { value: "faturadas", label: "Faturadas", icon: <ReceiptTextIcon aria-hidden /> },
];

export default function StatusDasEntregas() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3 p-4">
      <p className="m-0 font-semibold">Entregas de hoje</p>
      {/* Abaixo de 768px, só os ícones; o `label` de cada item vira o nome e a dica. */}
      <ButtonToggle
        label="Status das entregas"
        items={status}
        defaultValue={["transito"]}
        mandatory
        iconOnly={{ mobile: true }}
      />
    </div>
  );
}
