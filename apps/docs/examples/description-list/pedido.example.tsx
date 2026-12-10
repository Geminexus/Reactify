import { Card, Chip, DescriptionList, useFormat } from "@geminexus/reactify";

export default function OrderDetails() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <Card className="w-full max-w-xl" title="Pedido #4821" subtitle="Feito pelo site">
      {/* #region pedido */}
      <DescriptionList
        items={[
          { label: "Cliente", value: "Ana Souza" },
          {
            label: "Situação",
            value: (
              <Chip variant="tonal" color="success">
                Pago
              </Chip>
            ),
          },
          { label: "Entrega prevista", value: formatDate(new Date(2026, 11, 14), "date") },
          { label: "Cupom", value: undefined },
          { label: "Total", value: formatNumber("currency", 182.4) },
        ]}
      />
      {/* #endregion */}
    </Card>
  );
}
