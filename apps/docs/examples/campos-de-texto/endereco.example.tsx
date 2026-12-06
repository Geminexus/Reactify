import { TextField } from "@geminexus/reactify";

export default function DeliveryAddress() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CEP" mask="cep" defaultValue="30140071" autoComplete="postal-code" />
      <TextField label="Número" defaultValue="1250" />
      <TextField label="Complemento" hint="Opcional." clearable defaultValue="Loja 3" />
    </div>
  );
}
