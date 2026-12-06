import { CheckboxField } from "@geminexus/reactify";

export default function InvoiceByEmail() {
  return (
    <CheckboxField
      className="w-full max-w-sm"
      label="Enviar a nota fiscal por e-mail"
      hint="Vai para compras@bompreco.com.br."
      defaultValue
    />
  );
}
