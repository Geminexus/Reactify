import { Button, Card, LoadingOverlay, TextField } from "@geminexus/reactify";
import { useState } from "react";

export default function Salvar() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    // Uma gravação de mentira, só para o exemplo.
    setTimeout(() => setSaving(false), 2400);
  };
  return (
    <LoadingOverlay
      loading={saving}
      label="Salvando o cliente"
      className="w-full max-w-sm rounded-xl"
    >
      <Card
        title="Dados do cliente"
        actions={
          <Button color="primary" onClick={save}>
            Salvar
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <TextField label="Nome" defaultValue="Mercearia Aurora" />
          <TextField label="Cidade" defaultValue="Recife" />
        </div>
      </Card>
    </LoadingOverlay>
  );
}
