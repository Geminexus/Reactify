import { FormBuilder, toast, type FileUpload } from "@geminexus/reactify";
import { z } from "zod";

const proofSchema = z.object({
  receivedBy: z.string().min(2, "Informe quem recebeu."),
  photos: z.array(z.instanceof(File)).min(1, "Anexe ao menos uma foto da entrega."),
});

// No app, o envio ao armazenamento; aqui, o progresso simulado em 1,5 s.
const upload: FileUpload = (file, onProgress) =>
  new Promise((resolve) => {
    let ratio = 0;
    const timer = setInterval(() => {
      ratio = Math.min(ratio + 0.2, 1);
      onProgress(ratio);
      if (ratio === 1) {
        clearInterval(timer);
        resolve();
      }
    }, 300);
  });

export default function DeliveryProof() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={proofSchema}
      defaultValues={{ receivedBy: "Marina Lopes" }}
      fields={[
        { name: "receivedBy", type: "text", label: "Recebido por" },
        {
          name: "photos",
          type: "file",
          label: "Fotos da entrega",
          hint: "JPG ou PNG, até 5 MB cada.",
          accept: "image/*",
          multiple: true,
          maxFiles: 4,
          maxSize: 5 * 1024 * 1024,
          upload,
        },
      ]}
      submitLabel="Confirmar entrega"
      onSubmit={(proof) => {
        const count = proof.photos.length;
        toast.success(`Entrega confirmada com ${count} ${count === 1 ? "foto" : "fotos"}`);
      }}
    />
  );
}
