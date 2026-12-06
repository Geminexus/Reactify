import { Breadcrumbs } from "@geminexus/reactify";

export default function CustomSeparator() {
  return (
    <Breadcrumbs
      items={[
        { label: "Clientes", href: "/clientes" },
        { label: "Mercado Central", href: "/clientes/mercado-central" },
        { label: "Pedido PED-1042" },
      ]}
      // #region slot
      slots={{ separator: <span aria-hidden>/</span> }}
      // #endregion
    />
  );
}
