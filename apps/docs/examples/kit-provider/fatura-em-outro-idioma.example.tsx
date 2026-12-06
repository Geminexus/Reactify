import { Card, KitProvider, Stack, useFormat } from "@geminexus/reactify";

interface Fatura {
  numero: string;
  cliente: string;
  vencimento: string;
  valor: number;
}

const nacional: Fatura = {
  numero: "FT-2026-0318",
  cliente: "Mercado Bom Preço",
  vencimento: "2026-04-10",
  valor: 1284.9,
};

const exportacao: Fatura = {
  numero: "FT-2026-0319",
  cliente: "Harbor Foods Inc.",
  vencimento: "2026-04-15",
  valor: 2450,
};

function CartaoDaFatura({ fatura, rotulos }: { fatura: Fatura; rotulos: [string, string] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <Card title={fatura.numero} subtitle={fatura.cliente} className="w-full">
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">{rotulos[0]}</dt>
        <dd className="m-0 tabular-nums">{formatDate(fatura.vencimento, "date")}</dd>
        <dt className="text-muted-foreground">{rotulos[1]}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatNumber("currency", fatura.valor)}</dd>
      </dl>
    </Card>
  );
}

export default function FaturaEmOutroIdioma() {
  return (
    <Stack direction={{ base: "vertical", md: "horizontal" }} className="w-full">
      {/* No provider do app: pt-BR e real. */}
      <CartaoDaFatura fatura={nacional} rotulos={["Vencimento", "Valor"]} />
      {/* Só este quadro em inglês e dólar; o resto da tela segue o app. */}
      <div lang="en-US" className="w-full">
        <KitProvider locale="en-US" currency="USD">
          <CartaoDaFatura fatura={exportacao} rotulos={["Due date", "Amount"]} />
        </KitProvider>
      </div>
    </Stack>
  );
}
