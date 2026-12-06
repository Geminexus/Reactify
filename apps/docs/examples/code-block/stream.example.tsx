import { Button, CodeBlock } from "@geminexus/reactify";
import { PlayIcon } from "lucide-react";
import { useEffect, useState } from "react";

const script = `type Invoice = { id: string; total: number; paid: boolean };

// Soma o que ainda falta receber dos clientes.
export function openBalance(invoices: Invoice[]): number {
  return invoices
    .filter((invoice) => !invoice.paid)
    .reduce((sum, invoice) => sum + invoice.total, 0);
}`;

export default function StreamedCode() {
  const [length, setLength] = useState(script.length);
  const streaming = length < script.length;
  // O código chega aos poucos, como a resposta de um assistente.
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setLength((current) => current + 6), 30);
    return () => clearTimeout(timer);
  }, [length, streaming]);
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Button
        variant="outlined"
        color="neutral"
        size="sm"
        prependIcon={<PlayIcon aria-hidden />}
        disabled={streaming ? "O código ainda está chegando." : undefined}
        onClick={() => setLength(0)}
      >
        Gerar de novo
      </Button>
      <CodeBlock
        className="w-full"
        code={script.slice(0, length)}
        language="ts"
        title="saldo-em-aberto.ts"
      />
    </div>
  );
}
