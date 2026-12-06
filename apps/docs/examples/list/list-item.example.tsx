import { Button, ListItem } from "@geminexus/reactify";
import { DownloadIcon, FileTextIcon } from "lucide-react";

const invoices = [
  {
    id: "0042",
    customer: "Papelaria Ponto Final",
    note: "Vence em 10 de dezembro; boleto enviado ao cliente.",
    when: "há 2 dias",
  },
  {
    id: "0043",
    customer: "Restaurante Maré Alta",
    note: "Paga com cartão em 3 vezes; a primeira parcela já caiu.",
    when: "ontem",
  },
  {
    id: "0044",
    customer: "Empório Vila Rica",
    note: "Aguardando o pedido de compra do cliente para emitir a nota.",
    when: "hoje",
  },
];

export default function RecentInvoices() {
  return (
    // O ListItem é só o desenho: a lista (`ul`) e o papel ficam com quem o usa.
    <ul aria-label="Faturas recentes" className="m-0 flex w-full max-w-lg list-none flex-col p-0">
      {invoices.map((invoice) => (
        <li key={invoice.id}>
          {/* #region item */}
          <ListItem
            icon={<FileTextIcon aria-hidden />}
            title={`Fatura ${invoice.id} · ${invoice.customer}`}
            description={invoice.note}
            meta={invoice.when}
            actions={
              <Button size="icon" variant="text" aria-label={`Baixar a fatura ${invoice.id}`}>
                <DownloadIcon aria-hidden />
              </Button>
            }
          />
          {/* #endregion */}
        </li>
      ))}
    </ul>
  );
}
