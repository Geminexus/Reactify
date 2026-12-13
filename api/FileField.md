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

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: FileFieldItem[]) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |
| `onUploadStateChange` | `(state: { uploading: boolean; failed: boolean; }) => void` | Chamado quando o estado agregado do envio muda: `uploading` com algum arquivo subindo, `failed` com algum que falhou (e segue na lista). Nunca repete o mesmo estado. Fora do `FormBuilder` nada bloqueia o envio do formulário: use isto para desabilitar o botão de enviar enquanto `uploading` ou `failed` for `true`. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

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

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/FileField.json](https://geminexus.github.io/Reactify/api/FileField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
