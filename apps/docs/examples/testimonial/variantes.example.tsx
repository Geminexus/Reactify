import { Grid, Testimonial } from "@geminexus/reactify";

const variants = ["outlined", "tonal", "plain"] as const;

export default function Variants() {
  return (
    <Grid minItemWidth={15} gap="lg" className="w-full">
      {variants.map((variant) => (
        <Testimonial
          key={variant}
          variant={variant}
          quote="O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira."
          name="Otávio Lima"
          role="Dono, Casa das Ferragens"
        />
      ))}
    </Grid>
  );
}
