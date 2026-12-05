import { Label, Textarea } from "@geminexus/reactify/primitives";

export default function ObservacoesDaEntrega() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="observacoes">Observações da entrega</Label>
      <Textarea id="observacoes" placeholder="Portão azul; tocar o interfone 12." />
    </div>
  );
}
