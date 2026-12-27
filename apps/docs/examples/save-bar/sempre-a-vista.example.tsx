import { SaveBar, TextareaField, useDraft } from "@geminexus/reactify";
import { useState } from "react";

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
async function saveNote(note: string) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return note;
}

export default function OrderNote() {
  const [saved, setSaved] = useState("Entregar pela portaria lateral, das 9h às 12h.");
  const { draft, setDraft, dirty, reset, commit } = useDraft(saved);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TextareaField
        label="Observação do pedido PED-1042"
        rows={4}
        value={draft}
        onChange={(value) => setDraft(value ?? "")}
      />
      {/* `persistent`: sem alteração, a barra segue à vista com "Alterações
          salvas" e os botões desabilitados; a pessoa sabe o estado o tempo todo. */}
      <SaveBar
        persistent
        placement="bottom-end"
        dirty={dirty}
        onDiscard={reset}
        onSave={async () => {
          setSaved(await saveNote(draft));
          commit(draft);
        }}
      />
    </div>
  );
}
