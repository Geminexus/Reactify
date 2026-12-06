import { Alert } from "@geminexus/reactify";

export default function DensityAndStripe() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Alert tone="warning" density="compact" border="start" title="Cadeira ergonômica">
        3 unidades no estoque; o mínimo é 10.
      </Alert>
      <Alert tone="warning" density="compact" border="start" title="Mesa de reunião">
        1 unidade no estoque; o mínimo é 4.
      </Alert>
      <Alert tone="danger" density="compact" border="start" title="Gaveteiro com rodízio">
        Sem estoque desde 2 de dezembro.
      </Alert>
    </div>
  );
}
