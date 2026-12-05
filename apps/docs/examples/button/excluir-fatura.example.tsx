import { Button, confirm, toast, useFormat } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

export default function ExcluirFatura() {
  const [excluida, setExcluida] = useState(false);
  const { formatNumber, formatDate } = useFormat();

  async function excluir() {
    const confirmado = await confirm({
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
      confirmLabel: "Excluir fatura",
      destructive: true,
    });
    if (!confirmado) return;
    setExcluida(true);
    toast.success("Fatura 2026-0412 excluída");
  }

  if (excluida) {
    return <p className="m-0 text-muted-foreground">A fatura 2026-0412 foi excluída.</p>;
  }
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Fatura 2026-0412</p>
        <p className="m-0 text-meta text-muted-foreground">
          Farmácia Vida Nova ·{" "}
          <span className="tabular-nums">{formatNumber("currency", 2075.4)}</span> · vence em{" "}
          {formatDate(new Date(2026, 11, 12), "date")}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        <Button variant="text">Reenviar boleto</Button>
        <Button
          variant="flat"
          color="destructive"
          prependIcon={<Trash2Icon aria-hidden />}
          onClick={excluir}
        >
          Excluir fatura
        </Button>
      </div>
    </div>
  );
}
