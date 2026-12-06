import { Button, FormBuilder, toast, type CustomFieldProps } from "@geminexus/reactify";
import { z } from "zod";

const presets = [
  { label: "Abertura", time: "08:00" },
  { label: "Almoço", time: "12:30" },
  { label: "Fim do dia", time: "17:00" },
];

// O controle próprio: o input leva o `id` (o rótulo e o foco do erro chegam
// nele) e cita a ajuda e o erro pelo `describedBy`; os atalhos preenchem.
function PickupTime({
  id,
  name,
  value,
  onChange,
  onBlur,
  error,
  describedBy,
  disabled,
  readonly,
}: CustomFieldProps) {
  const time = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2">
      <input
        id={id}
        name={name}
        type="time"
        value={time}
        disabled={disabled}
        readOnly={readonly}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="h-11 w-36 rounded-sm border border-input bg-transparent px-2.5 text-body text-foreground tabular-nums aria-invalid:border-destructive md:h-9"
      />
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.time}
            size="sm"
            variant={time === preset.time ? "tonal" : "outlined"}
            aria-pressed={time === preset.time}
            disabled={disabled || readonly}
            onClick={() => onChange(preset.time)}
          >
            {preset.label} · {preset.time}
          </Button>
        ))}
      </div>
    </div>
  );
}

const pickupSchema = z.object({
  carrier: z.string().min(2, "Informe a transportadora."),
  pickupTime: z
    .string({ error: "Escolha o horário da coleta." })
    .min(1, "Escolha o horário da coleta."),
});

export default function CarrierPickup() {
  return (
    <FormBuilder
      className="w-full max-w-lg"
      schema={pickupSchema}
      defaultValues={{ carrier: "Rápido Sul" }}
      fields={[
        { name: "carrier", type: "text", label: "Transportadora" },
        {
          name: "pickupTime",
          type: "text",
          label: "Horário da coleta",
          hint: "O motorista chega até 30 minutos depois.",
          component: PickupTime,
        },
      ]}
      submitLabel="Agendar coleta"
      onSubmit={(values) => {
        toast.success(`Coleta agendada para ${values.pickupTime}`);
      }}
    />
  );
}
