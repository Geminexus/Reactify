import { useState } from "react";
import { FileField, useFormat, type FileFieldItem } from "@geminexus/reactify";

export default function PaymentReceipt() {
  const { formatBytes } = useFormat();
  // O `onChange` recebe a lista de arquivos; ao esvaziar, `[]`.
  const [files, setFiles] = useState<FileFieldItem[]>([]);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <FileField
        label="Comprovante de pagamento"
        accept=".pdf,image/*"
        maxSize={5_000_000}
        hint="PDF ou imagem, até 5 MB."
        value={files}
        onChange={setFiles}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        {files.length === 0
          ? "O onChange recebeu [] (nenhum arquivo)."
          : `O onChange recebeu ${files.length} arquivo(s): ${files
              .map((file) => `${file.name}${file.size ? ` (${formatBytes(file.size)})` : ""}`)
              .join(", ")}.`}
      </p>
    </div>
  );
}
