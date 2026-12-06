import { toast, type CommandGroupConfig } from "@geminexus/reactify";
import {
  FilePlusIcon,
  PrinterIcon,
  SendIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

// Os comandos da loja, em grupos. O atalho só aparece: quem o escuta é o app.
export const comandos: CommandGroupConfig[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    items: [
      {
        id: "criar-pedido",
        label: "Criar pedido",
        icon: <ShoppingCartIcon aria-hidden />,
        shortcut: ["Ctrl", "Shift", "N"],
        keywords: ["novo", "adicionar"],
        onSelect: () => toast("Pedido #4822 criado como rascunho"),
      },
      {
        id: "despachar",
        label: "Despachar pedidos separados",
        icon: <SendIcon aria-hidden />,
        onSelect: () => toast.success("6 pedidos despachados"),
      },
      {
        id: "imprimir",
        label: "Imprimir etiquetas",
        icon: <PrinterIcon aria-hidden />,
        shortcut: ["Ctrl", "P"],
        onSelect: () => toast("Etiquetas enviadas à impressora"),
      },
    ],
  },
  {
    id: "loja",
    label: "Loja",
    items: [
      {
        id: "importar",
        label: "Importar produtos",
        icon: <FilePlusIcon aria-hidden />,
        keywords: ["planilha", "csv", "upload"],
        onSelect: () => toast("Escolha a planilha de produtos"),
      },
      {
        id: "equipe",
        label: "Gerenciar equipe",
        icon: <UsersIcon aria-hidden />,
        onSelect: () => toast("Equipe: 4 pessoas"),
      },
      {
        id: "configuracoes",
        label: "Abrir configurações",
        icon: <SettingsIcon aria-hidden />,
        shortcut: ["Ctrl", ","],
        keywords: ["preferências", "ajustes"],
        onSelect: () => toast("Configurações da loja"),
      },
    ],
  },
];
