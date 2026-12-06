import { ContextMenu, useFormat } from "@geminexus/reactify";
import { FileImageIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

import { acoesDoArquivo } from "./acoes";

const arquivos = [
  { nome: "nota-fiscal-1042.pdf", bytes: 186_368, icone: <FileTextIcon aria-hidden /> },
  { nome: "comprovante.jpg", bytes: 1_468_006, icone: <FileImageIcon aria-hidden /> },
  { nome: "itens-do-pedido.xlsx", bytes: 36_864, icone: <FileSpreadsheetIcon aria-hidden /> },
];

export default function AnexosDoPedido() {
  const { formatBytes } = useFormat();
  return (
    <ul className="m-0 grid w-full list-none grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3 p-0">
      {arquivos.map((arquivo) => {
        const tamanho = formatBytes(arquivo.bytes);
        return (
          <ContextMenu key={arquivo.nome} actions={acoesDoArquivo(arquivo.nome)}>
            {/* Focável: Shift+F10 e a tecla de menu abrem o menu no Windows e no Linux. */}
            <li
              tabIndex={0}
              className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 focus-visible:focus-outline [&_svg]:size-6 [&_svg]:text-muted-foreground"
            >
              {arquivo.icone}
              <span className="font-mono text-meta break-all">{arquivo.nome}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{tamanho}</span>
            </li>
          </ContextMenu>
        );
      })}
    </ul>
  );
}
