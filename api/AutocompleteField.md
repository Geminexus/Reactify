# AutocompleteField

Opção buscável de uma lista longa fora do `FormBuilder`. Com `multiple`, o
valor é a lista dos `value` (`[]` sem escolha); sem ele, um `value` ou
`null`. Controlado com `value`, não controlado com `defaultValue`.

```tsx
import { AutocompleteField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `FieldOptionValue \| V[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `popupHeader` | `FieldPopupContent` | — | Fixo no topo do painel, acima da lista (que rola): um título, uma ação ("Limpar recentes"). Com Tab, o foco vai do campo às ações dele; Esc ou Shift+Tab voltam ao campo. |
| `popupFooter` | `FieldPopupContent` | — | Fixo no pé do painel, abaixo da lista. Mesmo teclado do `popupHeader`. |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "option" \| "popupHeader" \| "popupFooter" \| "chip" \| "empty" \| "control" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `filter` | `(option: FieldOption, query: string) => boolean` | — | Decide se a opção aparece para o texto digitado. Recebe a opção já normalizada, com `description`. Padrão: o rótulo contém o texto, sem caixa nem acento. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `defaultOpen` | `boolean` | `false` | A lista (no `date`, o calendário) começa aberta ao montar; depois, abre e fecha como sempre. Não abre com `readonly` nem `disabled`. Padrão `false`. |
| `loadOptions` | `(query: string) => Promise<FieldOption[]>` | — | Busca as opções no servidor: ao abrir a lista (com o texto digitado até ali, vazio na primeira vez) e a cada tecla com ela aberta. Vale a resposta da busca mais recente; o campo fica `loading` enquanto ela não chega, e o erro aparece na lista. |
| `loadOption` | `(value: FieldOptionValue) => Promise<FieldOption<unknown> \| null>` | — | Rótulo de um valor que nenhuma busca trouxe (valor inicial na edição). Sem ela, o campo mostra o próprio valor. Recebe o valor com o tipo guardado; uma função que só aceita texto (`(id: string) => …`) também serve, para os valores que são sempre texto. |
| `minQueryLength` | `number` | — | Quantas letras o texto precisa ter para `loadOptions` buscar. Abaixo disso a lista mostra o estado vazio, sem buscar. Padrão 0 (busca ao abrir). |
| `maxChips` | `number` | — | Com `multiple`, quantas escolhas aparecem como Chip; as demais viram um botão "+N" que abre a lista. Sem ele, todas aparecem. |
| `allowCreate` | `boolean` | — | Aceita valor novo (tags): com um texto que não é rótulo de nenhuma opção (sem caixa nem acento), a lista mostra por último o item "Criar “texto”", que se escolhe por seta, clique ou Enter (Enter sem destaque também cria). A opção criada guarda o próprio texto como `value` e fica na lista, marcada, nas aberturas seguintes e nas buscas de `loadOptions`. |
| `value` | `FieldOptionValue \| V[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<AutocompleteFieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. |
| `placeholder` | `string` | — |  |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` | `FieldOptions<T>` | — |  |
| `renderItem` | `FieldOptionRender<T>` | — | Desenha cada opção da lista; `option.item` é o objeto da API. Ver `FieldOptionRender`. |
| `multiple` | `boolean` | — |  |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: ChangeValue<V \| null>) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

## Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

## Partes

- `classNames.popup`
- `classNames.popupHeader`
- `classNames.popupFooter`
- `classNames.option`
  - `data-selected`: A opção está no valor do campo.
  - `data-disabled`: A opção não se escolhe (`disabled`).
- `classNames.chip`
- `classNames.empty`
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-open`: O painel de sugestões está aberto.
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [AutocompleteFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/AutocompleteFieldSlotProps.md), [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldPopupContent](https://geminexus.github.io/Reactify/api/tipos/FieldPopupContent.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/AutocompleteField.json](https://geminexus.github.io/Reactify/api/AutocompleteField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
