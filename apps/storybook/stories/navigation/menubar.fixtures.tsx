import { DownloadIcon, FilePlusIcon, PrinterIcon, Trash2Icon } from "lucide-react";

import type { MenubarMenuConfig } from "@geminexus/reactify/components/navigation/menubar/menubar";

/** Os menus de uma tela de pedidos: ações, atalhos, fio, submenu e item de ligar. */
export function orderMenus(
  handlers: {
    onNew?: () => void;
    onUndo?: () => void;
    onSidebar?: (checked: boolean) => void;
  } = {},
): MenubarMenuConfig[] {
  return [
    {
      id: "arquivo",
      label: "Arquivo",
      actions: [
        {
          id: "novo",
          label: "Novo pedido",
          icon: <FilePlusIcon aria-hidden />,
          shortcut: "mod+n",
          onSelect: handlers.onNew ?? (() => {}),
        },
        {
          id: "imprimir",
          label: "Imprimir",
          icon: <PrinterIcon aria-hidden />,
          shortcut: "mod+p",
          onSelect: () => {},
        },
        { type: "separator", id: "fio-exportar" },
        {
          type: "submenu",
          id: "exportar",
          label: "Exportar",
          icon: <DownloadIcon aria-hidden />,
          actions: [
            { id: "csv", label: "Planilha CSV", onSelect: () => {} },
            { id: "pdf", label: "Documento PDF", onSelect: () => {} },
          ],
        },
        { type: "separator", id: "fio-excluir" },
        {
          id: "excluir",
          label: "Excluir pedido",
          icon: <Trash2Icon aria-hidden />,
          destructive: true,
          confirm: { title: "Excluir o pedido 1042?", description: "A exclusão não tem volta." },
          onSelect: () => {},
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
          onSelect: handlers.onUndo ?? (() => {}),
        },
        { id: "refazer", label: "Refazer", shortcut: "shift+mod+z", onSelect: () => {} },
        { type: "separator", id: "fio-duplicar" },
        {
          id: "duplicar",
          label: "Duplicar pedido",
          disabled: "Salve o pedido antes de duplicar.",
          onSelect: () => {},
        },
      ],
    },
    {
      id: "exibir",
      label: "Exibir",
      actions: [
        {
          type: "checkbox",
          id: "lateral",
          label: "Barra lateral",
          shortcut: "mod+b",
          defaultChecked: true,
          onCheckedChange: handlers.onSidebar,
        },
        { type: "checkbox", id: "totais", label: "Linha de totais" },
      ],
    },
  ];
}
