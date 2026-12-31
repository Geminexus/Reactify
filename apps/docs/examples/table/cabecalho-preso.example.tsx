import { Table } from "@geminexus/reactify";

const parcelas = Array.from({ length: 12 }, (_, index) => ({
  id: String(index + 1),
  parcela: `${index + 1} de 12`,
  vencimento: `10/${String(index + 1).padStart(2, "0")}/2026`,
  valor: 410,
}));

export default function ParcelasComCabecalhoPreso() {
  return (
    <Table
      label="Parcelas do contrato"
      items={parcelas}
      stickyHeader
      maxHeight="64"
      className="w-full max-w-md rounded-lg border border-border"
      columns={[
        { id: "parcela", header: "Parcela", footer: "Total" },
        { id: "vencimento", header: "Vencimento" },
        { id: "valor", header: "Valor", format: "currency", footer: "R$ 4.920,00" },
      ]}
    />
  );
}
