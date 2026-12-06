import { Button, Card } from "@geminexus/reactify";
import { CalendarPlusIcon, PackageOpenIcon } from "lucide-react";

export default function NoDeliveries() {
  return (
    <Card className="w-full max-w-96" title="Entregas de hoje">
      {/* Sem itens, o cartão diz o que falta e a ação que resolve. */}
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <PackageOpenIcon aria-hidden className="size-8 text-muted-foreground" />
        <span className="text-ui text-foreground">Nenhuma entrega agendada para hoje.</span>
        <span className="max-w-[40ch] text-meta text-muted-foreground">
          As entregas aparecem aqui quando um pedido é faturado com data para hoje.
        </span>
        {/* A ação fica no bloco do vazio, alinhada com ele, não no rodapé. */}
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<CalendarPlusIcon aria-hidden />}
          className="mt-2"
        >
          Agendar entrega
        </Button>
      </div>
    </Card>
  );
}
