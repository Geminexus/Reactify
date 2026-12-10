import { Card, DescriptionList, KitDefaults, useFormat } from "@geminexus/reactify";

export default function Customization() {
  const { formatNumber } = useFormat();
  return (
    <Card className="w-full max-w-xl" title="Resumo do pedido">
      {/* #region customizacao */}
      <KitDefaults
        value={{
          DescriptionList: { density: "compact", classNames: { value: "text-right tabular-nums" } },
        }}
      >
        <DescriptionList
          items={[
            { label: "Produtos (3)", value: formatNumber("currency", 164.9) },
            { label: "Frete", value: formatNumber("currency", 17.5) },
            {
              id: "total",
              label: "Total",
              value: formatNumber("currency", 182.4),
              className: "border-t border-border",
            },
          ]}
          slots={{
            value: ({ item }, renderDefault) =>
              item.id === "total" ? <strong>{renderDefault()}</strong> : renderDefault(),
          }}
        />
      </KitDefaults>
      {/* #endregion */}
    </Card>
  );
}
