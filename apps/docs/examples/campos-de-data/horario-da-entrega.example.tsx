import { TimeField, toast } from "@geminexus/reactify";

export default function DeliveryTime() {
  return (
    <TimeField
      className="w-full max-w-xs"
      label="Horário da entrega"
      hint="Entregamos das 8h às 18h."
      // A lista anda de 15 em 15 minutos dentro da faixa; a digitação aceita qualquer minuto dela.
      min="08:00"
      max="18:00"
      step={15}
      defaultValue="14:30"
      clearable
      onChange={(time) => {
        // O valor é o texto "HH:mm" em 24 horas; limpar entrega `undefined`.
        toast.success(time ? `Entrega às ${time}` : "Entrega sem horário");
      }}
    />
  );
}
