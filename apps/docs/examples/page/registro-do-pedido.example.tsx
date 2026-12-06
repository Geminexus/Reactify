import { Breadcrumbs, Chip, Page, toast, useFormat } from "@geminexus/reactify";
import { PrinterIcon, TruckIcon, UserIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { ItensDoPedido } from "./itens-do-pedido";
import { pedido } from "./pedido";

type Situacao = "separacao" | "despachado" | "cancelado";

const carimbos = {
  separacao: { rotulo: "Em separação", cor: "progress" },
  despachado: { rotulo: "Despachado", cor: "success" },
  cancelado: { rotulo: "Cancelado", cor: "neutral" },
} as const;

export default function RegistroDoPedido() {
  const [situacao, setSituacao] = useState<Situacao>("separacao");
  const { formatDate } = useFormat();
  const aberto = situacao === "separacao";
  const carimbo = carimbos[situacao];
  // No app, quem rola é o `main` do `AppShell`; sozinha, a página rola a si mesma.
  return (
    <Page
      className="h-full overflow-y-auto"
      breadcrumbs={
        <Breadcrumbs items={[{ label: "Pedidos", href: "#pedidos" }, { label: pedido.codigo }]} />
      }
      title={`${pedido.cliente} · reposição de março`}
      meta={
        <>
          <span className="font-mono text-foreground">{pedido.codigo}</span>
          <Chip variant="stamp" density="compact" color={carimbo.cor}>
            {carimbo.rotulo}
          </Chip>
          <span className="tabular-nums">{formatDate(pedido.criadoEm, "datetime")}</span>
        </>
      }
      description={`Entrega em ${pedido.cidade}, pela transportadora da rota 3.`}
      primaryAction={{
        id: "despachar",
        label: "Despachar",
        icon: <TruckIcon aria-hidden />,
        disabled: aberto ? false : "O pedido já saiu da separação.",
        onSelect: () => {
          setSituacao("despachado");
          toast.success(`Pedido ${pedido.codigo} despachado`);
        },
      }}
      actions={[
        {
          id: "cliente",
          label: "Abrir cliente",
          icon: <UserIcon aria-hidden />,
          href: "#clientes",
        },
        {
          id: "imprimir",
          label: "Imprimir",
          icon: <PrinterIcon aria-hidden />,
          onSelect: () => toast("Etiqueta enviada à impressora"),
        },
        {
          id: "cancelar",
          label: "Cancelar pedido",
          icon: <XIcon aria-hidden />,
          destructive: true,
          disabled: aberto ? false : "Só dá para cancelar um pedido em separação.",
          confirm: {
            title: `Cancelar o pedido ${pedido.codigo}?`,
            description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
          },
          onSelect: () => setSituacao("cancelado"),
        },
      ]}
    >
      <ItensDoPedido pedido={pedido} />
    </Page>
  );
}
