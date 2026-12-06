import { ActionBar } from "@geminexus/reactify";

import { acoesDoPedido, enviarFaturaDoPedido } from "./pedido";

// A mesma barra em quatro larguras máximas: cada uma recolhe só o que não
// cabe. Numa tela mais estreita que o painel, ele fica com a largura dela.
const larguras = [
  { rotulo: "Painel de até 720 px", classe: "max-w-[720px]" },
  { rotulo: "Painel de até 480 px", classe: "max-w-[480px]" },
  { rotulo: "Painel de até 400 px", classe: "max-w-[400px]" },
  { rotulo: "Painel de até 320 px", classe: "max-w-[320px]" },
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
          <ActionBar variant="bar" primaryAction={enviarFaturaDoPedido} actions={acoesDoPedido}>
            PED-1044
          </ActionBar>
        </section>
      ))}
    </div>
  );
}
