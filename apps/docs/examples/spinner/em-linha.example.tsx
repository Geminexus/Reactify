import { Spinner } from "@geminexus/reactify";

export default function EmLinha() {
  return (
    <div className="flex flex-col gap-3">
      {/* Sem `size`, o indicador tem a altura da letra. O texto ao lado já diz
          o que carrega: `label={null}` o deixa decorativo. */}
      <p className="m-0 flex items-center gap-2 text-body text-muted-foreground">
        <Spinner label={null} />
        Calculando o frete para o CEP 01310-100
      </p>
      <p className="m-0 flex items-center gap-2 text-title text-foreground">
        <Spinner label={null} />
        Sincronizando o estoque
      </p>
      <p className="m-0 flex items-center gap-2 text-meta text-muted-foreground">
        <Spinner label={null} />
        Conferindo 128 pedidos
      </p>
    </div>
  );
}
