import { toast, type ActionConfig } from "@geminexus/reactify";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  PencilIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react";

export const enviarFatura: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura 2026-0412 enviada ao cliente"),
};

export const acoesDaFatura: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando a fatura"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "baixar",
    label: "Baixar PDF",
    icon: <DownloadIcon aria-hidden />,
    onSelect: () => toast("Baixando o PDF"),
  },
  {
    id: "arquivar",
    label: "Arquivar",
    icon: <ArchiveIcon aria-hidden />,
    onSelect: () => toast("Fatura arquivada"),
  },
  {
    id: "excluir",
    label: "Excluir fatura",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
    },
    onSelect: () => toast.success("Fatura 2026-0412 excluída"),
  },
];
