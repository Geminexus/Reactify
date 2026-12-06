import { ActionBar } from "@geminexus/reactify";

import { acoesDoPedido, enviarFaturaDoPedido } from "./pedido";

// A mesma barra em quatro larguras: cada uma recolhe só o que não cabe.
const larguras = [
  { rotulo: "Painel de 720 px", classe: "max-w-[720px]" },
  { rotulo: "Painel de 480 px", classe: "max-w-[480px]" },
  { rotulo: "Painel de 400 px", classe: "max-w-[400px]" },
  { rotulo: "Painel de 320 px", classe: "max-w-[320px]" },
];

export default function PrioridadeDoPedido() {
  return (
    <div className="flex w-full flex-col gap-5">
      {larguras.map(({ rotulo, classe }) => (
        <section
          key={rotulo}
          aria-label={rotulo}
          className={`flex w-full flex-col gap-2 ${classe}`}
        >
          <p className="text-meta text-muted-foreground">{rotulo}</p>
          <ActionBar variant="bar" primaryAction={enviarFaturaDoPedido} actions={acoesDoPedido} />
        </section>
      ))}
    </div>
  );
}
