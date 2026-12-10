import { Skeleton } from "@geminexus/reactify";

export default function InvoiceTableSkeleton() {
  return (
    // O preset `table` mede o contêiner: abaixo de 768px (o `cardBelow` padrão), vira cartões.
    <div className="w-full">
      <Skeleton
        preset="table"
        rows={4}
        aria-label="Carregando faturas"
        columns={[
          { header: "Fatura", width: "5rem" },
          { header: "Cliente", width: "12rem" },
          { header: "Vencimento", width: "6.5rem" },
          { header: "Valor", width: "5rem", align: "end" },
          { width: "2.25rem", height: "2.25rem", align: "end", shrink: true },
        ]}
      />
    </div>
  );
}
