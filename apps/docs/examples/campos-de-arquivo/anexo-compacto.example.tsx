import { FileField, TextField } from "@geminexus/reactify";

// Num formulário denso, a moldura de campo no lugar da área de soltar.
export default function ReturnRequest() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <TextField label="Número do pedido" defaultValue="4821" />
      <FileField
        label="Foto do produto"
        layout="input"
        accept="image/*"
        hint="Mostre o defeito de perto."
      />
    </div>
  );
}
