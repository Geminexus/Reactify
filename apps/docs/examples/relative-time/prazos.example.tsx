import { Chip, RelativeTime } from "@geminexus/reactify";

import { day, hour, minute, useOpenedAt } from "./abertura";

const invoices = [
  { id: "F-2291", customer: "Mercado Bom Preço", dueIn: -2 * day - hour },
  { id: "F-2304", customer: "Livraria do Bairro", dueIn: 5 * hour + 10 * minute },
  { id: "F-2310", customer: "Empório Vida Plena", dueIn: day + hour },
  { id: "F-2318", customer: "Papelaria Modelo", dueIn: 12 * day + hour },
];

export default function InvoiceDeadlines() {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <ul className="flex w-full max-w-md flex-col divide-y divide-border">
      {invoices.map((invoice) => (
        <li key={invoice.id} className="flex items-center gap-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-ui font-medium">{invoice.customer}</span>
            <span className="text-meta text-muted-foreground">Fatura {invoice.id}</span>
          </div>
          {/* A mesma peça serve ao passado e ao futuro: o sinal sai da data. */}
          <Chip
            variant="tonal"
            density="compact"
            color={invoice.dueIn < 0 ? "danger" : invoice.dueIn < day ? "warning" : "neutral"}
          >
            {invoice.dueIn < 0 ? "Venceu " : "Vence "}
            <RelativeTime value={openedAt + invoice.dueIn} />
          </Chip>
        </li>
      ))}
    </ul>
  );
}
