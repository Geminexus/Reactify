import { Timeline, type TimelineItem } from "@geminexus/reactify";

const invoice: TimelineItem[] = [
  { id: "emitida", title: "Fatura F-2310 emitida", time: "01/03" },
  { id: "lembrete", title: "Lembrete enviado por e-mail", time: "08/03" },
  // O tom do ponto vence o da linha.
  { id: "vencida", title: "Fatura vencida", time: "10/03", color: "danger" },
  { id: "paga", title: "Fatura paga com multa", time: "12/03", color: "success" },
];

export default function TimelineColor() {
  return (
    <div className="w-full max-w-sm">
      <Timeline items={invoice} color="neutral" />
    </div>
  );
}
