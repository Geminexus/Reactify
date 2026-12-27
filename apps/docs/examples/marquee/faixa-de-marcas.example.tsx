import { Marquee, Stack } from "@geminexus/reactify";

import { Brand, brands } from "./marcas";

export default function Brands() {
  return (
    <Stack gap="md" className="w-full">
      <p className="text-center text-meta text-muted-foreground">
        Mais de 2.400 lojas vendem com a gente
      </p>
      {/* #region marcas */}
      <Marquee aria-label="Lojas clientes">
        {brands.map((brand) => (
          <Brand key={brand.name} {...brand} />
        ))}
      </Marquee>
      {/* #endregion */}
    </Stack>
  );
}
