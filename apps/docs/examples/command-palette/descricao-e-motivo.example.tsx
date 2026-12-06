import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { CopyIcon, FileTextIcon, ReceiptIcon, Trash2Icon } from "lucide-react";

export default function DescriptionAndReason() {
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar ação na fatura…"
      trigger={<Button variant="outlined">Ações da fatura FAT-0931</Button>}
      groups={[
        {
          id: "fatura",
          label: "Fatura FAT-0931",
          items: [
            {
              id: "segunda-via",
              label: "Emitir segunda via",
              description: "Boleto novo com vencimento em 3 dias úteis",
              icon: <ReceiptIcon aria-hidden />,
              keywords: ["boleto", "reemitir"],
              onSelect: () => toast.success("Segunda via enviada ao cliente"),
            },
            {
              id: "duplicar",
              label: "Duplicar fatura",
              description: "Copia os itens para uma fatura em rascunho",
              icon: <CopyIcon aria-hidden />,
              onSelect: () => toast("Fatura FAT-0954 criada como rascunho"),
            },
            {
              id: "nota",
              label: "Emitir nota fiscal",
              icon: <FileTextIcon aria-hidden />,
              // Com motivo, a segunda linha diz por que não dá.
              disabled: "A nota sai depois que o pagamento cair.",
              onSelect: () => {},
            },
            {
              id: "excluir",
              label: "Excluir fatura",
              icon: <Trash2Icon aria-hidden />,
              destructive: true,
              keywords: ["apagar", "remover"],
              confirm: {
                title: "Excluir a fatura FAT-0931?",
                description: "Os itens e o histórico de cobrança se perdem.",
              },
              onSelect: () => toast("Fatura FAT-0931 excluída"),
            },
          ],
        },
      ]}
    />
  );
}
