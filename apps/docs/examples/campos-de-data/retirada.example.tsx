import { DateTimeField, toast, useFormat } from "@geminexus/reactify";

// A loja separa pedidos de 8 a 20 de dezembro, das 9h às 18h.
const abertura = new Date(2026, 11, 8, 9, 0);
const fechamento = new Date(2026, 11, 20, 18, 0);

export default function PickupSlot() {
  const { formatDate } = useFormat();
  return (
    <DateTimeField
      className="w-full max-w-xs"
      label="Retirada na loja"
      hint="De 8 a 20 de dezembro, a partir das 9h."
      // Os limites valem com a hora; a lista anda de 15 em 15 minutos.
      min={abertura}
      max={fechamento}
      step={15}
      defaultValue={new Date(2026, 11, 15, 14, 30)}
      clearable
      onChange={(quando) => {
        // O valor é um `Date`; limpar entrega `undefined`, e texto que não serve, um `Date` inválido.
        if (quando === undefined) toast.success("Retirada sem horário");
        else if (!Number.isNaN(quando.getTime())) {
          toast.success(`Retirada em ${formatDate(quando, "datetime")}`);
        }
      }}
    />
  );
}
