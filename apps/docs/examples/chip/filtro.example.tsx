import { Chip } from "@geminexus/reactify";
import { useState } from "react";

const filters = [
  { id: "free-shipping", label: "Frete grátis" },
  { id: "pickup", label: "Retirada na loja" },
  { id: "in-stock", label: "Em estoque" },
  { id: "on-sale", label: "Em promoção" },
];

export default function ProductFilters() {
  const [active, setActive] = useState<string[]>(["in-stock"]);
  const toggle = (id: string) =>
    setActive((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Filtros de produtos"
    >
      {filters.map((filter) => (
        <Chip
          key={filter.id}
          variant="outlined"
          color="primary"
          selected={active.includes(filter.id)}
          onClick={() => toggle(filter.id)}
        >
          {filter.label}
        </Chip>
      ))}
    </div>
  );
}
