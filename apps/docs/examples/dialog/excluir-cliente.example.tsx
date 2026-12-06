import { Button, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

interface Customer {
  id: string;
  name: string;
  city: string;
  openInvoices: number;
}

const initialCustomers: Customer[] = [
  { id: "c-104", name: "Mercado Boa Safra", city: "Goiânia", openInvoices: 0 },
  { id: "c-117", name: "Padaria Trigo Fino", city: "Anápolis", openInvoices: 2 },
  { id: "c-123", name: "Farmácia Vida Nova", city: "Goiânia", openInvoices: 0 },
];

// A API do app: recusa quem ainda tem fatura em aberto, com o detalhe do servidor.
async function deleteCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (customer.openInvoices > 0) {
    // O `detail` vai num `Error` (com pilha): o `errorDetail` do kit o lê do mesmo jeito.
    throw Object.assign(new Error("Cliente com faturas em aberto"), {
      detail: `${customer.name} tem ${customer.openInvoices} faturas em aberto.`,
    });
  }
}

export default function DeleteCustomer() {
  const [customers, setCustomers] = useState(initialCustomers);

  async function remove(customer: Customer) {
    // Com `onConfirm`, a caixa espera carregando; se ele rejeitar, mostra o erro e fica aberta.
    const deleted = await confirm({
      title: `Excluir ${customer.name}?`,
      description: "O cadastro e o histórico de pedidos saem. Não dá para desfazer.",
      confirmLabel: "Excluir cliente",
      destructive: true,
      onConfirm: () => deleteCustomer(customer),
    });
    if (!deleted) return;
    setCustomers((current) => current.filter((item) => item.id !== customer.id));
    toast.success(`${customer.name} excluído`);
  }

  return (
    <ul className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
      {customers.map((customer) => (
        <li key={customer.id} className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="min-w-0">
            <span className="block text-body">{customer.name}</span>
            <span className="text-meta text-muted-foreground">{customer.city}</span>
          </span>
          <Button
            variant="text"
            color="destructive"
            size="icon"
            aria-label={`Excluir ${customer.name}`}
            onClick={() => remove(customer)}
          >
            <Trash2Icon aria-hidden />
          </Button>
        </li>
      ))}
      {customers.length === 0 && (
        <li className="px-4 py-6 text-center text-meta text-muted-foreground">
          Nenhum cliente na lista.
        </li>
      )}
    </ul>
  );
}
