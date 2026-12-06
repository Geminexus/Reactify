import { Progress } from "@geminexus/reactify";

export default function BarAndRing() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Importando pedidos" value={40} showValue />
      <div className="flex flex-wrap items-center gap-6">
        <Progress type="circular" label="Sincronizando clientes" value={72} showValue />
        <Progress type="circular" label="Backup das faturas" value={100} showValue />
      </div>
    </div>
  );
}
