import { Accordion, AccordionItem, Button } from "@geminexus/reactify";
import { MapPinIcon, TruckIcon } from "lucide-react";

export default function ItemsAsChildren() {
  return (
    <div className="w-full max-w-xl">
      <Accordion variant="outlined" defaultValue="endereco">
        <AccordionItem
          id="endereco"
          title="Endereço de entrega"
          description="Rua das Acácias, 120, Curitiba"
          prependIcon={<MapPinIcon aria-hidden />}
        >
          {({ close }) => (
            <div className="flex flex-col items-start gap-3">
              <p>Quem recebe precisa apresentar um documento com foto.</p>
              <Button variant="flat" color="primary" size="sm" onClick={close}>
                Confirmar endereço
              </Button>
            </div>
          )}
        </AccordionItem>
        <AccordionItem
          id="frete"
          title="Frete"
          description="Entrega padrão, até 5 dias úteis"
          prependIcon={<TruckIcon aria-hidden />}
        >
          A entrega expressa chega em 2 dias úteis, por um valor a mais.
        </AccordionItem>
      </Accordion>
    </div>
  );
}
