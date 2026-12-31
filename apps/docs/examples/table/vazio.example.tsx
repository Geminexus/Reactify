import { Table } from "@geminexus/reactify";

interface Devolucao {
  id: string;
  pedido: string;
  motivo: string;
}

const devolucoes: Devolucao[] = [];

export default function SemDevolucoes() {
  return (
    <Table
      label="Devoluções do mês"
      items={devolucoes}
      empty="Nenhuma devolução neste mês."
      className="w-full max-w-md"
      columns={[
        { id: "pedido", header: "Pedido" },
        { id: "motivo", header: "Motivo" },
      ]}
    />
  );
}
