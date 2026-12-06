import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@geminexus/reactify/primitives";
import { CircleAlertIcon, CircleCheckIcon, CircleDashedIcon, LoaderCircleIcon } from "lucide-react";

export default function OrderTracking() {
  return (
    <Trace className="w-full max-w-md">
      <TraceLine>
        <TraceIcon>
          <CircleCheckIcon aria-hidden />
        </TraceIcon>
        <TraceTitle>Pagamento confirmado</TraceTitle>
        <TraceDescription>10:02</TraceDescription>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon>
          <CircleAlertIcon aria-hidden />
        </TraceIcon>
        <TraceTitle>Nota fiscal recusada na 1ª tentativa</TraceTitle>
        <TraceDescription>10:05</TraceDescription>
      </TraceLine>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="running">
            <TraceIcon>
              <LoaderCircleIcon aria-hidden />
            </TraceIcon>
            <TraceTitle>Separando os itens</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          2 de 3 itens separados: falta o papel A4 (500 folhas).
        </TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine status="pending">
        <TraceIcon>
          <CircleDashedIcon aria-hidden />
        </TraceIcon>
        <TraceTitle>Saída para entrega</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
