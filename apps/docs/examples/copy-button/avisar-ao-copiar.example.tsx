import { CopyButton, toast } from "@geminexus/reactify";

export default function CopyWithToast() {
  return (
    <div className="flex items-center gap-2 text-ui">
      <span>
        Cupom <code className="font-mono font-medium">FRETE10</code>
      </span>
      <CopyButton
        value="FRETE10"
        aria-label="Copiar o cupom FRETE10"
        // O ✓ já confirma; o aviso serve quando há algo a mais para dizer.
        onCopy={(text) => toast.success(`Cupom ${text} copiado. Vale até domingo.`)}
        onError={() => toast.error("Não deu para copiar. Selecione o cupom e copie à mão.")}
      />
    </div>
  );
}
