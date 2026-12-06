import { Progress } from "@geminexus/reactify";

export default function ValueText() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress
        label="Enviando fotos do produto"
        value={3}
        max={18}
        showValue
        formatValue={(value, max) => `${value} de ${max} arquivos`}
      />
      <Progress label="Conferindo itens do pedido" value={9} max={18} showValue />
    </div>
  );
}
