import { Button, Card, Stack, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";

const fatura = { numero: "FT-2026-0331", subtotal: 1200, frete: 39.9, desconto: 60 };

export default function RodapeDaFatura() {
  const { formatNumber } = useFormat();
  const total = fatura.subtotal + fatura.frete - fatura.desconto;
  return (
    <Card title={`Fatura ${fatura.numero}`} subtitle="Mercado Bom Preço" className="w-full">
      {/* Pilha abaixo de 768px (`md`); dele para cima, totais à esquerda e ações à direita. */}
      <Stack
        direction={{ base: "vertical", md: "horizontal" }}
        justify="between"
        align={{ base: "stretch", md: "end" }}
        gap="lg"
      >
        <Stack gap="xs">
          <span className="text-meta text-muted-foreground tabular-nums">
            Subtotal {formatNumber("currency", fatura.subtotal)} · frete{" "}
            {formatNumber("currency", fatura.frete)} · desconto{" "}
            {formatNumber("currency", fatura.desconto)}
          </span>
          <span className="text-title font-semibold tabular-nums">
            {formatNumber("currency", total)}
          </span>
        </Stack>
        <Stack direction="horizontal" gap="sm">
          <Button prependIcon={<DownloadIcon aria-hidden />}>Baixar PDF</Button>
          <Button
            variant="flat"
            color="primary"
            prependIcon={<SendIcon aria-hidden />}
            onClick={() => toast.success(`Fatura ${fatura.numero} enviada ao cliente`)}
          >
            Enviar ao cliente
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
