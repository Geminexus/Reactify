import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@geminexus/reactify/primitives";
import { ReceiptTextIcon } from "lucide-react";

export default function NoOpenInvoices() {
  return (
    <Empty className="w-full max-w-md border border-dashed border-border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ReceiptTextIcon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Nenhuma fatura em aberto</EmptyTitle>
        <EmptyDescription>
          Todas as faturas de dezembro estão pagas. As novas aparecem aqui assim que o pedido é
          faturado.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          Ver faturas pagas
        </Button>
      </EmptyContent>
    </Empty>
  );
}
