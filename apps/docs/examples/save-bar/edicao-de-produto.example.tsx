import {
  CurrencyField,
  NumberField,
  SaveBar,
  TextareaField,
  TextField,
  confirm,
  toast,
  useDraft,
} from "@geminexus/reactify";

import { saveProduct, savedProduct } from "./produto";

export default function ProductEdit() {
  // O rascunho guarda o salvo (a base) e o editado: `dirty` sai da diferença.
  const { draft, setDraft, dirty, reset, commit } = useDraft(savedProduct);
  return (
    // A tela ocupa a altura toda: a barra fica no pé dela, sobre o que rola.
    <div className="flex h-full flex-col gap-4 p-4">
      <p className="text-title text-foreground">Editar produto</p>
      <TextField
        label="Nome"
        value={draft.name}
        onChange={(name) => setDraft((current) => ({ ...current, name }))}
      />
      <div className="grid grid-cols-2 gap-4">
        <CurrencyField
          label="Preço"
          value={draft.price}
          onChange={(price) => setDraft((current) => ({ ...current, price }))}
        />
        <NumberField
          label="Estoque mínimo"
          suffix="un."
          min={0}
          value={draft.minStock}
          onChange={(minStock) => setDraft((current) => ({ ...current, minStock }))}
        />
      </div>
      <TextareaField
        label="Descrição"
        rows={4}
        counter={280}
        value={draft.description}
        onChange={(description) => setDraft((current) => ({ ...current, description }))}
      />
      <SaveBar
        className="mt-auto"
        dirty={dirty}
        onSave={async () => {
          await saveProduct(draft);
          commit(draft);
          toast.success("Produto atualizado");
        }}
        onDiscard={async () => {
          const confirmed = await confirm({
            title: "Descartar as alterações?",
            description: "O produto volta ao que estava salvo.",
            confirmLabel: "Descartar",
            destructive: true,
          });
          if (confirmed) reset();
        }}
      />
    </div>
  );
}
