import { Chip, Marquee, Stack } from "@geminexus/reactify";

const categories = [
  "Papelaria",
  "Ferragens",
  "Moda",
  "Mercado",
  "Floricultura",
  "Confeitaria",
  "Pet shop",
  "Farmácia",
  "Livraria",
  "Brinquedos",
];

export default function DirectionAndDuration() {
  return (
    <Stack gap="sm" className="w-full">
      {/* Duas faixas em sentidos opostos, a de baixo mais lenta. */}
      <Marquee duration={30} gap={0.75} aria-label="Segmentos atendidos">
        {categories.map((category) => (
          <Chip key={category} variant="outlined">
            {category}
          </Chip>
        ))}
      </Marquee>
      <Marquee duration={45} gap={0.75} direction="right" aria-hidden>
        {[...categories].reverse().map((category) => (
          <Chip key={category} variant="tonal">
            {category}
          </Chip>
        ))}
      </Marquee>
    </Stack>
  );
}
