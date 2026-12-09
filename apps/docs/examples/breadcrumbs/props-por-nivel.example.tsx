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
      // O `data-level` marca cada nível; no seu app, `onPointerEnter` pré-carrega a rota.
      itemProps={(_item, { index }) => ({ "data-level": String(index) })}
    />
  );
}
