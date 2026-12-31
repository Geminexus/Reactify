import { Card, CopyButton, QrCode, Text } from "@geminexus/reactify";

// Uma carga de pagamento de mentira, do tamanho das de verdade: texto longo
// dá um código denso, que pede mais tamanho na tela.
const payment =
  "00020126580014br.gov.bcb.pix0136a1b2c3d4-e5f6-7890-abcd-ef12345678905204000053039865406248.905802BR5915MERCEARIA AURORA6006RECIFE62140510FATURA03186304A1B2";

export default function Fatura() {
  return (
    <Card
      title="Fatura de dezembro"
      subtitle="R$ 248,90, vence em 10 de janeiro."
      className="w-full max-w-xs"
    >
      <div className="flex flex-col gap-3">
        {/* `full` ocupa a largura do cartão: o código denso fica o maior possível. */}
        <QrCode value={payment} size="full" label="Código QR de pagamento da fatura de dezembro" />
        <div className="flex items-center gap-2">
          <Text size="meta" color="muted" className="min-w-0 flex-1">
            Sem câmera? Copie o código e cole no app do banco.
          </Text>
          <CopyButton value={payment} aria-label="Copiar o código de pagamento" />
        </div>
      </div>
    </Card>
  );
}
