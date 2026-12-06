import { Progress } from "@geminexus/reactify";

export default function Indeterminate() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Gerando relatório de vendas" />
      <Progress type="circular" label="Calculando frete" />
    </div>
  );
}
