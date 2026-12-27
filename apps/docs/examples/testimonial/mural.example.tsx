import { Grid, Testimonial } from "@geminexus/reactify";

import { testimonials } from "./depoimentos";

export default function Wall() {
  return (
    // A grade estica os cartões da linha à mesma altura, e a citação empurra
    // o autor para a base: os nomes ficam alinhados.
    <Grid minItemWidth={17} maxColumns={3} className="w-full">
      {testimonials.map((testimonial) => (
        <Testimonial key={testimonial.name} {...testimonial} />
      ))}
    </Grid>
  );
}
