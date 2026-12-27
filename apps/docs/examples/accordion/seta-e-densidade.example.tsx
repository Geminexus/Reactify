import { Accordion, type AccordionItemConfig } from "@geminexus/reactify";

const categories: AccordionItemConfig[] = [
  {
    id: "iluminacao",
    title: "Iluminação",
    content: "Luminárias, lâmpadas, fitas de LED e pendentes.",
  },
  { id: "cozinha", title: "Cozinha", content: "Panelas, utensílios, potes e organizadores." },
  { id: "escritorio", title: "Escritório", content: "Cadeiras, mesas, suportes e papelaria." },
];

export default function ChevronAndDensity() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-8">
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">Seta no começo</p>
        <Accordion items={categories} chevron="start" defaultValue="cozinha" />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">Seta no começo, compacto</p>
        <Accordion items={categories} chevron="start" density="compact" defaultValue="cozinha" />
      </section>
    </div>
  );
}
