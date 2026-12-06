import { FileField, type FileFieldItem } from "@geminexus/reactify";

const signedContract: FileFieldItem[] = [
  {
    name: "contrato-assinado.pdf",
    url: "https://example.com/contratos/contrato-assinado.pdf",
    size: 312_000,
  },
];

export default function SupplierDocuments() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <FileField
        label="Contrato assinado"
        defaultValue={signedContract}
        readonly
        hint="Assinado em 02/12/2026."
      />
      <FileField
        label="Certidão negativa de débitos"
        layout="input"
        disabled
        hint="Liberado depois da aprovação do cadastro."
      />
      <FileField
        label="Comprovante de endereço"
        layout="input"
        required
        error="Anexe um comprovante dos últimos 90 dias."
      />
    </div>
  );
}
