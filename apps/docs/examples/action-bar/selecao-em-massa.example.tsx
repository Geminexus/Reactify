import { ActionBar, CheckboxField, toast, TruncatedText, useFormat } from "@geminexus/reactify";
import { CheckCheckIcon, DownloadIcon, MailIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { faturasEmAberto } from "./faturas";

export default function CobrancaEmLote() {
  const [marcadas, setMarcadas] = useState<string[]>(["2026-0411", "2026-0413"]);
  const { formatNumber, formatCount } = useFormat();
  const total = faturasEmAberto
    .filter((fatura) => marcadas.includes(fatura.numero))
    .reduce((soma, fatura) => soma + fatura.valor, 0);
  const quantas = formatCount(marcadas.length);
  const nenhuma = marcadas.length === 0 ? "Marque ao menos uma fatura." : false;
  return (
    <div className="flex w-full flex-col gap-3">
      {/* O início diz o que a ação vai alcançar; as ações agem sobre a seleção. */}
      <ActionBar
        variant="bar"
        aria-label="Ações das faturas marcadas"
        primaryAction={{
          id: "cobrar",
          label: "Enviar cobrança",
          icon: <MailIcon aria-hidden />,
          disabled: nenhuma,
          onSelect: () => toast.success(`Cobrança enviada para ${quantas} clientes`),
        }}
        actions={[
          {
            id: "pagas",
            label: "Marcar como pagas",
            icon: <CheckCheckIcon aria-hidden />,
            disabled: nenhuma,
            onSelect: () => toast.success(`${quantas} faturas marcadas como pagas`),
          },
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            disabled: nenhuma,
            onSelect: () => toast("Exportando a planilha"),
          },
          {
            id: "excluir",
            label: "Excluir faturas",
            icon: <Trash2Icon aria-hidden />,
            destructive: true,
            disabled: nenhuma,
            confirm: {
              title: `Excluir ${quantas} faturas?`,
              description: "Os boletos enviados deixam de valer. Não dá para desfazer.",
            },
            onSelect: () => {
              toast.success(`${quantas} faturas excluídas`);
              setMarcadas([]);
            },
          },
        ]}
      >
        <TruncatedText
          className="tabular-nums"
          text={
            marcadas.length === 0
              ? "Nenhuma fatura marcada"
              : `${quantas} marcadas · ${formatNumber("currency", total)}`
          }
        />
      </ActionBar>
      <CheckboxField
        label="Faturas em aberto"
        options={faturasEmAberto.map((fatura) => ({
          value: fatura.numero,
          label: `${fatura.numero} · ${fatura.cliente}`,
          description: formatNumber("currency", fatura.valor),
        }))}
        value={marcadas}
        onChange={setMarcadas}
      />
    </div>
  );
}
