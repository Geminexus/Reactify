import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
export default function InvoiceWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField
        label="CNPJ"
        mask="cnpj"
        defaultValue="12345678000100"
        required
        error="O CNPJ não confere: revise os dígitos."
      />
      <TextareaField
        label="Observações da fatura"
        counter={120}
        defaultValue="Pagamento em duas parcelas, com 30 e 60 dias, boleto enviado para o financeiro e cópia para o setor de compras da loja do centro."
        error="Use até 120 caracteres."
      />
      <SecretField
        label="Senha do portal do cliente"
        defaultValue="1234"
        revealable
        error={["Use pelo menos 8 caracteres.", "Misture letras e números."]}
      />
      <OtpField
        label="Código de liberação"
        length={4}
        defaultValue="7311"
        error="Código errado. Peça um novo ao financeiro."
      />
      <NumberField label="Parcelas" defaultValue={14} max={12} error="Parcele em até 12 vezes." />
      <CurrencyField label="Valor da parcela" required error="Informe o valor da parcela." />
    </div>
  );
}
