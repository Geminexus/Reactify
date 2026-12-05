---
"@geminexus/reactify": minor
---

Formulário e campos: campos convencionais soltos, estado dos campos, opções com objetos da API, seções sobre o `useForm` do app e `FormDialog` completo.

- **Quebra:** `TextField`, `TextareaField`, `NumberField`, `CurrencyField`, `SecretField`, `OtpField`, `DateField`, `SelectField`, `AutocompleteField`, `RadioField`, `CheckboxField`, `SwitchField`, `SliderField` e `FileField` passam a ser os campos convencionais (`label`, `value`/`defaultValue`, `onChange(valor)`, `error`, `ref`). O renderizador que recebia `config` virou `*Renderer` (`TextFieldRenderer`…), interno. Quem usava o campo antigo com `config` troca para as props do campo convencional.
- **Quebra:** `FieldRendererProps` exige `disabled`, `readonly` e `required`. Quem chama um renderizador direto, ou escreve um `component` que o repassa, passa os três.
- **Quebra:** `react-hook-form` (^7.92, a versão testada) virou peer dependency obrigatória. Rode `pnpm add react-hook-form`; duas cópias dele no app não se enxergam. O kit depende da base do formulário e da semântica de `reset` dessa versão: versão mais antiga não serve.
- **Quebra:** `FieldOption.value` aceita número (`string | number`). Código que lê o `value` como texto trata os dois tipos. `loadOption` virou assinatura de método e recebe `FieldOptionValue`.
- **Quebra:** no `FormBuilder` e no `FormDialog`, o `""` de texto (`text`, `textarea`, `secret`, `otp`) vira `undefined` no `onSubmit`, no `getValues` e no `useFormContext`. Use `.optional()` no schema.
- **Quebra:** com o vazio `undefined`, a mensagem de `z.string().min(1, "msg")` cede ao "obrigatório" do kit. Migre a mensagem própria para `z.string("msg")`.
- **Quebra:** o renderizador do `secret` emite `""` em vez de `undefined`. Quem o chama direto (como o `TableFilters`) trata `""` como vazio.
- **Quebra:** `rules.*({ required: false })` devolve `z.ZodOptional<z.ZodString>` em vez de `z.ZodString`. Quem tipava o retorno como `ZodString` ajusta o tipo; o `.optional()` a mais continua valendo.
- **Quebra:** `show` em schema com `refine` ou `superRefine` no objeto não lança mais na montagem: a regra é reaplicada sobre o valor sem a chave. Quem capturava esse erro tira o tratamento.
- **Quebra:** `defaultValues` que muda depois da montagem atualiza os campos ainda não editados (antes era ignorado). Quem trocava os valores por `defaultValues` para forçar um estado usa `formRef.reset(valores)`.
- **Quebra:** os valores do formulário ganham chaves `undefined` nos campos ausentes. Comparação por igualdade estrita de objeto ou `Object.keys` sobre o valor enviado passa a ver essas chaves.
- **Quebra:** o erro do servidor (`FormSubmitError` ou `setErrors`) some quando a pessoa edita o campo; o campo com erro revalida a cada mudança, também antes do primeiro envio. Quem contava com o erro fixo até o próximo envio mostra o aviso por outro meio.
- **Quebra:** `FormSubmitError.fieldErrors` passa de `Record<string, string>` para `Record<string, string | readonly string[]>`. Quem lê `error.fieldErrors[campo]` como texto trata a lista.
- **Quebra:** `new FormSubmitError({})` tem `message` `""` (antes, um texto fixo em pt-BR); o topo do formulário usa `messages.formSubmitError` do `locale`. Quem lia o `message` para exibir usa o texto do `locale`.
- **Quebra:** erro de envio que não é `FormSubmitError` vai ao `console.error` em dev. Teste de app que falha com console sujo silencia essa chamada, ou usa `onSubmitError` para o texto do topo.
- **Quebra:** `renderItemTitle` e `renderItemActions` da seção repetível recebem um objeto: `({ index, item })` e `({ index, item, duplicate, move, remove })`, no lugar de `(index)`. Troque `(index) =>` por `({ index }) =>`.
- **Quebra:** `messages.removeItem` recebe o título do item (`(title: string) => string`, "Remover Contato 1"), no lugar da posição. Quem trocava a mensagem em `messages` passa a usar o título.
- **Quebra:** o `FormDialog` não aceita mais `saveBar` no tipo (antes era aceito e ignorado). Tire a prop.
- **Quebra:** `FormEntry` inclui `ContentEntry` (`type: "content"`, sem `name`). Quem percorre `section.fields` lendo `entry.name` estreita pelo `type` antes (`entry.type !== "content"`).
- **Quebra:** o `colSpan` do campo aceita um valor por breakpoint (`{ base: 12, md: 6 }`). Quem lia `config.colSpan` de um campo como número trata também o objeto.
- **Quebra:** os campos de escolha soltos inferem o genérico `V` do valor a partir das opções. Quem passava o genérico à mão confere o tipo inferido.
- **Quebra:** no autocomplete com valor e `clearable`, a seta de abrir aparece junto do Limpar (antes o Limpar a escondia). Quem estilizava o gatilho conta com os dois controles.
- **Quebra:** o `FileField` ganha `layout` (`"dropzone"` ou `"input"`), não `variant`: `variant` fica só para estilo.
- Estado do campo: `disabled` (também como função dos valores), `readonly` e `required` em todo campo, e `disabled`/`readonly` no `FormBuilder`, no `FormDialog` e no `FormSections`. `required` sai do schema.
- Campos de texto: `inputType`, `autoComplete`, `maxRows`, `controls` (número), `slots` (`prependInner`/`appendInner`), `clearable` padrão por `KitDefaults`, contador que avisa ao estourar; `SecretField` com `autoComplete`.
- `OtpField`: `pattern`, `masked`, `loading`, `onComplete` e `submitOnComplete`. `SliderField`: `formatValue`, e o foco de erro vai ao slider.
- Opções: `optionLabel` e `optionValue` (chave ou função) para objetos da API, `disabled` e `group` na opção, texto como opção (`"Pago"`). `SelectField` com `multiple` e `clearable` (no `multiple`, o Limpar grava `[]`, como desmarcar uma a uma). `CheckboxField` em grupo (`options`, `inline`), `RadioField` com `inline`. `AutocompleteField` com `maxChips` (o "+N" abre a lista), `filter` e `minQueryLength`.
- `DateField` com `valueFormat: "iso"` (texto `yyyy-MM-dd`, ou `{ from, to }` com `range`). `FileField` com `layout: "input"`, `ExistingFile` e `FileFieldItem` (arquivo já enviado, com link e remover) e `onUploadStateChange` no campo solto.
- `FormBuilder`: `formRef` (`FormBuilderHandle`: `reset`, `validate`, `resetValidation`, `setValues`, `getValues`, `setErrors`, `isDirty`), `onDirtyChange`, `onSubmitError`, `loadDefaults`, `validateOn`, `saveBar` e `actions` como função `({ submitting })` (o mesmo tipo `FormActions` do `FormDialog`). Todo envio que dá certo, com ou sem `saveBar`, faz dos valores enviados a nova base: `isDirty()` e `onDirtyChange(false)` voltam depois de salvar. `sections` é opcional (atalho `fields`), `FormEntry` ganha `content`, e a seção sem campo visível não mostra título.
- `FormSections`: as seções e a grade do `FormBuilder` sobre o `useForm` do app, que segue dono do `<form>`, do resolver e do botão.
- `FormDialog`: `open` e `onOpenChange` opcionais (com `defaultOpen` e `trigger`), `title` e `description` como `ReactNode`, `size`, `steps`, `confirmOnClose` e `actions` como função `({ submitting })`. O foco volta ao gatilho ao fechar.
- `FormSubmitError` sai da raiz do pacote.
- `messages` (pt-BR e en-US): `selectedMore`, `moreChosen`, `searchTooShort`, `optionalMark`, `counterOver`, `fileChoose`, `fileNone`, `moveItemUp` e `moveItemDown` (subir e descer item da seção repetível, com o título dele).
- `icons`: `moveUp` e `moveDown`, os ícones de subir e descer item da seção repetível.
