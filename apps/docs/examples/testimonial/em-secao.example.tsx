import { Grid, Section, Testimonial } from "@geminexus/reactify";

import { testimonials } from "./depoimentos";

export default function InSection() {
  return (
    <Section
      tone="muted"
      align="center"
      eyebrow="Depoimentos"
      title="Quem usa, recomenda"
      description="Lojas de todos os tamanhos fecham o mês com menos trabalho."
    >
      <Grid minItemWidth={15} maxColumns={3}>
        {testimonials.slice(0, 3).map((testimonial) => (
          <Testimonial key={testimonial.name} {...testimonial} />
        ))}
      </Grid>
    </Section>
  );
}
