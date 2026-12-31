import { Chip, Table } from "@geminexus/reactify";
import { useState } from "react";

const faturas = [
  {
    id: "FAT-0318",
    cliente: "Mercado Bom Preço",
    vencimento: "10/03/2026",
    valor: 1304.8,
    paga: true,
  },
  {
    id: "FAT-0319",
    cliente: "Padaria Trigo Fino",
    vencimento: "12/03/2026",
    valor: 286.4,
    paga: false,
  },
  {
    id: "FAT-0320",
    cliente: "Restaurante Sabor da Serra",
    vencimento: "15/03/2026",
    valor: 4920,
    paga: false,
  },
];

export default function FaturasQueAbrem() {
  const [aberta, setAberta] = useState<string>();
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Table
        label="Faturas de março"
        items={faturas}
        // A linha inteira abre: clique, Enter ou espaço com o foco nela.
        onItemClick={(fatura) => setAberta(fatura.id)}
        columns={[
          { id: "id", header: "Fatura", nowrap: true },
          { id: "cliente", header: "Cliente" },
          { id: "vencimento", header: "Vencimento", nowrap: true },
          { id: "valor", header: "Valor", format: "currency" },
          {
            id: "situacao",
            header: "Situação",
            accessor: (fatura) => (
              <Chip variant="tonal" color={fatura.paga ? "success" : "warning"} density="compact">
                {fatura.paga ? "Paga" : "Em aberto"}
              </Chip>
            ),
          },
        ]}
      />
      <p className="m-0 text-meta text-muted-foreground" aria-live="polite">
        {aberta ? `Abriu a fatura ${aberta}.` : "Clique numa linha para abrir a fatura."}
      </p>
    </div>
  );
}
