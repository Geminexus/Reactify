import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@geminexus/reactify/primitives";
import { CopyIcon, DownloadIcon, SendIcon, Trash2Icon } from "lucide-react";

export default function MenuDaFatura() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid w-full max-w-xs gap-1 rounded-lg border border-dashed p-4 text-sm">
        <span className="font-medium">Fatura 2025-0318</span>
        <span className="text-muted-foreground">
          Clique com o botão direito, ou toque e segure, para ver as ações.
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>
          <DownloadIcon aria-hidden />
          Baixar PDF
        </ContextMenuItem>
        <ContextMenuItem>
          <SendIcon aria-hidden />
          Reenviar ao cliente
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon aria-hidden />
          Duplicar
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon aria-hidden />
          Excluir
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
