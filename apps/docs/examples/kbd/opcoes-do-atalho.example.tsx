import { Button, Kbd, SwitchField, TextareaField, useShortcut } from "@geminexus/reactify";
import { useState } from "react";

export default function SaveNoteShortcut() {
  const [note, setNote] = useState("Entregar na portaria, das 8h às 17h.");
  const [savedNote, setSavedNote] = useState(note);
  const [shortcutsOn, setShortcutsOn] = useState(true);
  const dirty = note !== savedNote;
  const save = () => setSavedNote(note);

  // #region opcoes
  // Dois atalhos para a mesma ação; `enabled` desliga sem tirar o hook.
  useShortcut(["mod+s", "mod+enter"], save, { enabled: shortcutsOn && dirty });
  // #endregion

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TextareaField
        label="Observação da entrega"
        value={note}
        onChange={(value) => setNote(value ?? "")}
        rows={3}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="flat"
          color="primary"
          disabled={dirty ? false : "Nada mudou desde o último salvamento."}
          onClick={save}
        >
          Salvar observação
        </Button>
        <span className="flex items-center gap-2 text-meta text-muted-foreground">
          <Kbd keys="mod+s" size="sm" /> ou <Kbd keys="mod+enter" size="sm" />
        </span>
        <span className="text-meta text-muted-foreground" role="status">
          {dirty ? "Alterações não salvas" : "Tudo salvo"}
        </span>
      </div>
      <SwitchField
        label="Atalhos de teclado nesta tela"
        value={shortcutsOn}
        onChange={setShortcutsOn}
      />
    </div>
  );
}
