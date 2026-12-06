import { Breadcrumbs } from "@geminexus/reactify";

export default function LevelWithoutLink() {
  return (
    <Breadcrumbs
      items={[
        { label: "Estoque", href: "/estoque" },
        // Seção sem página própria: vira texto, sem link.
        { label: "Depósito Norte" },
        { label: "Prateleira B-12", href: "/estoque/prateleiras/b-12" },
        { label: "Caixa 0458" },
      ]}
    />
  );
}
