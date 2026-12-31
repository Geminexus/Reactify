import { Card, Link, QrCode, Text } from "@geminexus/reactify";

const tracking = "https://loja.example.com/rastreio/BR-4F2A9C";

export default function Pedido() {
  return (
    <Card
      title="Pedido 1042"
      subtitle="Saiu para entrega hoje, às 9h40."
      className="w-full max-w-sm"
    >
      <div className="flex flex-wrap items-center gap-4">
        <QrCode value={tracking} size={128} label="Código QR do rastreio do pedido 1042" />
        <div className="flex min-w-40 flex-1 flex-col gap-2">
          <Text>Aponte a câmera para acompanhar a entrega no celular.</Text>
          {/* O mesmo destino como link: o código não se lê com os olhos. */}
          <Link href={tracking}>Abrir o rastreio</Link>
        </div>
      </div>
    </Card>
  );
}
