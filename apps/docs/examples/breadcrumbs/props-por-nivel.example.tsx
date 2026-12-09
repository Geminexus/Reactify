import { Breadcrumbs, Chip } from "@geminexus/reactify";

export default function PropsPerLevel() {
  return (
    <Breadcrumbs
      items={[
        { label: "Pedidos", href: "/pedidos" },
        {
          label: (
            <span className="inline-flex items-center gap-2">
              Mercado Central <Chip density="compact">VIP</Chip>
            </span>
          ),
          textValue: "Mercado Central",
          href: "/pedidos/mercado-central",
        },
        { label: "Pedido PED-1042" },
      ]}
      // Pré-carregar a rota ao passar o mouse; o `data-level` marca cada nível.
      itemProps={(item, { index }) => ({
        "data-level": String(index),
        onPointerEnter: () => console.info("prefetch", index),
      })}
    />
  );
}
