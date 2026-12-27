import { Timeline, type TimelineItem } from "@geminexus/reactify";
import { CreditCardIcon, PackageCheckIcon, TruckIcon } from "lucide-react";

const plain: TimelineItem[] = [
  { id: "pago", title: "Pagamento aprovado", time: "09:12" },
  { id: "enviado", title: "Pedido enviado", time: "14:40" },
  { id: "entregue", title: "Pedido entregue", time: "sex., 10:05" },
];

const withIcons: TimelineItem[] = [
  { ...plain[0]!, icon: <CreditCardIcon aria-hidden /> },
  { ...plain[1]!, icon: <TruckIcon aria-hidden /> },
  { ...plain[2]!, icon: <PackageCheckIcon aria-hidden /> },
];

export default function TimelineSizes() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-x-10 gap-y-8">
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">sm (sem ícone)</p>
        <Timeline items={plain} />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">md (com ícone)</p>
        <Timeline items={withIcons} />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">md, sem ícone</p>
        <Timeline items={plain} size="md" />
      </section>
    </div>
  );
}
