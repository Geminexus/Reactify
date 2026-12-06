import { TruncatedText } from "@geminexus/reactify";

export default function CustomerName() {
  return (
    <div className="flex w-64 flex-col gap-1 rounded-lg border border-border p-3">
      <span className="text-meta text-muted-foreground">Cliente</span>
      <TruncatedText
        className="text-ui"
        text="Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda."
      />
    </div>
  );
}
