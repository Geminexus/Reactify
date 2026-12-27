import { Button, SaveBar, TextField, useDraft, useUnsavedChanges } from "@geminexus/reactify";
import { ArrowLeftIcon } from "lucide-react";
import { useState } from "react";

export default function CustomerName() {
  const [saved, setSaved] = useState("Mercado Bom Preço");
  const [left, setLeft] = useState(false);
  const { draft, setDraft, dirty, reset, commit } = useDraft(saved);
  // Com `dirty`, o navegador pergunta antes de fechar a aba (a `SaveBar` já
  // liga isso sozinha); o `confirmLeave` cobre a saída dentro do app.
  const { confirmLeave } = useUnsavedChanges(dirty);

  if (left) {
    return (
      <div className="flex w-full max-w-md flex-col items-start gap-3">
        <p className="text-body text-muted-foreground">Você voltou para a lista de clientes.</p>
        <Button variant="outlined" onClick={() => setLeft(false)}>
          Abrir o cliente de novo
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Button
        variant="text"
        className="self-start"
        prependIcon={<ArrowLeftIcon aria-hidden />}
        onClick={async () => {
          // Sem alteração, sai na hora; com alteração, pergunta antes.
          if (!(await confirmLeave())) return;
          reset();
          setLeft(true);
        }}
      >
        Clientes
      </Button>
      <TextField
        label="Nome do cliente"
        value={draft}
        onChange={(value) => setDraft(value ?? "")}
      />
      <SaveBar
        placement="bottom-end"
        dirty={dirty}
        onDiscard={reset}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
          commit(draft);
        }}
      />
    </div>
  );
}
