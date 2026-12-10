import type { RefObject } from "react";
import { PencilIcon } from "lucide-react";
import { beforeAll, vi } from "vitest";

import { describePieceContract } from "../../../test/piece-contract";
import {
  CommandPalette,
  commandPaletteParts,
  commandPaletteStates,
  type CommandGroupConfig,
} from "./command-palette";

beforeAll(() => {
  // O cmdk rola o item ativo para a vista; o jsdom não implementa.
  Element.prototype.scrollIntoView = vi.fn();
});

const groups: CommandGroupConfig[] = [
  {
    id: "orders",
    label: <span>Pedidos</span>,
    items: [
      {
        id: "edit",
        label: "Editar pedido",
        icon: <PencilIcon />,
        shortcut: ["Ctrl", "E"],
        description: "Abre o pedido",
        onSelect: () => {},
      },
      { id: "export", label: "Exportar", disabled: "Sem permissão", onSelect: () => {} },
      { id: "sync", label: "Sincronizar", loading: true, onSelect: () => {} },
      { id: "delete", label: "Excluir pedido", destructive: true, onSelect: () => {} },
    ],
  },
];

describePieceContract({
  name: "CommandPalette",
  slot: "command-palette",
  parts: commandPaletteParts,
  states: commandPaletteStates,
  internalAttrs: [
    // O valor que o cmdk marca em cada opção.
    "data-value",
    // O Fechar (a parte `close`) é um `Button`: o tom é estado dele, na guarda dele.
    "data-color",
  ],
  // A moldura do cmdk entre o quadro e as partes (a raiz da busca e da lista).
  internalSlots: [
    "command-palette-frame",
    // O invólucro da busca do `CommandInput`, primitivo `legacy` que não
    // repassa props a ele (R10): fica com o nome do primitivo.
    "command-input-wrapper",
  ],
  // O conteúdo do comando e o resto são de subpeças do kit, com a guarda delas.
  subpieceSlots: ["list-item", "button", "kbd", "skeleton", "dialog"],
  // O quadro do diálogo é a raiz (ref, className e eventos chegam nele).
  root: () => document.querySelector<HTMLElement>('[data-slot="command-palette"]')!,
  render: (probe) => (
    <CommandPalette
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      groups={groups}
      recent={["edit"]}
      defaultOpen
    />
  ),
  extra: [
    () => <CommandPalette groups={groups} defaultOpen loading />,
    () => <CommandPalette groups={groups} defaultOpen defaultSearch="zzz" />,
  ],
});
