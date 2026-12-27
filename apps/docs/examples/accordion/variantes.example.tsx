import { Accordion, type AccordionItemConfig } from "@geminexus/reactify";

const items: AccordionItemConfig[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    content: "Capitais recebem em até 3 dias úteis; as demais cidades, em até 7.",
  },
  {
    id: "troca",
    title: "Como peço uma troca?",
    content: "Pela página do pedido, em até 30 dias depois da entrega.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    content: "No e-mail de faturamento e na página do pedido.",
  },
];

const variants = ["plain", "outlined", "tonal"] as const;

export default function AccordionVariants() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-x-8 gap-y-10">
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col gap-3">
          <p className="text-meta font-semibold text-muted-foreground">{variant}</p>
          <Accordion items={items} variant={variant} defaultValue="troca" />
        </section>
      ))}
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col gap-3">
          <p className="text-meta font-semibold text-muted-foreground">{variant}, separated</p>
          <Accordion items={items} variant={variant} separated defaultValue="troca" />
        </section>
      ))}
    </div>
  );
}
