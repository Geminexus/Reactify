# TextField

Texto de uma linha fora do `FormBuilder`, com o mesmo desenho e a mesma
máscara do campo `text` do formulário. Controlado com `value` (a presença
da prop decide), não controlado com `defaultValue`; o `onChange` recebe a
string. Serve direto no `Controller` do react-hook-form (`{...field}`).

```tsx
import { TextField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `counter` | `boolean \| number` | — | Contador de caracteres sob o campo: `true` mostra quantos há; um número mostra "atual/máximo". Só mostra: o limite em si é regra do schema (`max`), e o campo não corta a digitação. Acima do número, o contador fica `text-destructive` e leva `data-over`. |
| `density` | `KitDensity` | `"default"` | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue o `data-density` do ancestral (`default` sem nenhum). |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `mask` | `MaskPattern` | — | Máscara da digitação: um preset (`cpf`, `cnpj`, `phone` com 10 ou 11 dígitos, `cep`), um padrão (`#` dígito, `A` letra, `X` qualquer; o resto é fixo, como em `"AAA-####"`) ou uma função que recebe o texto digitado e devolve o padrão. O `cnpj` aceita letras nas 12 primeiras posições (CNPJ alfanumérico), sempre maiúsculas. O campo sempre mostra o valor mascarado. |
| `prefix` | `ReactNode` | — | Texto fixo antes do valor, dentro da moldura (`R$`, `https://`). Não faz parte do valor; entra na descrição acessível do controle. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `suffix` | `ReactNode` | — | Texto fixo depois do valor (`kg`, `%`), com as mesmas regras do `prefix`. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `preserveMask` | `boolean` | — | `true` guarda o valor com a máscara ("123.456.789-01"); o padrão guarda só o que foi digitado nos tokens ("12345678901"). |
| `inputType` | `"text" \| "email" \| "tel" \| "url" \| "search"` | `"text"` | O `type` do input, que decide o teclado do celular e a validação do navegador. Padrão `"text"`. Com `mask`, o teclado numérico ou de telefone já vem do preset. |
| `autoComplete` | `string` | — | O `autocomplete` nativo do input (`"email"`, `"postal-code"`, `"off"`…). |
| `classNames` | `Partial<Record<"counter" \| "control" \| "label" \| "prefix" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `string \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `string \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

## Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

## Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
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

Tipos do kit citados: [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [MaskPattern](https://geminexus.github.io/Reactify/api/tipos/MaskPattern.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/TextField.json](https://geminexus.github.io/Reactify/api/TextField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
