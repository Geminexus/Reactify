import { useState } from "react";
import { Button, FileField, toast, type FileUpload } from "@geminexus/reactify";

// Um envio de mentira: o progresso anda de 20 em 20% a cada 400 ms.
const upload: FileUpload = (_file, onProgress) =>
  new Promise((resolve) => {
    let ratio = 0;
    const timer = setInterval(() => {
      ratio = Math.min(ratio + 0.2, 1);
      onProgress(ratio);
      if (ratio === 1) {
        clearInterval(timer);
        resolve();
      }
    }, 400);
  });

export default function InvoiceUpload() {
  const [state, setState] = useState({ uploading: false, failed: false });
  const reason = state.uploading
    ? "Aguarde o envio da nota terminar."
    : state.failed
      ? "Tente enviar a nota de novo."
      : undefined;

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <FileField
        label="Nota fiscal do fornecedor"
        accept=".pdf,.xml"
        upload={upload}
        onUploadStateChange={setState}
        hint="O PDF ou o XML da nota."
      />
      <Button
        className="self-end"
        disabled={reason ?? false}
        onClick={() => {
          toast.success("Entrada no estoque registrada");
        }}
      >
        Registrar entrada
      </Button>
    </div>
  );
}
