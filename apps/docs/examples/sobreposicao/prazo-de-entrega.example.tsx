import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@geminexus/reactify/primitives";
import { TruckIcon } from "lucide-react";

export default function PrazoDeEntrega() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <TruckIcon data-icon="inline-start" aria-hidden />
        Prazo de entrega
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>3 dias úteis</PopoverTitle>
          <PopoverDescription>
            Contados a partir da confirmação do pagamento. Entregas para Belo Horizonte saem do
            Depósito Centro.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
