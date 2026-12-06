import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react";

/** As ações de um pedido: as mesmas no menu à vista e no clique direito. */
export function acoesDoPedido(codigo: string, separado: boolean): ActionConfig[] {
  return [
    {
      id: "editar",
      label: "Editar pedido",
      icon: <PencilIcon aria-hidden />,
      onSelect: () => toast(`Editando o pedido ${codigo}`),
    },
    {
      id: "duplicar",
      label: "Duplicar",
      icon: <CopyIcon aria-hidden />,
      onSelect: () => toast(`Cópia de ${codigo} criada como rascunho`),
    },
    {
      id: "etiqueta",
      label: "Imprimir etiqueta",
      icon: <PrinterIcon aria-hidden />,
      disabled: separado ? false : "O pedido ainda não foi separado.",
      onSelect: () => toast(`Imprimindo a etiqueta de ${codigo}`),
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: {
        title: `Cancelar o pedido ${codigo}?`,
        description: "Os itens voltam ao estoque e o cliente recebe o aviso.",
        confirmLabel: "Cancelar pedido",
      },
      onSelect: () => toast.success(`Pedido ${codigo} cancelado`),
    },
  ];
}

/** As ações de um arquivo anexado. */
export function acoesDoArquivo(nome: string): ActionConfig[] {
  return [
    {
      id: "baixar",
      label: "Baixar",
      icon: <DownloadIcon aria-hidden />,
      onSelect: () => toast(`Baixando ${nome}`),
    },
    {
      id: "excluir",
      label: "Excluir arquivo",
      icon: <Trash2Icon aria-hidden />,
      destructive: true,
      confirm: { title: `Excluir ${nome}?`, description: "O arquivo sai do pedido." },
      onSelect: () => toast.success(`${nome} excluído`),
    },
  ];
}
