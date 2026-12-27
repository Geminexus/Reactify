import { TreeView, useFormat } from "@geminexus/reactify";
import {
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
} from "lucide-react";
import { useState } from "react";

interface FileNode {
  id: string;
  name: string;
  kind: "folder" | "sheet" | "document" | "image";
  bytes?: number;
  files?: FileNode[];
}

const files: FileNode[] = [
  {
    id: "fiscal",
    name: "Fiscal",
    kind: "folder",
    files: [
      {
        id: "notas-marco",
        name: "Notas de março",
        kind: "folder",
        files: [
          {
            id: "nf-1042",
            name: "NF-e 1042 Mercado Bom Preço.pdf",
            kind: "document",
            bytes: 184_320,
          },
          {
            id: "nf-1043",
            name: "NF-e 1043 Padaria Trigo Fino.pdf",
            kind: "document",
            bytes: 176_128,
          },
        ],
      },
      { id: "apuracao", name: "Apuração do trimestre.xlsx", kind: "sheet", bytes: 96_256 },
    ],
  },
  {
    id: "catalogo",
    name: "Catálogo",
    kind: "folder",
    files: [
      { id: "foto-cafe", name: "cafe-torrado-1kg.jpg", kind: "image", bytes: 742_400 },
      { id: "precos", name: "Tabela de preços.xlsx", kind: "sheet", bytes: 48_128 },
    ],
  },
  { id: "contrato", name: "Contrato de fornecimento 2026.pdf", kind: "document", bytes: 512_000 },
];

const fileIcons = {
  sheet: <FileSpreadsheetIcon aria-hidden />,
  document: <FileTextIcon aria-hidden />,
  image: <ImageIcon aria-hidden />,
};

export default function FileBrowser() {
  const { formatBytes } = useFormat();
  const [selected, setSelected] = useState<string | null>("apuracao");
  return (
    <div className="w-full max-w-md">
      {/* O dado é do app (`FileNode`): os `getItem…` dizem onde ler cada coisa,
          sem converter a lista. No formato padrão (`TreeViewItem`), o mesmo nó
          seria `{ id, label, icon, expandedIcon, meta, children }`. */}
      <TreeView<FileNode>
        label="Arquivos"
        items={files}
        getItemLabel={(file) => file.name}
        getItemChildren={(file) => file.files}
        // A pasta troca de ícone ao abrir; o arquivo, pelo tipo.
        itemIcon={(file, { expanded }) =>
          file.kind === "folder" ? (
            expanded ? (
              <FolderOpenIcon aria-hidden />
            ) : (
              <FolderIcon aria-hidden />
            )
          ) : (
            fileIcons[file.kind]
          )
        }
        itemMeta={(file) => (file.bytes === undefined ? undefined : formatBytes(file.bytes))}
        guides
        selection="single"
        value={selected}
        onValueChange={setSelected}
        defaultExpanded={["fiscal"]}
      />
    </div>
  );
}
