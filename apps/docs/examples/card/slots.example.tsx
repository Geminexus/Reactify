import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

export default function InvoiceWithSlots() {
  const { formatNumber } = useFormat();
  return (
    <Card
      className="w-full max-w-md"
      title="Fatura 2026-11-0457"
      subtitle="Distribuidora Horizonte · 3 parcelas"
      actions={
        <Button variant="flat" color="primary">
          Pagar fatura
        </Button>
      }
      slots={{
        // O título ganha o estado ao lado; o kit mantém o elemento do título.
        title: ({ title }) => (
          <span className="inline-flex flex-wrap items-center gap-2">
            {title}
            <Chip color="warning" density="compact">
              Vence em 3 dias
            </Chip>
          </span>
        ),
        // O rodapé embrulha o padrão: o total à esquerda e a ação à direita.
        actions: (_vars, renderDefault) => (
          <>
            <span className="me-auto text-title tabular-nums">
              {formatNumber("currency", 2480)}
            </span>
            {renderDefault()}
          </>
        ),
      }}
    >
      <p className="text-ui text-pretty">A primeira parcela já foi paga por boleto.</p>
    </Card>
  );
}
