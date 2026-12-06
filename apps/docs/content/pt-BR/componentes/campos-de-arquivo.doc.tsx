import { FileField } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import anexoCompacto from "../../../examples/campos-de-arquivo/anexo-compacto.example.tsx?raw";
import comprovante from "../../../examples/campos-de-arquivo/comprovante.example.tsx?raw";
import comprovanteFormulario from "../../../examples/campos-de-arquivo/comprovante-formulario.example.tsx?raw";
import contrato from "../../../examples/campos-de-arquivo/contrato.example.tsx?raw";
import estados from "../../../examples/campos-de-arquivo/estados.example.tsx?raw";
import fotosDaAvaria from "../../../examples/campos-de-arquivo/fotos-da-avaria.example.tsx?raw";
import notaFiscal from "../../../examples/campos-de-arquivo/nota-fiscal.example.tsx?raw";

const hint = "PDF ou imagem, até 5 MB.";

// O Uso desenha o comprovante; o código traz as props fixas e as dos controles.
function PaymentReceipt(props: {
  layout?: "dropzone" | "input";
  multiple?: boolean;
  required?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <FileField
      {...props}
      className="w-full max-w-96"
      label="Comprovante de pagamento"
      accept=".pdf,image/*"
      maxSize={5_000_000}
      hint={hint}
    />
  );
}

export default defineComponentDoc({
  name: "FileField",
  title: "Campo de arquivo",
  slug: "campos-de-arquivo",
  category: "formulario",
  summary:
    'Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`.',
  thumbnail: (
    <FileField
      className="w-full max-w-96"
      label="Comprovante de pagamento"
      accept=".pdf,image/*"
      hint={hint}
    />
  ),
  thumbnailScale: 0.6,
  usage: {
    component: PaymentReceipt,
    codeProps: {
      label: '"Comprovante de pagamento"',
      accept: '".pdf,image/*"',
      maxSize: "5_000_000",
      hint: `"${hint}"`,
    },
    controls: [
      {
        prop: "layout",
        kind: "segment",
        options: ["dropzone", "input"],
        initialIsDefault: true,
      },
      { prop: "multiple", kind: "switch" },
      { prop: "required", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["FileField"],
  guide: {
    props: [
      {
        title: "Solto ou no formulário",
        text: 'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe a lista de arquivos (`[]` ao esvaziar); no `FormBuilder`, uma entrada `type: "file"`, com o mínimo de arquivos no schema. O kit não sobe nada sozinho: o valor é a lista de `File`.',
        example: exampleRef("campos-de-arquivo-comprovante", {
          "convencional.tsx": comprovante,
          "schema.tsx": comprovanteFormulario,
        }),
      },
      {
        title: "Tipo, tamanho e quantidade",
        text: "`accept`, `maxSize` (em bytes) e `maxFiles` conferem cada arquivo na entrada: o que fica fora da regra aparece na lista com o motivo e não entra no valor. Solte um PDF ou quatro fotos.",
        example: exampleRef("campos-de-arquivo-fotos-da-avaria", {
          "fotos-da-avaria.tsx": fotosDaAvaria,
        }),
      },
      {
        title: "Envio com progresso",
        text: "Com `upload`, cada arquivo sobe assim que entra, com a barra de progresso e “Tentar de novo” na falha. Solto, nada bloqueia o seu envio: `onUploadStateChange` diz quando há arquivo subindo ou com falha, e aqui o botão fica desabilitado com o motivo.",
        example: exampleRef("campos-de-arquivo-nota-fiscal", { "nota-fiscal.tsx": notaFiscal }),
      },
      {
        title: "Anexos que já estão no servidor",
        text: "Na edição, o anexo salvo entra no valor como `{ name, url, size }`: aparece com link e remover, conta no `maxFiles` e não passa pelo `upload`.",
        example: exampleRef("campos-de-arquivo-contrato", { "contrato.tsx": contrato }),
      },
      {
        title: "Forma compacta",
        text: '`layout="input"` troca a área de soltar por uma moldura de campo com o botão de escolher, para o formulário denso. A lista dos arquivos segue embaixo.',
        example: exampleRef("campos-de-arquivo-anexo-compacto", {
          "anexo-compacto.tsx": anexoCompacto,
        }),
      },
      {
        title: "Somente leitura, desabilitado e erro",
        text: "`readonly` mostra os anexos com link, sem escolher nem remover. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.",
        example: exampleRef("campos-de-arquivo-estados", { "estados.tsx": estados }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Enter", "Espaço"], action: "Na área de soltar, abre o seletor de arquivos." },
      { keys: ["Tab"], action: "Passa pela área de soltar e por cada link e botão da lista." },
    ],
    notes: [
      "A área de soltar é um botão com o nome do rótulo: o teclado e o leitor de tela escolhem arquivos sem arrastar.",
      "Cada botão de remover diz o nome do arquivo (“Remover contrato-assinado.pdf”).",
      "O erro de cada arquivo recusado fica na linha dele; o erro do campo entra na descrição acessível.",
    ],
  },
  related: ["FormBuilder", "TextField", "SelectField"],
  whenToUse:
    "Use para anexar comprovantes, notas, fotos e contratos. Para uma imagem que vira avatar ou capa, com recorte, monte o recorte no app e passe o arquivo pronto ao campo.",
});
