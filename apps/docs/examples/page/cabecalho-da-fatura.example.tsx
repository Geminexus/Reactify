import { Breadcrumbs, Chip, PageHeader, useFormat } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";

const fatura = {
  numero: "FT-2026-0318",
  cliente: "Mercado Bom Preço",
  vencimento: "2026-03-10",
  valor: 1284.9,
};

export default function CabecalhoDaFatura() {
  const { formatDate, formatNumber } = useFormat();
  return (
    // O cabeçalho da `Page` sozinho, sobre uma tela que monta o próprio corpo.
    <div className="flex w-full flex-col gap-4 p-4">
      <PageHeader
        headerVariant="surface"
        breadcrumbsPlacement="bottom"
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Faturas", href: "#faturas" },
              { label: fatura.cliente, href: "#clientes" },
              { label: fatura.numero },
            ]}
          />
        }
        title={`Fatura ${fatura.numero}`}
        meta={
          <>
            <Chip variant="stamp" density="compact" color="warning">
              Vencida
            </Chip>
            <span className="tabular-nums">
              venceu em {formatDate(fatura.vencimento, "date")} ·{" "}
              {formatNumber("currency", fatura.valor)}
            </span>
          </>
        }
        primaryAction={{
          id: "cobrar",
          label: "Enviar cobrança",
          icon: <SendIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "baixar",
            label: "Baixar PDF",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      />
      <p className="m-0 text-body text-muted-foreground">
        {fatura.cliente} foi avisado por e-mail no vencimento.
      </p>
    </div>
  );
}
