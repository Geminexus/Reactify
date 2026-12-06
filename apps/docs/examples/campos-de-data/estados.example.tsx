import { DateField } from "@geminexus/reactify";

export default function OrderDates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <DateField
        label="Data do pedido"
        defaultValue={new Date(2026, 11, 2)}
        readonly
        hint="Registrada na abertura do pedido."
      />
      <DateField label="Data da entrega" disabled hint="Agende depois da separação do estoque." />
      <DateField
        label="Vencimento da fatura"
        defaultValue={new Date(2026, 10, 20)}
        required
        error="O vencimento não pode ser antes da data do pedido."
      />
    </div>
  );
}
