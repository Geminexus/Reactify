import { QrCode } from "@geminexus/reactify";

const ticket = "https://loja.example.com/ingressos/8842";

export default function Margem() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      <figure className="m-0 flex flex-col items-center gap-1.5">
        <QrCode value={ticket} size={148} label="Código QR do ingresso, com a margem padrão" />
        <figcaption className="text-meta text-muted-foreground">margin 4 (padrão)</figcaption>
      </figure>
      <figure className="m-0 flex flex-col items-center gap-1.5">
        {/* Sem margem própria: o quadro branco em volta faz a zona de silêncio. */}
        <div className="rounded-lg bg-white p-4">
          <QrCode value={ticket} size={116} margin={0} label="Código QR do ingresso, sem margem" />
        </div>
        <figcaption className="text-meta text-muted-foreground">
          margin 0, num quadro branco
        </figcaption>
      </figure>
    </div>
  );
}
