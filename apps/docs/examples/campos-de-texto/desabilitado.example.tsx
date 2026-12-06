import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
export default function LockedInvoice() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField
        label="Razão social"
        defaultValue="Padaria Bom Pão"
        disabled
        hint="Vem do cadastro na Receita: atualize por lá."
      />
      <TextareaField
        label="Observações da fatura"
        disabled
        hint="A fatura já foi enviada ao cliente."
      />
      <SecretField
        label="Chave da API de cobrança"
        disabled
        hint="Só quem administra a conta troca a chave."
      />
      <OtpField label="Código de liberação" length={4} disabled hint="Pedido sem pendência." />
      <NumberField
        label="Parcelas"
        defaultValue={1}
        disabled
        hint="Pagamento por Pix é sempre à vista."
      />
      <CurrencyField
        label="Desconto"
        defaultValue={0}
        disabled
        hint="O cupom já aplicado não soma com outro desconto."
      />
    </div>
  );
}
