import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// A fatura já emitida: os valores ficam à vista e focáveis, sem edição.
export default function IssuedInvoice() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="Razão social" defaultValue="Mercado Bom Preço Ltda." readonly />
      <TextareaField
        label="Observações da fatura"
        defaultValue="Pagamento em duas parcelas, com 30 e 60 dias."
        readonly
      />
      <SecretField
        label="Chave da API de cobrança"
        defaultValue="sk_live_4821"
        revealable
        readonly
      />
      <OtpField label="Código de liberação" length={4} defaultValue="7310" readonly />
      <NumberField label="Parcelas" defaultValue={2} readonly />
      <CurrencyField label="Total da fatura" defaultValue={4832.9} readonly />
    </div>
  );
}
