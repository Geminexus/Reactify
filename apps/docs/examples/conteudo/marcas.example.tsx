import { Marker, MarkerContent, MarkerIcon } from "@geminexus/reactify/primitives";
import { CalendarIcon } from "lucide-react";

export default function OrderTimelineMarks() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Marker variant="separator">
        <MarkerContent>Hoje</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerIcon>
          <CalendarIcon aria-hidden />
        </MarkerIcon>
        <MarkerContent>Entregas de 15 de dezembro</MarkerContent>
      </Marker>
      <Marker>
        <MarkerContent>3 pedidos novos desde a última visita</MarkerContent>
      </Marker>
    </div>
  );
}
