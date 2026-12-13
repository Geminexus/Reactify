# Campo de arquivo

Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`.

```tsx
import { FileField } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `classNames` | `Partial<Record<"prefix" \| "control" \| "dropzone" \| "file" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `loading` | `boolean` | — | Carregando: um traço percorre a borda da área de soltar e ela fica `aria-busy`. Segue usável. |
| `multiple` | `boolean` | — | Vários arquivos. Sem ele, cada escolha substitui a anterior. |
| `layout` | `"dropzone" \| "input"` | — | A forma do campo: `"dropzone"` (padrão) é a área de soltar; `"input"` é uma moldura de campo com os nomes dos arquivos e o botão "Escolher arquivo", para formulário denso. A lista com remover, progresso e erro segue sob a moldura nos dois. |
| `accept` | `string` | — | Tipos aceitos, como no `<input type="file">`: `"image/*,.pdf"`. |
| `maxSize` | `number` | — | Tamanho máximo de cada arquivo, em bytes. |
| `maxFiles` | `number` | — | Quantos arquivos o valor aceita, no total. |
| `upload` | `FileUpload` | — | Sobe cada arquivo aceito assim que ele entra, com o progresso de 0 a 1 em `onProgress`. O arquivo mostra a barra de progresso e, se a promessa rejeitar, o erro e "Tentar de novo". O arquivo segue no valor; enquanto algum envio estiver em andamento ou tiver falhado, o formulário não envia (o campo mostra o motivo), para nunca seguir um arquivo que não subiu. O estado do envio é do formulário: sobrevive ao campo desmontar (etapa do `FormDialog`, `show`). |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `FileFieldItem[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `FileFieldItem[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: FileFieldItem[]) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |
| `onUploadStateChange` | `(state: { uploading: boolean; failed: boolean; }) => void` | Chamado quando o estado agregado do envio muda: `uploading` com algum arquivo subindo, `failed` com algum que falhou (e segue na lista). Nunca repete o mesmo estado. Fora do `FormBuilder` nada bloqueia o envio do formulário: use isto para desabilitar o botão de enviar enquanto `uploading` ou `failed` for `true`. |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.dropzone`
  - `data-readonly`: Campo somente leitura (`readonly`).
  - `data-dragging`: Há arquivo sendo arrastado sobre a área (e ela aceita soltar).
- `classNames.file`
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [FileFieldItem](https://geminexus.github.io/Reactify/api/tipos/FileFieldItem.md), [FileUpload](https://geminexus.github.io/Reactify/api/tipos/FileUpload.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Guia

### Props

#### Solto ou no formulário

O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe a lista de arquivos (`[]` ao esvaziar); no `FormBuilder`, uma entrada `type: "file"`, com o mínimo de arquivos no schema. O kit não sobe nada sozinho: o valor é a lista de `File`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { FileField, useFormat, type FileFieldItem } from "@geminexus/reactify";

function PaymentReceipt() {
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
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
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
```

#### Tipo, tamanho e quantidade

`accept`, `maxSize` (em bytes) e `maxFiles` conferem cada arquivo na entrada: o que fica fora da regra aparece na lista com o motivo e não entra no valor. Solte um PDF ou quatro fotos.

```tsx title="fotos-da-avaria.tsx"
import { FileField } from "@geminexus/reactify";

// O arquivo fora da regra fica na lista com o motivo, fora do valor.
function DamagePhotos() {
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
```

#### Envio com progresso

Com `upload`, cada arquivo sobe assim que entra, com a barra de progresso e “Tentar de novo” na falha. Solto, nada bloqueia o seu envio: `onUploadStateChange` diz quando há arquivo subindo ou com falha, e aqui o botão fica desabilitado com o motivo.

```tsx title="nota-fiscal.tsx"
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

function InvoiceUpload() {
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
```

#### Anexos que já estão no servidor

Na edição, o anexo salvo entra no valor como `{ name, url, size }`: aparece com link e remover, conta no `maxFiles` e não passa pelo `upload`.

```tsx title="contrato.tsx"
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

function CustomerContract() {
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
```

#### Forma compacta

`layout="input"` troca a área de soltar por uma moldura de campo com o botão de escolher, para o formulário denso. A lista dos arquivos segue embaixo.

```tsx title="anexo-compacto.tsx"
import { FileField, TextField } from "@geminexus/reactify";

// Num formulário denso, a moldura de campo no lugar da área de soltar.
function ReturnRequest() {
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
```

#### Somente leitura, desabilitado e erro

`readonly` mostra os anexos com link, sem escolher nem remover. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.

```tsx title="estados.tsx"
import { FileField, type FileFieldItem } from "@geminexus/reactify";

const signedContract: FileFieldItem[] = [
  {
    name: "contrato-assinado.pdf",
    url: "https://example.com/contratos/contrato-assinado.pdf",
    size: 312_000,
  },
];

function SupplierDocuments() {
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
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Enter` `Espaço` | Na área de soltar, abre o seletor de arquivos. |
| `Tab` | Passa pela área de soltar e por cada link e botão da lista. |

- A área de soltar é um botão com o nome do rótulo: o teclado e o leitor de tela escolhem arquivos sem arrastar.
- Cada botão de remover diz o nome do arquivo (“Remover contrato-assinado.pdf”).
- O erro de cada arquivo recusado fica na linha dele; o erro do campo entra na descrição acessível.

## Quando usar e quando não usar

Use para anexar comprovantes, notas, fotos e contratos. Para uma imagem que vira avatar ou capa, com recorte, monte o recorte no app e passe o arquivo pronto ao campo.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md)
- [SelectField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md)
