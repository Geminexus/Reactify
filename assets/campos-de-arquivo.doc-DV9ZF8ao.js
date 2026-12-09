import{t as e}from"./file-field-DG2-l4k_.js";import{r as t,t as n}from"./define-144l1Jj-.js";import{bn as r}from"./base-ui-D1DvZW_E.js";var i=`import { FileField, TextField } from "@geminexus/reactify";

// Num formulário denso, a moldura de campo no lugar da área de soltar.
export default function ReturnRequest() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <TextField label="Número do pedido" defaultValue="4821" />
      <FileField
        label="Foto do produto"
        layout="input"
        accept="image/*"
        hint="Mostre o defeito de perto."
      />
    </div>
  );
}
`,a=`import { useState } from "react";
import { FileField, useFormat, type FileFieldItem } from "@geminexus/reactify";

export default function PaymentReceipt() {
  const { formatBytes } = useFormat();
  // O \`onChange\` recebe a lista de arquivos; ao esvaziar, \`[]\`.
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
          : \`O onChange recebeu \${files.length} arquivo(s): \${files
              .map((file) => \`\${file.name}\${file.size ? \` (\${formatBytes(file.size)})\` : ""}\`)
              .join(", ")}.\`}
      </p>
    </div>
  );
}
`,o=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  receipt: z.array(z.instanceof(File)).min(1, "Anexe o comprovante."),
});

export default function PaymentReceiptForm() {
  return (
    <FormBuilder
      className="w-full max-w-md"
      schema={schema}
      fields={[
        {
          name: "receipt",
          type: "file",
          label: "Comprovante de pagamento",
          accept: ".pdf,image/*",
          maxSize: 5_000_000,
          hint: "PDF ou imagem, até 5 MB.",
        },
      ]}
      submitLabel="Enviar comprovante"
      onSubmit={() => {
        toast.success("Comprovante enviado");
      }}
    />
  );
}
`,s=`import { FileField, type FileFieldItem } from "@geminexus/reactify";

// Na edição, o anexo que já está no servidor entra como \`{ name, url, size }\`.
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
`,c=`import { FileField, type FileFieldItem } from "@geminexus/reactify";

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
`,l=`import { FileField } from "@geminexus/reactify";

// O arquivo fora da regra fica na lista com o motivo, fora do valor.
export default function DamagePhotos() {
  return (
    <FileField
      className="w-full max-w-md"
      label="Fotos da avaria na entrega"
      multiple
      accept="image/*"
      maxSize={2_000_000}
      maxFiles={3}
      hint="Até 3 fotos, de até 2 MB cada."
    />
  );
}
`,u=`import { useState } from "react";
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
`,d=r(),f=`PDF ou imagem, até 5 MB.`;function p(t){return(0,d.jsx)(e,{...t,className:`w-full max-w-96`,label:`Comprovante de pagamento`,accept:`.pdf,image/*`,maxSize:5e6,hint:f})}var m=n({name:`FileField`,title:`Campo de arquivo`,slug:`campos-de-arquivo`,category:`formulario`,summary:'Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`.',thumbnail:(0,d.jsx)(e,{className:`w-full max-w-96`,label:`Comprovante de pagamento`,accept:`.pdf,image/*`,hint:f}),thumbnailScale:.6,usage:{component:p,codeProps:{label:`"Comprovante de pagamento"`,accept:`".pdf,image/*"`,maxSize:`5_000_000`,hint:`"${f}"`},controls:[{prop:`layout`,kind:`segment`,options:[`dropzone`,`input`],initialIsDefault:!0},{prop:`multiple`,kind:`switch`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`},{prop:`loading`,kind:`switch`}]},api:[`FileField`],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe a lista de arquivos (`[]` ao esvaziar); no `FormBuilder`, uma entrada `type: "file"`, com o mínimo de arquivos no schema. O kit não sobe nada sozinho: o valor é a lista de `File`.',example:t(`campos-de-arquivo-comprovante`,{"convencional.tsx":a,"schema.tsx":o})},{title:`Tipo, tamanho e quantidade`,text:"`accept`, `maxSize` (em bytes) e `maxFiles` conferem cada arquivo na entrada: o que fica fora da regra aparece na lista com o motivo e não entra no valor. Solte um PDF ou quatro fotos.",example:t(`campos-de-arquivo-fotos-da-avaria`,{"fotos-da-avaria.tsx":l})},{title:`Envio com progresso`,text:"Com `upload`, cada arquivo sobe assim que entra, com a barra de progresso e “Tentar de novo” na falha. Solto, nada bloqueia o seu envio: `onUploadStateChange` diz quando há arquivo subindo ou com falha, e aqui o botão fica desabilitado com o motivo.",example:t(`campos-de-arquivo-nota-fiscal`,{"nota-fiscal.tsx":u})},{title:`Anexos que já estão no servidor`,text:"Na edição, o anexo salvo entra no valor como `{ name, url, size }`: aparece com link e remover, conta no `maxFiles` e não passa pelo `upload`.",example:t(`campos-de-arquivo-contrato`,{"contrato.tsx":s})},{title:`Forma compacta`,text:'`layout="input"` troca a área de soltar por uma moldura de campo com o botão de escolher, para o formulário denso. A lista dos arquivos segue embaixo.',example:t(`campos-de-arquivo-anexo-compacto`,{"anexo-compacto.tsx":i})},{title:`Somente leitura, desabilitado e erro`,text:"`readonly` mostra os anexos com link, sem escolher nem remover. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.",example:t(`campos-de-arquivo-estados`,{"estados.tsx":c})}],examples:[]},a11y:{keys:[{keys:[`Enter`,`Espaço`],action:`Na área de soltar, abre o seletor de arquivos.`},{keys:[`Tab`],action:`Passa pela área de soltar e por cada link e botão da lista.`}],notes:[`A área de soltar é um botão com o nome do rótulo: o teclado e o leitor de tela escolhem arquivos sem arrastar.`,`Cada botão de remover diz o nome do arquivo (“Remover contrato-assinado.pdf”).`,`O erro de cada arquivo recusado fica na linha dele; o erro do campo entra na descrição acessível.`]},related:[`FormBuilder`,`TextField`,`SelectField`],whenToUse:`Use para anexar comprovantes, notas, fotos e contratos. Para uma imagem que vira avatar ou capa, com recorte, monte o recorte no app e passe o arquivo pronto ao campo.`});export{m as default};