# FormDialog

Formulário num `Dialog`: abre com valores iniciais (inclusive
assíncronos, `loadDefaults`), envia, trata etapas e protege contra perder
alterações.

Fechar com alteração pendente sem o Cancelar (Esc, clique fora, X, arrastar
o bottom-sheet) pede "Descartar alterações?" (`confirmOnClose` do `Dialog`,
lido do `isDirty`). O Cancelar e o envio bem-sucedido fecham sem perguntar.
Enquanto envia, nada fecha (`loading` do `Dialog`): o X e o Cancelar ficam desabilitados,
e Esc, clique fora e o gesto pulsam. O estado do formulário vive acima do
diálogo, então nada se perde se ele trocar de forma.

`className` e `classNames` vão ao `Dialog` (as partes são as
`dialogParts`); os padrões da chave `Dialog` valem aqui também, e a chave
`FormDialog` (com o `confirmOnClose`) soma a eles. O `size` tem padrão
`"lg"` e vem da chave `FormDialog`; o `Dialog.size` dos padrões não o
altera. O estado aberto é controlado (`open`) ou não (`defaultOpen`), e o
`trigger` abre o diálogo; `formClassNames` e a chave `FormBuilder` dos
padrões (inclusive o `validateOn`) valem no formulário de dentro.

```tsx
import { FormDialog } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `slotProps` | `SlotProps<FormDialogSlotProps>` | — | Props das subpeças do kit (`FormDialogSlotProps`): `dialog`, `stepper`, `cancelButton`, `submitButton` (o Próximo e o envio do rodapé), `card`, `repeatItemCard`, `saveErrorAlert` e `loadErrorAlert`. Aceita padrão pelo `KitDefaults` (chave `FormDialog`). @example <FormDialog title="Novo contato" submitLabel="Salvar" schema={schema} fields={fields} onSubmit={save} slotProps={{ dialog: { size: "md" } }} /> |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do formulário (o `colSpan` dos campos), repassado ao `Dialog`. Sem a prop, da tela: a partir de `md` (768px de tela) o `colSpan` vale. `"container"` (opt-in) segue a largura da caixa, que no tamanho `lg` (até 672px) nunca chega ao `md`. |
| `className` | `string` | — | Classes extras no popup do `Dialog` (repassadas a ele). |
| `classNames` | `ClassNames<DialogPart>` | — | Classes por parte do `Dialog` (`dialogParts`), repassadas a ele. Somam às da chave `FormDialog` e às da chave `Dialog` dos padrões. |
| `formClassNames` | `ClassNames<FormBuilderPart>` | — | Classes por parte do formulário de dentro (`formBuilderParts`: `section`, `error`, `repeatItem`...). Somam às da chave `FormBuilder` dos padrões. |
| `open` | `boolean` | — | Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre o diálogo (um `Button`): o `onClick` dele é preservado e o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. |
| `title` (obrigatória) | `ReactNode` | — | Título; é o nome acessível do diálogo. |
| `description` | `ReactNode` | — | Frase de apoio sob o título. |
| `size` (aceita breakpoint) | `Responsive<DialogSize>` | `"lg"` | Largura máxima a partir de `sm`; aceita valor por breakpoint (`formDialogResponsiveProps`, ver `Dialog`). Padrão `"lg"`. |
| `fullscreen` | `boolean \| "mobile"` | — | Tela cheia em qualquer tamanho ou só no celular (ver `Dialog`). |
| `mobile` | `"dialog" \| "sheet"` | — | Forma no celular: bottom sheet ou caixa (ver `Dialog`). |
| `actions` | `FormActions` | — | Ações extras no rodapé, antes do Cancelar (um "Excluir" destrutivo, por exemplo). Não enviam o formulário. Em função, recebe `{ submitting }` para desabilitar a ação enquanto o envio corre, como o Cancelar. |
| `submitLabel` (obrigatória) | `string` | — | Verbo do envio ("Cadastrar produto"); o diálogo fecha quando o `onSubmit` resolve. |
| `steps` | `FormDialogStep[]` | — | Wizard: cada etapa agrupa seções. "Próximo" (ou Enter num campo) valida só os campos visíveis da etapa e avança; o `onSubmit` só roda na última. As etapas citam as seções por `id`: pedem `sections` (não o atalho `fields`). |
| `confirmOnClose` | `boolean` | `true` | Com alteração não salva, fechar sem o Cancelar (Esc, clique fora, X, arrastar o sheet) pergunta "Descartar alterações?". Padrão `true`; `false` fecha sem perguntar. |
| `id` | `string` | — | `id` do `<form>`, para um botão de fora enviar com `form={id}`. |
| `disabled` | `boolean` | — | Formulário todo desabilitado: os campos esmaecem e não recebem edição, o botão de enviar fica desabilitado e o envio é ignorado (também o Enter). Os valores seguem no formulário. Cada campo também aceita o próprio `disabled`, inclusive como função dos valores. |
| `readonly` | `boolean` | — | Formulário só para ler: os campos viram só leitura (valor visível, selecionável e focável, sem edição), o botão de enviar e a `saveBar` não aparecem e o envio é ignorado. |
| `schema` (obrigatória) | `ZodObject<$ZodLooseShape, $strip>` | — | Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). |
| `sections` | `FormSection<output<S>>[]` | — | Seções e campos do formulário, na ordem da tela: cada campo diz o `name` (chave do schema), o tipo e o `colSpan` na grade de 12 colunas. Entre os campos cabe conteúdo (`type: "content"`, como o total do pedido). Para uma seção só, sem título, use `fields`. |
| `fields` | `FormEntry<output<S>>[]` | — | Atalho de uma seção sem título: os campos (e conteúdo) direto, sem `sections`. Com as duas, vale `sections` e o kit avisa em dev. |
| `headingLevel` | `2 \| 3` | — | Nível do título das seções: `3` (padrão) ou `2`, quando o formulário é o conteúdo principal da página. As seções de dentro ficam um nível abaixo. |
| `defaultValues` | `(BrowserNativeObject \| NestedValue) & Record<string, unknown> \| { [x: string]: unknown; }` | — | Valores iniciais dos campos; o que falta começa vazio. O vazio de texto (`""`) vira `undefined`. Mudar depois (dado que chegou) preenche os campos que a pessoa não editou; objeto novo com o mesmo conteúdo não reinicia. |
| `loadDefaults` | `() => Promise<DefaultValues<output<S>>>` | — | Valores iniciais buscados ao montar (no `FormDialog`, ao abrir), por cima do `defaultValues`. Enquanto carrega, mostra o esqueleto; a falha mostra o erro com "Tentar de novo". O que chega não conta como alteração. |
| `validateOn` | `ValidateOn` | `"submit"` | Quando o campo valida: `"submit"` (padrão) no envio, e depois a cada mudança; `"blur"` ao sair do campo; `"change"` a cada mudança. Campo com erro sempre revalida quando o valor muda. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`). Padrão `"submit"`. |
| `formRef` | `Ref<FormBuilderHandle<output<S>>>` | — | Acesso de fora ao formulário (`FormBuilderHandle`): `reset`, `validate`, `resetValidation`, `setValues`, `getValues`, `setErrors`, `isDirty` e `submit` (o envio do botão, que devolve se deu certo). Dentro de um `component`, o `useFormContext` do react-hook-form também lê e escreve os campos. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (gatilho, Cancelar, Esc, envio bem-sucedido). |
| `onOpenChangeComplete` | `(open: boolean) => void` | Chamado quando a animação de abrir ou de fechar termina (o `onOpenChangeComplete` do `Dialog`). |
| `onSubmit` | `((values: output<S>) => void) \| Promise<void>` | Envia os valores já validados (síncrono ou `async`). Para mostrar erro do servidor no campo, lance `FormSubmitError`; o que não tem campo vai para o erro geral. Outro erro vai ao console em dev e o topo mostra a mensagem do `onSubmitError` (ou a do kit). |
| `onSubmitError` | `(error: unknown) => string \| void` | Erro do `onSubmit` que não é `FormSubmitError` (rede, falha inesperada). Devolva um texto para trocar a mensagem do topo. Sem texto, o topo mostra o detalhe do servidor quando o erro o traz (`error.detail` ou `error.problem.detail`, como no `QueryState`) e, sem ele, a mensagem do kit (`messages.formSubmitError`). |
| `onDirtyChange` | `(dirty: boolean) => void` | Avisa quando o formulário passa a ter (ou deixa de ter) alteração pendente. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-fullscreen`: A caixa ocupa a tela inteira (`fullscreen`, ou `"mobile"` no celular).
  - `data-maximized`: O sheet do celular está maximizado (pela alça).
  - `data-sheet-dragging`: A alça do sheet está sendo arrastada (a altura e, abaixo da altura compacta, a posição seguem o ponteiro).
  - `data-refused`: Uma tentativa de fechar foi recusada (`persistent`, `loading`) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.
- `classNames.backdrop`
- `classNames.background`
- `classNames.header`
- `classNames.title`
- `classNames.description`
- `classNames.body`
  - `data-scroll-start`: O corpo rola e há conteúdo escondido acima da vista.
  - `data-scroll-end`: O corpo rola e há conteúdo escondido abaixo da vista.
- `classNames.footer`
- `classNames.close`
- `classNames.handle`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DialogPart](https://geminexus.github.io/Reactify/api/tipos/DialogPart.md), [DialogSize](https://geminexus.github.io/Reactify/api/tipos/DialogSize.md), [FormActions](https://geminexus.github.io/Reactify/api/tipos/FormActions.md), [FormBuilderHandle](https://geminexus.github.io/Reactify/api/tipos/FormBuilderHandle.md), [FormBuilderPart](https://geminexus.github.io/Reactify/api/tipos/FormBuilderPart.md), [FormDialogSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormDialogSlotProps.md), [FormDialogStep](https://geminexus.github.io/Reactify/api/tipos/FormDialogStep.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md), [ValidateOn](https://geminexus.github.io/Reactify/api/tipos/ValidateOn.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/FormDialog.json](https://geminexus.github.io/Reactify/api/FormDialog.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
