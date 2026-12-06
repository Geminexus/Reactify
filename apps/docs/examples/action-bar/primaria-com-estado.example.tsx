import { ActionBar, toast } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";
import { useState } from "react";

export default function EmitirNotas() {
  const [emitindo, setEmitindo] = useState(false);
  return (
    <div className="flex w-full flex-col gap-6">
      {/* Sem cliente com CNPJ, a primária explica o porquê. */}
      <ActionBar
        primaryAction={{
          id: "emitir",
          label: "Emitir notas",
          icon: <SendIcon aria-hidden />,
          disabled: "Cadastre o CNPJ do cliente para emitir.",
          onSelect: () => {},
        }}
        actions={[
          {
            id: "baixar",
            label: "Baixar rascunho",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => toast("Baixando o rascunho"),
          },
        ]}
        overflowBelow={false}
      >
        Pedido PED-1044
      </ActionBar>
      {/* Em andamento: a primária fica bloqueada, com o indicador. */}
      <ActionBar
        primaryAction={{
          id: "emitir",
          label: "Emitir notas",
          icon: <SendIcon aria-hidden />,
          loading: emitindo,
          onSelect: () => {
            setEmitindo(true);
            setTimeout(() => {
              setEmitindo(false);
              toast.success("3 notas emitidas");
            }, 1500);
          },
        }}
        overflowBelow={false}
      >
        Pedido PED-1042
      </ActionBar>
    </div>
  );
}
