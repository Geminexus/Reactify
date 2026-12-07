# FileField

Arquivos fora do `FormBuilder`, com a mesma área de soltar, as mesmas
recusas (`accept`, `maxSize`, `maxFiles`) e o mesmo envio (`upload`, com
progresso e "Tentar de novo") do campo `file` do formulário. O estado do
envio fica no próprio campo: sem formulário, nada bloqueia o envio de quem
usa. Controlado com `value`, não controlado com `defaultValue`; o
`onChange` recebe a lista de `File` e `ExistingFile` (`[]` ao esvaziar). Com `upload`, nada
bloqueia o envio de quem usa: bloqueie com `onUploadStateChange`. Serve direto no
`Controller` do react-hook-form (`{...field}`).

```tsx
import { FileField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `loading` | `boolean` | — | Carregando: um traço percorre a borda da área de soltar e ela fica `aria-busy`. Segue usável. |
| `multiple` | `boolean` | — | Vários arquivos. Sem ele, cada escolha substitui a anterior. |
| `layout` | `"dropzone" \| "input"` | — | A forma do campo: `"dropzone"` (padrão) é a área de soltar; `"input"` é uma moldura de campo com os nomes dos arquivos e o botão "Escolher arquivo", para formulário denso. A lista com remover, progresso e erro segue sob a moldura nos dois. |
| `accept` | `string` | — | Tipos aceitos, como no `<input type="file">`: `"image/*,.pdf"`. |
| `maxSize` | `number` | — | Tamanho máximo de cada arquivo, em bytes. |
| `maxFiles` | `number` | — | Quantos arquivos o valor aceita, no total. |
| `upload` | `FileUpload` | — | Sobe cada arquivo aceito assim que ele entra, com o progresso de 0 a 1 em `onProgress`. O arquivo mostra a barra de progresso e, se a promessa rejeitar, o erro e "Tentar de novo". O arquivo segue no valor; enquanto algum envio estiver em andamento ou tiver falhado, o formulário não envia (o campo mostra o motivo), para nunca seguir um arquivo que não subiu. O estado do envio é do formulário: sobrevive ao campo desmontar (etapa do `FormDialog`, `show`). |
| `classNames` | `Partial<Record<"counter" \| "control" \| "dropzone" \| "file" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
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
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: FileFieldItem[]) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |
| `onUploadStateChange` | `(state: { uploading: boolean; failed: boolean; }) => void` | Chamado quando o estado agregado do envio muda: `uploading` com algum arquivo subindo, `failed` com algum que falhou (e segue na lista). Nunca repete o mesmo estado. Fora do `FormBuilder` nada bloqueia o envio do formulário: use isto para desabilitar o botão de enviar enquanto `uploading` ou `failed` for `true`. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
- `classNames.dropzone`
- `classNames.file`
- `classNames.counter`
- `classNames.control`
- `classNames.label`
- `classNames.prefix`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FileFieldItem](https://geminexus.github.io/Reactify/api/tipos/FileFieldItem.md), [FileUpload](https://geminexus.github.io/Reactify/api/tipos/FileUpload.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/FileField.json](https://geminexus.github.io/Reactify/api/FileField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
