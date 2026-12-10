import type { RefObject } from "react";
import { describePieceContract } from "../../../test/piece-contract";
import { Markdown, markdownParts, markdownStates } from "./markdown";

// O renderizador carrega sob demanda: aqui a guarda vê a raiz (e o texto cru
// que ela mostra enquanto carrega). Os elementos têm contrato pelas partes.
describePieceContract({
  name: "Markdown",
  slot: "markdown",
  parts: markdownParts,
  states: markdownStates,
  subpieceSlots: ["code-block"],
  render: (probe) => (
    <Markdown {...probe} ref={probe.ref as RefObject<HTMLDivElement>} streaming>
      {"# Pedido PED-1042\n\nTexto com **destaque** e `código`.\n\n| a | b |\n| - | - |\n| 1 | 2 |"}
    </Markdown>
  ),
});
