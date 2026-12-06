import { FileField, type FileFieldItem } from "@geminexus/reactify";

// Na edição, o anexo que já está no servidor entra como `{ name, url, size }`.
const saved: FileFieldItem[] = [
  {
    name: "contrato-mercado-bom-preco-2026.pdf",
    url: "https://example.com/contratos/contrato-mercado-bom-preco-2026.pdf",
    size: 482_000,
  },
  {
    name: "tabela-de-precos-atacado.xlsx",
    url: "https://example.com/contratos/tabela-de-precos-atacado.xlsx",
    size: 96_500,
  },
];

export default function CustomerContract() {
  return (
    <FileField
      className="w-full max-w-md"
      label="Documentos do contrato"
      multiple
      maxFiles={5}
      defaultValue={saved}
      hint="Até 5 arquivos."
    />
  );
}
