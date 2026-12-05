import { Button, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

export default function ExcluirFatura() {
  const [excluida, setExcluida] = useState(false);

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
          Farmácia Vida Nova · R$ 2.075,40 · vence em 12/12/2026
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
