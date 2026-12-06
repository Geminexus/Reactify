import { Breadcrumbs } from "@geminexus/reactify";

export default function TextosLongos() {
  return (
    <div className="w-full max-w-md">
      <Breadcrumbs
        items={[
          { label: "Fornecedores", href: "/fornecedores" },
          {
            label: "Distribuidora Paulista de Utilidades Domésticas e Embalagens",
            href: "/fornecedores/218",
          },
          { label: "Fatura FAT-2026-0931 com revisão manual das divergências de frete" },
        ]}
      />
    </div>
  );
}
