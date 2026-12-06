import { Progress } from "@geminexus/reactify";

export default function ProgressColors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Importando produtos" value={60} showValue />
      <Progress label="Meta de vendas do mês" value={92} showValue color="success" />
      <Progress label="Espaço do armazém ocupado" value={85} showValue color="warning" />
      <Progress label="Limite de crédito usado" value={98} showValue color="danger" />
    </div>
  );
}
