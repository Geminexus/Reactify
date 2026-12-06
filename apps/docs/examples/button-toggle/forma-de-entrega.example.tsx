import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import { CalendarClockIcon, StoreIcon, TruckIcon } from "lucide-react";

const formas: ButtonToggleItem[] = [
  { value: "casa", label: "Entrega em casa", icon: <TruckIcon aria-hidden /> },
  { value: "agendada", label: "Entrega agendada", icon: <CalendarClockIcon aria-hidden /> },
  { value: "retirada", label: "Retirada na loja", icon: <StoreIcon aria-hidden /> },
];

export default function FormaDeEntrega() {
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="m-0 font-semibold">Como o cliente recebe o pedido?</p>
      <ButtonToggle label="Forma de entrega" items={formas} defaultValue={["retirada"]} mandatory />
    </div>
  );
}
