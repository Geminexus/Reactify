import { Menubar, toast } from "@geminexus/reactify";
import { FilePlusIcon, PrinterIcon, Trash2Icon } from "lucide-react";

export default function Pedidos() {
  return (
    <Menubar
      menus={[
        {
          id: "arquivo",
          label: "Arquivo",
          actions: [
            {
              id: "novo",
              label: "Novo pedido",
              icon: <FilePlusIcon aria-hidden />,
              shortcut: "mod+n",
              onSelect: () => toast.success("Pedido 1043 criado."),
            },
            {
              id: "imprimir",
              label: "Imprimir",
              icon: <PrinterIcon aria-hidden />,
              shortcut: "mod+p",
              onSelect: () => toast.info("Enviado para a impressora."),
            },
            { type: "separator", id: "fio" },
            {
              id: "excluir",
              label: "Excluir pedido",
              icon: <Trash2Icon aria-hidden />,
              destructive: true,
              // A pergunta abre antes de a ação rodar.
              confirm: {
                title: "Excluir o pedido 1042?",
                description: "A exclusão não tem volta.",
              },
              onSelect: () => toast.success("Pedido 1042 excluído."),
            },
          ],
        },
        {
          id: "editar",
          label: "Editar",
          actions: [
            {
              id: "desfazer",
              label: "Desfazer",
              shortcut: "mod+z",
              onSelect: () => toast.info("Última mudança desfeita."),
            },
            {
              id: "duplicar",
              label: "Duplicar pedido",
              // O motivo aparece abaixo do rótulo.
              disabled: "Salve o pedido antes de duplicar.",
              onSelect: () => {},
            },
          ],
        },
        {
          id: "ajuda",
          label: "Ajuda",
          actions: [
            // Com `href`, o item é um link de verdade, pelo router do app.
            { id: "atalhos", label: "Atalhos de teclado", href: "/recursos/utilitarios" },
          ],
        },
      ]}
    />
  );
}
