import { SaveBar, SwitchField, useDraft } from "@geminexus/reactify";
import { useState } from "react";

const savedSettings = {
  notifyCustomer: true,
  signatureRequired: false,
  allowPickup: true,
};

type Settings = typeof savedSettings;

const labels: Record<keyof Settings, string> = {
  notifyCustomer: "Avisar o cliente quando o pedido sair",
  signatureRequired: "Pedir assinatura na entrega",
  allowPickup: "Permitir retirada na loja",
};

export default function DeliverySettings() {
  // O salvo muda a cada envio; o `useDraft` o recebe como a nova base.
  const [saved, setSaved] = useState(savedSettings);
  const { draft, setDraft, dirty, reset } = useDraft(saved);
  const keys = Object.keys(labels) as (keyof Settings)[];
  const changed = keys.filter((key) => draft[key] !== saved[key]).length;
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {keys.map((key) => (
        <SwitchField
          key={key}
          label={labels[key]}
          value={draft[key]}
          onChange={(value) => setDraft((current) => ({ ...current, [key]: value === true }))}
        />
      ))}
      <SaveBar
        dirty={dirty}
        placement="bottom-end"
        slots={{
          text: ({ saving, saved }) => (
            <p className="text-ui text-foreground">
              {saved
                ? "Configurações salvas"
                : saving
                  ? "Salvando…"
                  : `${changed} ${changed === 1 ? "configuração alterada" : "configurações alteradas"}`}
            </p>
          ),
        }}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
        }}
        onDiscard={reset}
      />
    </div>
  );
}
