# FormSections

As seções e a grade do `FormBuilder` dentro do formulário do app: o app tem
o `useForm`, o `<form>`, o resolver e o botão de enviar; o kit desenha os
campos, que escrevem no `form` dele. Serve para pôr campos do kit num
formulário que já existe ou que o app precisa controlar por inteiro.

O app é dono do formulário, então o `FormSections` não faz o que o
`FormBuilder` faz com o próprio:
- não normaliza o vazio de texto (`""` fica `""`, e "digitou e apagou"
  conta como alteração no `isDirty` do app quando o valor inicial não era
  `""`);
- não tem `defaultValues`, `loadDefaults` nem `validateOn`: os valores
  iniciais e o modo de validação são os do `useForm` do app;
- não marca `required` (sem schema, não sabe o que é obrigatório) e não
  tem `formRef`, `saveBar` nem erro geral no topo;
- `show` só esconde o campo: o schema do app decide se o escondido valida
  (o valor fica no formulário);
- o envio de arquivo funciona, mas não bloqueia o envio do app;
- o item novo da repetível entra como o `newItem` dá; só o campo de texto
  (`text`, `textarea`, `secret`, `otp`) que falta nele nasce `""` (o vazio
  que um `z.string()` aceita), e os outros que faltam ficam `undefined`.

O envio com erro (o `submitCount` do app sobe com erros) faz os campos com
erro tremerem e abre a seção recolhida que tem erro; o foco vai ao primeiro
campo com erro, pelo `handleSubmit` do app. O `form` muda de identidade só
quando o app troca de formulário: as células não redesenham a cada tecla.

```tsx
import { FormSections } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `form` (obrigatória) | `UseFormReturn<V>` | — | O formulário do app (o retorno do `useForm` dele, com o resolver dele): os campos leem e escrevem nele. Precisa ser a mesma cópia do react-hook-form que o kit usa (é dependência par do pacote). |
| `sections` | `FormSection<V>[]` | — | Seções e campos, como no `FormBuilder` (grade de 12 colunas, repetível, conteúdo). |
| `fields` | `FormEntry<V>[]` | — | Atalho de uma seção sem título; com `sections`, vale `sections` e o kit avisa em dev. |
| `disabled` | `boolean` | — | Todos os campos desabilitados. O `disabled` do `useForm` do app também desabilita. |
| `readonly` | `boolean` | — | Todos os campos só para ler (valor visível e focável, sem edição). |
| `headingLevel` | `2 \| 3` | — | Nível do título das seções: `3` (padrão) ou `2`; as de dentro ficam um nível abaixo. |
| `className` | `string` | — | Classes da raiz (o bloco das seções). |
| `classNames` | `ClassNames<FormBuilderPart>` | — | Classes por parte, as do `FormBuilder` (`formBuilderParts`): aqui valem `section`, `sectionToggle`, `grid`, `repeatItem`, `repeatItemTitle` e `repeatAdd` (sem formulário nem botão, `error`, `loading`, `actions` e `submit` não aparecem). Somam aos padrões da chave `FormBuilder`. |
| `slotProps` | `SlotProps<Pick<FormBuilderSlotProps, "card" \| "repeatItemCard">>` | — | Props das subpeças do kit: `card` e `repeatItemCard`, os `Card` da seção e do item da repetível (como no `FormBuilder`). Somam aos padrões da chave `FormBuilder`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.section`
- `classNames.grid`
- `classNames.error`
- `classNames.loading`
- `classNames.sectionToggle`
- `classNames.actions`
- `classNames.submit`
- `classNames.repeatItem`
- `classNames.repeatItemTitle`
- `classNames.repeatAdd`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FormBuilderPart](https://geminexus.github.io/Reactify/api/tipos/FormBuilderPart.md), [FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md), [FormSection](https://geminexus.github.io/Reactify/api/tipos/FormSection.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/FormSections.json](https://geminexus.github.io/Reactify/api/FormSections.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
