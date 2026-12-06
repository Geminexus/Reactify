import { TextField } from "@geminexus/reactify";

export default function SupplierContact() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CNPJ" mask="cnpj" defaultValue="12345678000190" />
      <TextField label="Telefone" mask="phone" inputType="tel" hint="Com DDD." />
      <TextField label="Site" prefix="https://" inputType="url" defaultValue="bompreco.com.br" />
      <TextField
        label="Código de rastreio"
        counter={13}
        defaultValue="BR123456789"
        hint="Como vem na etiqueta da transportadora."
      />
    </div>
  );
}
