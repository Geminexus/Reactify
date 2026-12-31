import { SplitButton, toast } from "@geminexus/reactify";
import { useState } from "react";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export default function Salvar() {
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    await wait(1200);
    setSaving(false);
    toast.success("Pedido 1042 salvo.");
  };
  return (
    <SplitButton
      variant="flat"
      color="primary"
      loading={saving}
      onClick={save}
      actions={[
        {
          id: "novo",
          label: "Salvar e criar outro",
          // A promessa deixa o item em andamento sozinho, sem estado no app.
          onSelect: async () => {
            await wait(1200);
            toast.success("Pedido 1042 salvo. Novo pedido aberto.");
          },
        },
        {
          id: "rascunho",
          label: "Salvar como rascunho",
          onSelect: () => toast.info("Rascunho guardado."),
        },
      ]}
    >
      Salvar pedido
    </SplitButton>
  );
}
