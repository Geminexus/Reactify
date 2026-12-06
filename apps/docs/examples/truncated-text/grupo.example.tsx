import { TruncatedText, TruncatedTextGroup, useFormat } from "@geminexus/reactify";

const invoices = [
  {
    id: "FT-2026-1187",
    customer: "Distribuidora Horizonte de Materiais de Construção",
    total: 18_930.4,
  },
  { id: "FT-2026-1188", customer: "Mercado Central", total: 1_345.6 },
  {
    id: "FT-2026-1189",
    customer: "Empório Vida Plena Produtos Naturais e Orgânicos",
    total: 2_104,
  },
  { id: "FT-2026-1190", customer: "Livraria do Bairro e Papelaria Escolar", total: 712.4 },
];

export default function InvoiceCustomers() {
  const { formatNumber } = useFormat();
  return (
    // Os tooltips dividem o atraso: passar de um nome ao outro abre na hora.
    <TruncatedTextGroup>
      <table className="w-full max-w-md table-fixed text-ui">
        <thead>
          <tr className="border-b border-border text-start text-meta text-muted-foreground">
            <th className="w-28 py-2 text-start font-normal">Fatura</th>
            <th className="py-2 text-start font-normal">Cliente</th>
            <th className="w-28 py-2 text-end font-normal">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="border-b border-border last:border-b-0">
              <td className="py-2 font-mono text-meta">{invoice.id}</td>
              <td className="py-2 pe-3">
                <TruncatedText text={invoice.customer} />
              </td>
              <td className="py-2 text-end tabular-nums">
                {formatNumber("currency", invoice.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TruncatedTextGroup>
  );
}
