import { Card, DescriptionList, Stack } from "@geminexus/reactify";

const delivery = [
  { label: "Transportadora", value: "Rápido Sul Logística" },
  { label: "Código de rastreio", value: "BR482193057SP" },
  { label: "Saída do estoque", value: "Centro de distribuição de Campinas" },
  { label: "Volumes", value: "3 caixas, 12,4 kg" },
];

export default function LayoutByWidth() {
  return (
    <Stack gap="md" className="w-full">
      {/* O mesmo layout nos dois cartões: o estreito empilha, o largo põe lado a lado. */}
      <Card className="w-full max-w-xs" title="Entrega" subtitle="Cartão estreito">
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={delivery} />
      </Card>
      <Card className="w-full" title="Entrega" subtitle="Cartão largo">
        {/* #region layout */}
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={delivery} />
        {/* #endregion */}
      </Card>
    </Stack>
  );
}
