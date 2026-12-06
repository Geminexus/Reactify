import {
  Badge,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@geminexus/reactify/primitives";

const invoices = [
  { id: "F-0042", customer: "Papelaria Modelo", status: "Paga", total: "R$ 284,40" },
  { id: "F-0043", customer: "Mercado Central", status: "Em aberto", total: "R$ 1.120,00" },
  { id: "F-0044", customer: "Livraria Horizonte", status: "Vencida", total: "R$ 96,90" },
];

export default function InvoiceTable() {
  return (
    <Table>
      <TableCaption>Faturas de dezembro</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Fatura</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Situação</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-mono">{invoice.id}</TableCell>
            <TableCell>{invoice.customer}</TableCell>
            <TableCell>
              <Badge variant={invoice.status === "Vencida" ? "destructive" : "outline"}>
                {invoice.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right tabular-nums">{invoice.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right tabular-nums">R$ 1.501,30</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
