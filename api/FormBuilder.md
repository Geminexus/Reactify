# FormBuilder

Formulário a partir de seções e campos tipados, validado pelo schema Zod.
Formulário repetitivo usa este; o caso complexo se escreve à mão com os
mesmos campos do kit. A config não carrega regra de negócio: `show` é a
única lógica, uma função pura dos valores.

Seções se aninham (`sections`), podem ser recolhíveis (`defaultOpen: false`
começa fechada) e condicionais (`show`); uma entrada `type: "repeat"` é a
seção repetível e `type: "content"` desenha conteúdo com os valores atuais
(o total do pedido). Para uma seção só, `fields` dispensa `sections`. A
célula de cada campo só redesenha quando o campo dela muda; os valores do
formulário inteiro só são acompanhados quando há `show` ou conteúdo.
Qualquer campo aceita `component`
(controle próprio). Campo com vários erros mostra o primeiro e o selo
"+N"; o envio com erro faz os campos com erro tremerem (fora do movimento
reduzido) e leva o foco ao primeiro.

`className` e `classNames` (`formBuilderParts`) aceitam padrão pelo
`KitProvider` e pelo `KitDefaults` (chave `FormBuilder`). Cada campo se
customiza pela config: `className` (a célula na grade) e `classNames` (as
partes da moldura, chave `Field`, e as próprias do tipo, com a chave dele).

```tsx
import { FormBuilder } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `schema` (obrigatória) | `ZodObject<$ZodLooseShape, $strip>` | — | Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). |
| `sections` | `FormSection<output<S>>[]` | — | Seções e campos do formulário, na ordem da tela: cada campo diz o `name` (chave do schema), o tipo e o `colSpan` na grade de 12 colunas. Entre os campos cabe conteúdo (`type: "content"`, como o total do pedido). Para uma seção só, sem título, use `fields`. |
| `fields` | `FormEntry<output<S>>[]` | — | Atalho de uma seção sem título: os campos (e conteúdo) direto, sem `sections`. Com as duas, vale `sections` e o kit avisa em dev. |
| `actions` | `FormActions` | — | Ações na linha do enviar, antes dele (Cancelar, Excluir). Use o `Button` do kit: ele é `type="button"` e não envia o formulário. Em função, recebe `{ submitting }` para desabilitar a ação enquanto o envio corre. |
| `headingLevel` | `2 \| 3` | `3` | Nível do título das seções: `3` (padrão) ou `2`, quando o formulário é o conteúdo principal da página. As seções de dentro ficam um nível abaixo. |
| `defaultValues` | `(BrowserNativeObject \| NestedValue) & Record<string, unknown> \| { [x: string]: unknown; }` | — | Valores iniciais dos campos; o que falta começa vazio. O vazio de texto (`""`) vira `undefined`. Mudar depois (dado que chegou) preenche os campos que a pessoa não editou; objeto novo com o mesmo conteúdo não reinicia. |
| `loadDefaults` | `() => Promise<DefaultValues<output<S>>>` | — | Valores iniciais buscados ao montar (no `FormDialog`, ao abrir), por cima do `defaultValues`. Enquanto carrega, mostra o esqueleto; a falha mostra o erro com "Tentar de novo". O que chega não conta como alteração. |
| `validateOn` | `ValidateOn` | `"submit"` | Quando o campo valida: `"submit"` (padrão) no envio, e depois a cada mudança; `"blur"` ao sair do campo; `"change"` a cada mudança. Campo com erro sempre revalida quando o valor muda. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`). Padrão `"submit"`. |
| `formRef` | `Ref<FormBuilderHandle<output<S>>>` | — | Acesso de fora ao formulário (`FormBuilderHandle`): `reset`, `validate`, `resetValidation`, `setValues`, `getValues`, `setErrors`, `isDirty` e `submit` (o envio do botão, que devolve se deu certo). Dentro de um `component`, o `useFormContext` do react-hook-form também lê e escreve os campos. |
| `id` | `string` | — | `id` do `<form>`, para um botão de fora enviar com `form={id}`. |
| `submitLabel` | `string` | — | Rótulo do botão de enviar no fim do formulário; sem ele, o botão fica de fora. |
| `className` | `string` | — | Classes do `<form>`. |
| `classNames` | `ClassNames<FormBuilderPart>` | — | Classes por parte (`formBuilderParts`), somadas às do kit e às dos padrões (chave `FormBuilder`); no conflito, vence a da instância. |
| `saveBar` | `boolean \| Pick<SaveBarProps, "placement" \| "persistent" \| "warnOnUnload" \| "slots" \| "className" \| "classNames">` | — | Barra de salvar (`SaveBar`) ligada ao formulário: aparece com alteração pendente (`isDirty`), Salvar envia pelo fluxo normal (valida e chama o `onSubmit`) e Descartar volta ao que estava salvo. Todo envio que dá certo (com ou sem `saveBar`) faz dos valores enviados a nova base, e o `onDirtyChange(false)` chega. `true` usa a posição padrão; o objeto aceita `placement`, `slots`, `className` e `classNames`. Os botões de envio do formulário (`submitLabel`) seguem como estão. |
| `slotProps` | `SlotProps<FormBuilderSlotProps>` | — | Props das subpeças do kit (`FormBuilderSlotProps`): `card` (a seção), `saveErrorAlert` e `loadErrorAlert`. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`). @example <FormBuilder schema={schema} fields={fields} onSubmit={save} slotProps={{ card: { variant: "outlined" } }} /> |
| `disabled` | `boolean` | `false` | Formulário todo desabilitado: os campos esmaecem e não recebem edição, o botão de enviar fica desabilitado e o envio é ignorado (também o Enter). Os valores seguem no formulário. Cada campo também aceita o próprio `disabled`, inclusive como função dos valores. |
| `readonly` | `boolean` | `false` | Formulário só para ler: os campos viram só leitura (valor visível, selecionável e focável, sem edição), o botão de enviar e a `saveBar` não aparecem e o envio é ignorado. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSubmit` | `((values: output<S>) => void) \| Promise<void>` | Envia os valores já validados (síncrono ou `async`). Para mostrar erro do servidor no campo, lance `FormSubmitError`; o que não tem campo vai para o erro geral. Outro erro vai ao console em dev e o topo mostra a mensagem do `onSubmitError` (ou a do kit). |
| `onSubmitError` | `(error: unknown) => string \| void` | Erro do `onSubmit` que não é `FormSubmitError` (rede, falha inesperada). Devolva um texto para trocar a mensagem do topo. Sem texto, o topo mostra o detalhe do servidor quando o erro o traz (`error.detail` ou `error.problem.detail`, como no `QueryState`) e, sem ele, a mensagem do kit (`messages.formSubmitError`). |
| `onDirtyChange` | `(dirty: boolean) => void` | Avisa quando o formulário passa a ter (ou deixa de ter) alteração pendente. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.section`
- `classNames.sectionToggle`
- `classNames.grid`
- `classNames.error`
- `classNames.loading`
- `classNames.actions`
- `classNames.submit`
- `classNames.repeatItem`
- `classNames.repeatItemTitle`
- `classNames.repeatAdd`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FormActions](https://geminexus.github.io/Reactify/api/tipos/FormActions.md), [FormBuilderHandle](https://geminexus.github.io/Reactify/api/tipos/FormBuilderHandle.md), [FormBuilderPart](https://geminexus.github.io/Reactify/api/tipos/FormBuilderPart.md), [FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [ValidateOn](https://geminexus.github.io/Reactify/api/tipos/ValidateOn.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/FormBuilder.json](https://geminexus.github.io/Reactify/api/FormBuilder.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
