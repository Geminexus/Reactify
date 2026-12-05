import { Input, Label } from "@geminexus/reactify/primitives";

export default function EmailDaFatura() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="email-da-fatura">E-mail para a fatura</Label>
      <Input id="email-da-fatura" type="email" placeholder="financeiro@example.com" />
    </div>
  );
}
