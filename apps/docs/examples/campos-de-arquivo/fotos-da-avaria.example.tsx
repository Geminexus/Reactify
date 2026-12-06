import { FileField } from "@geminexus/reactify";

// O arquivo fora da regra fica na lista com o motivo, fora do valor.
export default function DamagePhotos() {
  return (
    <FileField
      className="w-full max-w-md"
      label="Fotos da avaria na entrega"
      multiple
      accept="image/*"
      maxSize={2_000_000}
      maxFiles={3}
      hint="Até 3 fotos, de até 2 MB cada."
    />
  );
}
