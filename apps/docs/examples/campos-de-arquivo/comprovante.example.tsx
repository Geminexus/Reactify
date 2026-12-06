import { FileField } from "@geminexus/reactify";

export default function PaymentReceipt() {
  return (
    <FileField
      className="w-full max-w-md"
      label="Comprovante de pagamento"
      accept=".pdf,image/*"
      maxSize={5_000_000}
      hint="PDF ou imagem, até 5 MB."
    />
  );
}
