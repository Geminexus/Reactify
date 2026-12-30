# Campos de escolha

Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.

```tsx
import { SelectField, AutocompleteField, RadioField, CheckboxField, SwitchField, SliderField, ColorField } from "@geminexus/reactify";
```

## API

### SelectField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `FieldOptionValue \| V[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "option" \| "group" \| "groupLabel" \| "control" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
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
| `maxLabels` | `number` | — | Com `multiple`, quantos rótulos o gatilho mostra antes do "+N" (inteiro, 1 ou mais). O padrão do app vem da chave `SelectField` do `KitDefaults`. Padrão 2. |
| `value` | `FieldOptionValue \| V[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<SelectFieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. |
| `placeholder` | `string` | — |  |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` (obrigatória) | `FieldOptions<T>` | — |  |
| `renderItem` | `FieldOptionRender<T>` | — | Desenha o conteúdo de cada opção; `option.item` é o objeto da API (com `optionLabel`/`optionValue`). Ver `FieldOptionRender`. @example renderItem={(option, { selected }) => ( <ListItem density="compact" media={<Avatar name={String(option.label)} size="sm" />} title={option.label} description={option.item?.cidade} selected={selected} /> )} |
| `multiple` | `boolean` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: ChangeValue<V \| null>) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `classNames.popup`
- `classNames.option`
  - `data-selected`: A opção está no valor do campo.
  - `data-disabled`: A opção não se escolhe (`disabled`).
- `classNames.group`
- `classNames.groupLabel`
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SelectFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SelectFieldSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### AutocompleteField

#### Props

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

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `((value: ChangeValue<V \| null>) => void) \| ((value: V[]) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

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

### RadioField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `FieldOptionValue \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `classNames` | `Partial<Record<"prefix" \| "option" \| "control" \| "optionLabel" \| "optionDescription" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `inline` | `boolean` | — | As opções em linha a partir de `md`; no celular seguem em coluna. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `value` | `FieldOptionValue \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `layout` | `"list" \| "cards"` | — | A linha com o botão antes do texto (padrão). |
| `indicatorPlacement` | `RadioIndicatorPlacement` | — | O lado do botão no cartão: `end` (padrão, no fim) ou `start` (no começo). Lógicos: no RTL, `end` fica à esquerda. Sai em `data-indicator-placement` na raiz. @example layout: "cards", indicatorPlacement: "start" |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` (obrigatória) | `FieldOptions<T>` | — |  |
| `renderItem` | `FieldOptionRender<T>` | — | Desenha o texto ao lado do botão de cada opção; `option.item` é o objeto da API. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `(value: ChangeValue<V \| null>) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-layout` (`"list" | "cards"`): A forma das opções (`layout`).
  - `data-indicator-placement` (`"start" | "end"`): O lado do botão no cartão (`indicatorPlacement`); só com `layout="cards"`.
- `classNames.option`
  - `data-checked`: A opção é a escolhida.
- `classNames.control`
- `classNames.optionLabel`
- `classNames.optionDescription`
- `classNames.prefix`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [ChangeValue](https://geminexus.github.io/Reactify/api/tipos/ChangeValue.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RadioIndicatorPlacement](https://geminexus.github.io/Reactify/api/tipos/RadioIndicatorPlacement.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### CheckboxField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `V[] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `selectAll` | `ReactNode` | — | Em grupo (com `options`), a caixa mestre antes das opções: marca ou desmarca todas as que se escolhem, fica mista (`aria-checked="mixed"`) com parte marcada e mostra a contagem das que se escolhem ("3/5"; as desabilitadas não entram). `true` usa o texto do kit (`messages.selectAllOptions`); um nó é o rótulo. Sem efeito sem `options`. @example selectAll: "Todas as permissões" |
| `classNames` | `Partial<Record<"prefix" \| "option" \| "control" \| "optionLabel" \| "optionDescription" \| "selectAll" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `inline` | `boolean` | — | Em grupo (com `options`), as opções em linha a partir de `md`; no celular seguem em coluna. Sem efeito sem `options`. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `value` | `V[] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `optionLabel` | `string \| number \| symbol \| ((item: T) => string)` | — |  |
| `optionValue` | `string \| number \| symbol \| ((item: T) => FieldOptionValue)` | — |  |
| `options` (obrigatória) | `readonly (FieldOption<unknown> & { value: V; })[] \| readonly V[] \| FieldOptions<T>` | — |  |
| `renderItem` | `FieldOptionRender<T>` | — | Desenha o texto ao lado da caixa de cada opção; `option.item` é o objeto da API. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onBlur` | `() => void` |  |
| `onChange` | `(value: V[]) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-label-placement` (`"hidden" | "inline"`): O rótulo fora do lugar de sempre no `base` (`labelPlacement`); ausente no `top`.
- `classNames.control`
- `classNames.option`
- `classNames.optionLabel`
- `classNames.optionDescription`
- `classNames.selectAll`
- `classNames.prefix`
- `classNames.counter`
  - `data-over`: O texto passou do limite do `counter` (número).
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
  - `data-variant` (`"outlined" | "filled" | "tonal" | "solo" | "underlined"`): O estilo da moldura em vigor (`variant`, da config ou dos padrões).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### SwitchField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `classNames` | `Partial<Record<"prefix" \| "control" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `boolean \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `boolean \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: boolean) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-label-placement` (`"hidden" | "inline"`): O rótulo fora do lugar de sempre no `base` (`labelPlacement`); ausente no `top`.
- `classNames.control`
- `classNames.prefix`
- `classNames.counter`
  - `data-over`: O texto passou do limite do `counter` (número).
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
  - `data-variant` (`"outlined" | "filled" | "tonal" | "solo" | "underlined"`): O estilo da moldura em vigor (`variant`, da config ou dos padrões).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### SliderField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `classNames` | `Partial<Record<"prefix" \| "control" \| "track" \| "indicator" \| "thumb" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `step` | `number` | — | Quanto as setas (botões e teclado) andam; padrão 1. Param em `min` e `max`. |
| `min` | `number` | — |  |
| `max` | `number` | — |  |
| `marks` | `readonly { value: number; label?: ReactNode; }[]` | — | Marcas sob a régua, com rótulo opcional. Em telas estreitas, com mais de 3 rótulos, só o primeiro e o último aparecem. |
| `snap` | `boolean` | — | Prende o valor às `marks` (teclado e ponteiro). Sem marcas, não faz nada. |
| `range` | `boolean` | — | Dois polegares: o valor é um par `[de, até]`, com "Mínimo" e "Máximo" como nomes acessíveis. O schema do formulário valida o par (`de ≤ até`). |
| `showValue` | `"always" \| "drag"` | — | Balão com o valor sobre o polegar. `drag` (padrão) mostra ao arrastar, passar o mouse e focar pelo teclado; `always` fica sempre à vista. |
| `formatValue` | `(value: number) => string` | — | Texto do balão do valor (`30%`, `R$ 30`). Padrão: `formatCount`, do `locale`. |
| `slotProps` | `SlotProps<FieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `value` | `number \| [number, number] \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `defaultValue` | `number \| [number, number] \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `className` | `string` | — | Classes da raiz do campo. |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `((value: number) => void) \| ((value: [number, number] \| undefined) => void)` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-invalid`: Campo com erro à vista.
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-label-placement` (`"hidden" | "inline"`): O rótulo fora do lugar de sempre no `base` (`labelPlacement`); ausente no `top`.
- `classNames.track`
- `classNames.indicator`
- `classNames.thumb`
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
  - `data-over`: O texto passou do limite do `counter` (número).
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-disabled`: Campo desabilitado (`disabled`).
  - `data-readonly`: Campo somente leitura (`readonly`).
  - `data-variant` (`"outlined" | "filled" | "tonal" | "solo" | "underlined"`): O estilo da moldura em vigor (`variant`, da config ou dos padrões).
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### ColorField

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). @example <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} /> |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `swatches` | `readonly ColorSwatch[]` | — | Paleta sugerida, no painel: cada cor é o texto dela (`"#1D4ED8"`, qualquer cor CSS, ou um tom do kit como `"primary"`) ou `{ value, label }`, com o nome que o leitor de tela diz ("Azul da marca"). Escolher uma grava a cor no `format` do campo. @example swatches: ["primary", { value: "#F59E0B", label: "Âmbar" }] |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "control" \| "thumb" \| "swatch" \| "area" \| "slider" \| "swatches" \| "swatchOption" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `label` (obrigatória) | `ReactNode` | — | Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado ao controle: o nome acessível é o texto que ele renderiza. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `defaultOpen` | `boolean` | `false` | A lista (no `date`, o calendário) começa aberta ao montar; depois, abre e fecha como sempre. Não abre com `readonly` nem `disabled`. Padrão `false`. |
| `format` | `ColorFormat` | — | A notação do valor: `hex` (`"#1D4ED8"`, o padrão), `rgb` (`"rgb(29 78 216)"`) ou `hsl` (`"hsl(224 76% 48%)"`). A digitação aceita as três e converte. |
| `alpha` | `boolean` | `false` | Com transparência: o painel ganha o trilho de alfa e o valor a leva quando é menor que 1 (`"#1D4ED880"`, `"rgb(29 78 216 / 0.5)"`). Sem ela, toda cor sai opaca. Padrão `false`. |
| `swatchesOnly` | `boolean` | `false` | Só a paleta: o painel não traz a área livre nem os trilhos, e o texto digitado só vale se for uma das cores dela. Pede `swatches`. Padrão `false`. |
| `eyeDropper` | `boolean` | `true` | O conta-gotas, que pega uma cor de qualquer ponto da tela. Só aparece onde o navegador o oferece (`EyeDropper`); `false` o tira. Padrão `true`. |
| `slotProps` | `SlotProps<InputSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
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
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onBlur` | `() => void` |  |

#### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

#### Partes

- `classNames.swatch`
  - `data-empty`: O campo não tem cor (ou o texto não é uma cor).
- `classNames.popup`
- `classNames.area`
- `classNames.slider`
  - `data-channel` (`"hue" | "alpha"`): O que o trilho move: o matiz ou a transparência.
- `classNames.thumb`
- `classNames.swatches`
- `classNames.swatchOption`
  - `data-selected`: A cor da paleta é o valor do campo.
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [ColorFormat](https://geminexus.github.io/Reactify/api/tipos/ColorFormat.md), [ColorSwatch](https://geminexus.github.io/Reactify/api/tipos/ColorSwatch.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [InputSlotProps](https://geminexus.github.io/Reactify/api/tipos/InputSlotProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Peças

### AutocompleteField

Busca entre muitas opções enquanto digita, sem caixa nem acento. Digite “bom”.

```tsx title="convencional.tsx"
import { useState } from "react";
import { AutocompleteField } from "@geminexus/reactify";

import { customers } from "./clientes";

function CustomerPicker() {
  // O `onChange` recebe o `value` da opção; limpo, `undefined`.
  const [customerId, setCustomerId] = useState<string | number | undefined>(undefined);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <AutocompleteField
        label="Cliente"
        name="customerId"
        options={customers}
        placeholder="Busque pelo nome"
        clearable
        value={customerId}
        onChange={setCustomerId}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(customerId) ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { customers } from "./clientes";

const schema = z.object({ customerId: z.string({ error: "Escolha o cliente." }) });

export default function CustomerPickerForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "customerId",
          type: "autocomplete",
          label: "Cliente",
          options: customers,
          placeholder: "Busque pelo nome",
        },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Cliente escolhido");
      }}
    />
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

[API do AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md)

### RadioField

Poucas opções, todas à vista, cada uma com uma linha de apoio. Uma parada de Tab; as setas trocam a marcada.

```tsx title="convencional.tsx"
import { useState } from "react";
import { RadioField } from "@geminexus/reactify";

import { deliveryOptions } from "./pedidos";

function DeliveryMethod() {
  // O `onChange` recebe o `value` da opção marcada.
  const [delivery, setDelivery] = useState<string | number | undefined>("standard");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        value={delivery}
        onChange={setDelivery}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(delivery) ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { deliveryOptions } from "./pedidos";

const schema = z.object({
  delivery: z.enum(["pickup", "standard", "express"], { error: "Escolha a forma de entrega." }),
});

export default function DeliveryMethodForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ delivery: "standard" }}
      fields={[
        { name: "delivery", type: "radio", label: "Forma de entrega", options: deliveryOptions },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Forma de entrega salva");
      }}
    />
  );
}
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

[API do RadioField](https://geminexus.github.io/Reactify/api/RadioField.md)

### CheckboxField

Um sim ou não que vale no envio, com a explicação ao lado. Com `options`, vira um grupo de caixas e o valor, a lista das marcadas.

```tsx title="convencional.tsx"
import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

function InvoiceByEmail() {
  // O `onChange` recebe `true` ou `false`.
  const [byEmail, setByEmail] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        hint="Vai para compras@bompreco.com.br."
        value={byEmail}
        onChange={setByEmail}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{String(byEmail)}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ invoiceByEmail: z.boolean() });

export default function InvoiceByEmailForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ invoiceByEmail: true }}
      fields={[
        {
          name: "invoiceByEmail",
          type: "checkbox",
          label: "Enviar a nota fiscal por e-mail",
          hint: "Vai para compras@bompreco.com.br.",
        },
      ]}
      submitLabel="Finalizar pedido"
      onSubmit={() => {
        toast.success("Pedido finalizado");
      }}
    />
  );
}
```

[API do CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md)

### SwitchField

Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva.

```tsx title="convencional.tsx"
import { SwitchField, toast } from "@geminexus/reactify";

// A chave vale na hora: cada troca já salva a preferência.
function CustomerNotice() {
  return (
    <SwitchField
      className="w-full max-w-sm"
      label="Avisar o cliente a cada mudança de status"
      hint="Por e-mail e WhatsApp."
      defaultValue
      onChange={(on) => {
        toast.success(on ? "Avisos ligados" : "Avisos desligados");
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ notifyCustomer: z.boolean() });

export default function CustomerNoticeForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ notifyCustomer: true }}
      fields={[
        {
          name: "notifyCustomer",
          type: "switch",
          label: "Avisar o cliente a cada mudança de status",
          hint: "Por e-mail e WhatsApp.",
        },
      ]}
      submitLabel="Salvar preferências"
      onSubmit={() => {
        toast.success("Preferências salvas");
      }}
    />
  );
}
```

[API do SwitchField](https://geminexus.github.io/Reactify/api/SwitchField.md)

### SliderField

Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. Com `range`, dois polegares e o valor `[de, até]`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { SliderField } from "@geminexus/reactify";

const marks = [
  { value: 0, label: "0%" },
  { value: 15, label: "15%" },
  { value: 30, label: "30%" },
];

function MaxDiscount() {
  // O `onChange` recebe o número a cada passo do polegar.
  const [discount, setDiscount] = useState<number | undefined>(12);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        marks={marks}
        value={discount}
        onChange={setDiscount}
        formatValue={(value) => `${value}%`}
        hint="Acima disso, o pedido vai para aprovação."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{discount ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  maxDiscount: z.number().max(30, "O desconto vai até 30%."),
});

export default function MaxDiscountForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ maxDiscount: 12 }}
      fields={[
        {
          name: "maxDiscount",
          type: "slider",
          label: "Desconto máximo no pedido",
          min: 0,
          max: 30,
          marks: [
            { value: 0, label: "0%" },
            { value: 15, label: "15%" },
            { value: 30, label: "30%" },
          ],
          formatValue: (value) => `${value}%`,
          hint: "Acima disso, o pedido vai para aprovação.",
        },
      ]}
      submitLabel="Salvar política"
      onSubmit={() => {
        toast.success("Política de desconto salva");
      }}
    />
  );
}
```

[API do SliderField](https://geminexus.github.io/Reactify/api/SliderField.md)

### ColorField

Uma cor: digitada em hex, `rgb()` ou `hsl()`, ou escolhida no painel que a amostra abre, com a área de saturação e brilho, o trilho de matiz e a paleta. O valor é o texto da cor (`"#1D4ED8"`); sem cor, `undefined`.

```tsx title="convencional.tsx"
import { useState } from "react";
import { ColorField } from "@geminexus/reactify";

// A paleta sugerida: cada cor com o nome que o leitor de tela diz.
const brandColors = [
  { value: "#1D4ED8", label: "Azul" },
  { value: "#0F766E", label: "Verde-petróleo" },
  { value: "#16A34A", label: "Verde" },
  { value: "#F59E0B", label: "Âmbar" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#DC2626", label: "Vermelho" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#334155", label: "Grafite" },
];

function BrandColor() {
  // O `onChange` recebe o texto da cor (`"#1D4ED8"`) e `undefined` ao limpar.
  const [color, setColor] = useState<string | undefined>("#1D4ED8");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Cor da marca"
        value={color}
        onChange={setColor}
        swatches={brandColors}
        clearable
        hint="Digite em hex, rgb() ou hsl(), ou escolha no painel."
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{color ?? "undefined"}</code>
      </p>
    </div>
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "Dê um nome à etiqueta."),
  // O campo entrega a cor em hex maiúsculo; texto que não é cor chega como foi
  // digitado, e a regra o recusa.
  color: z
    .string({ error: "Escolha a cor da etiqueta." })
    .regex(/^#[0-9A-F]{6}$/, "Use uma cor em hex, como #1D4ED8."),
});

export default function OrderLabelForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ name: "Entrega expressa", color: "#EA580C" }}
      fields={[
        { name: "name", type: "text", label: "Nome da etiqueta" },
        {
          name: "color",
          type: "color",
          label: "Cor da etiqueta",
          swatches: ["#1D4ED8", "#16A34A", "#F59E0B", "#EA580C", "#DC2626", "#9333EA"],
        },
      ]}
      submitLabel="Salvar etiqueta"
      onSubmit={(values) => {
        toast.success(`Etiqueta "${values.name}" salva em ${values.color}`);
      }}
    />
  );
}
```

[API do ColorField](https://geminexus.github.io/Reactify/api/ColorField.md)

## Guia

### Props

#### Solto ou no formulário

O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "select"`, com a validação do schema zod. Troque o status.

```tsx title="convencional.tsx"
import { SelectField, toast } from "@geminexus/reactify";

import { orderStatuses } from "./pedidos";

function OrderStatus() {
  return (
    <SelectField
      className="w-full max-w-xs"
      label="Status do pedido"
      options={orderStatuses}
      defaultValue="picking"
      hint="O cliente recebe um aviso a cada troca."
      onChange={(status) => {
        const label = orderStatuses.find((option) => option.value === status)?.label;
        toast.success(`Pedido marcado como “${label}”`);
      }}
    />
  );
}
```

```tsx title="schema.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { orderStatuses } from "./pedidos";

const schema = z.object({ status: z.string({ error: "Escolha o status." }) });

export default function OrderStatusForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ status: "picking" }}
      fields={[
        {
          name: "status",
          type: "select",
          label: "Status do pedido",
          options: orderStatuses,
          hint: "O cliente recebe um aviso a cada troca.",
        },
      ]}
      submitLabel="Salvar status"
      onSubmit={() => {
        toast.success("Status salvo");
      }}
    />
  );
}
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Várias escolhas e grupos

Com `multiple`, o valor é a lista dos `value` e a lista segue aberta a cada escolha; o gatilho mostra dois rótulos e “+N”. A opção com `group` vai para o grupo dela: texto, ou `{ label, textValue }` para um cabeçalho com ícone (o `textValue` junta as opções e nomeia o grupo). Com `disabled`, a opção aparece sem poder ser escolhida.

```tsx title="produtos-do-kit.tsx"
import type { ReactNode } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";
import { SprayCanIcon, WheatIcon } from "lucide-react";

import { products } from "./pedidos";

const groupIcons: Record<string, ReactNode> = {
  Mercearia: <WheatIcon aria-hidden className="size-3.5" />,
  Limpeza: <SprayCanIcon aria-hidden className="size-3.5" />,
};

// O cabeçalho do grupo em nó: o ícone à vista e o `textValue`, que junta as
// opções e é o nome do grupo para o leitor de tela.
const options: FieldOption[] = products.map((product) => {
  const name = typeof product.group === "string" ? product.group : "";
  return {
    ...product,
    group: {
      label: (
        <span className="inline-flex items-center gap-1.5">
          {groupIcons[name]}
          {name}
        </span>
      ),
      textValue: name,
    },
  };
});

function KitProducts() {
  return (
    <SelectField
      className="w-full max-w-sm"
      label="Produtos do kit"
      multiple
      clearable
      options={options}
      defaultValue={["cafe-500", "acucar-1k", "detergente"]}
      hint="Sabão em pó está sem estoque."
    />
  );
}
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Marcar todas

No `CheckboxField` em grupo, `selectAll` põe a caixa mestre antes das opções: marca ou desmarca as que se escolhem, fica mista com parte marcada e mostra a contagem. `true` usa o texto do kit; um texto ou nó é o rótulo. O `onChange` recebe a lista com o tipo das `options`.

```tsx title="permissoes.tsx"
import { useState } from "react";
import { CheckboxField } from "@geminexus/reactify";

const orderPermissions = [
  { value: "view", label: "Ver pedidos" },
  { value: "create", label: "Criar pedidos" },
  { value: "edit", label: "Editar pedidos" },
  { value: "cancel", label: "Cancelar pedidos", description: "Devolve o estoque reservado." },
  { value: "refund", label: "Estornar pagamento", disabled: "Só o financeiro estorna." },
];

// A caixa mestre marca as opções que se escolhem (o estorno, desabilitado,
// fica como está), fica mista com parte marcada e mostra a contagem.
function Permissions() {
  // O tipo do valor sai das `options`: `string[]`, sem anotar o `onChange`.
  const [granted, setGranted] = useState(["view", "create"]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CheckboxField
        label="Pedidos"
        options={orderPermissions}
        selectAll="Todas de pedidos"
        value={granted}
        onChange={setGranted}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(granted)}</code>
      </p>
    </div>
  );
}
```

#### Opção desenhada

`renderItem(option, { selected, active, disabled })` desenha cada opção da lista: aqui, um `ListItem` com o ícone do canal e a descrição; `selected` marca a escolhida. O papel de opção, o teclado e a escolha continuam do campo. Vale no `AutocompleteField`, no `SelectField`, no `RadioField` e no `CheckboxField` (nos dois últimos, o texto ao lado do controle).

```tsx title="canais-de-venda.tsx"
import type { ReactNode } from "react";
import { AutocompleteField, ListItem, type FieldOption } from "@geminexus/reactify";
import { GlobeIcon, PackageIcon, PhoneIcon, ShoppingBagIcon, StoreIcon } from "lucide-react";

const channels: FieldOption[] = [
  { value: "online-store", label: "Loja virtual", description: "Pedidos pelo site" },
  { value: "marketplace", label: "Marketplace", description: "Mercado Livre e Amazon" },
  { value: "physical-store", label: "Loja física", description: "Balcão da Rua das Palmeiras" },
  { value: "wholesale", label: "Atacado", description: "Pedido mínimo de 20 caixas" },
  { value: "phone-sales", label: "Televendas", description: "(31) 3222-4800" },
];

const icons: Record<string, ReactNode> = {
  "online-store": <GlobeIcon aria-hidden />,
  marketplace: <ShoppingBagIcon aria-hidden />,
  "physical-store": <StoreIcon aria-hidden />,
  wholesale: <PackageIcon aria-hidden />,
  "phone-sales": <PhoneIcon aria-hidden />,
};

// `renderItem` só desenha: o papel de opção e o teclado continuam do campo.
function SalesChannels() {
  return (
    <AutocompleteField
      className="w-full max-w-sm"
      label="Canais de venda do produto"
      multiple
      options={channels}
      defaultValue={["online-store", "physical-store"]}
      renderItem={(option, { selected }) => (
        <ListItem
          density="compact"
          icon={icons[option.value]}
          title={option.label}
          description={option.description}
          selected={selected}
        />
      )}
    />
  );
}
```

#### Objeto da API e motivo da opção

Com `optionLabel` e `optionValue`, o objeto da API vai em `option.item`, e o `renderItem` chega aos dados dele. A opção com `disabled` em texto mostra o motivo, legível, sob o rótulo. O `label` da opção aceita nó (ícone, selo): dê o `textValue`, que vira o nome acessível e o texto do gatilho e da busca.

```tsx title="fornecedor.tsx"
import { ListItem, RadioField, SelectField } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

interface Supplier {
  id: number;
  nome: string;
  cidade: string;
  prazo: number;
}

const suppliers: Supplier[] = [
  { id: 11, nome: "Embalagens Serra Azul", cidade: "Contagem", prazo: 2 },
  { id: 12, nome: "Papelaria Central", cidade: "Belo Horizonte", prazo: 1 },
  { id: 13, nome: "Distribuidora Vale Verde", cidade: "Betim", prazo: 4 },
];

// `option.item` é o fornecedor da API: o `renderItem` chega à cidade e ao prazo.
function SupplierPicker() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <SelectField
        label="Fornecedor"
        options={suppliers}
        optionLabel="nome"
        optionValue="id"
        defaultValue={12}
        renderItem={(option, { selected }) => (
          <ListItem
            density="compact"
            icon={<TruckIcon aria-hidden />}
            title={option.label}
            description={`${option.item?.cidade} · entrega em ${option.item?.prazo} dia(s)`}
            selected={selected}
          />
        )}
      />
      <RadioField
        label="Frete"
        defaultValue="normal"
        options={[
          { value: "normal", label: "Normal", description: "Até 5 dias úteis" },
          { value: "expressa", label: "Expressa", description: "No dia seguinte" },
          { value: "agendada", label: "Agendada", disabled: "Só para pedidos acima de R$ 500" },
        ]}
      />
    </div>
  );
}
```

#### Carregando as opções

Com `loading`, um traço anda pela borda enquanto as opções chegam da API; o campo segue focável. Use “Restaurar o exemplo” para carregar de novo.

```tsx title="transportadora.tsx"
import { useEffect, useState } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";

const carriers: FieldOption[] = [
  { value: "rapido-sul", label: "Rápido Sul", description: "Coleta até 16h" },
  { value: "translog", label: "Translog Express", description: "Coleta até 18h" },
  { value: "correios", label: "Correios · Sedex", description: "Postagem na agência" },
];

// As opções chegam da API depois de um tempo; enquanto isso, o campo carrega.
function Carrier() {
  const [options, setOptions] = useState<FieldOption[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setOptions(carriers), 2000);
    return () => clearTimeout(timer);
  }, []);
  const loading = options.length === 0;

  return (
    <SelectField
      className="w-full max-w-xs"
      label="Transportadora"
      options={options}
      loading={loading}
      placeholder={loading ? "Carregando transportadoras…" : "Escolha a transportadora"}
    />
  );
}
```

#### Somente leitura

Com `readonly`, o valor fica visível e focável, sem edição: a moldura fica tracejada, a lista não abre e a chave não vira.

```tsx title="somente-leitura.tsx"
import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O pedido já faturado: os valores ficam à vista e focáveis, sem edição.
function InvoicedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-104"
        readonly
        hint="Definido na abertura do pedido."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="shipped"
        readonly
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="express"
        readonly
      />
      <CheckboxField label="Enviar a nota fiscal por e-mail" defaultValue readonly />
      <SwitchField label="Avisar o cliente a cada mudança de status" defaultValue readonly />
      <SliderField
        label="Desconto aplicado"
        min={0}
        max={30}
        defaultValue={8}
        formatValue={(value) => `${value}%`}
        readonly
      />
    </div>
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Desabilitado, com o motivo

Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.

```tsx title="desabilitado.tsx"
import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
function BlockedOrder() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField
        label="Cliente"
        options={customers}
        defaultValue="c-118"
        disabled
        hint="Pedido com nota emitida: o cliente não muda."
      />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="new"
        disabled
        hint="Libera depois da aprovação do pagamento."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        defaultValue="pickup"
        disabled
        hint="A loja de retirada está fechada hoje."
      />
      <CheckboxField
        label="Enviar a nota fiscal por e-mail"
        disabled
        hint="O cliente não tem e-mail cadastrado."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        disabled
        hint="O cliente pediu para não receber avisos."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={0}
        formatValue={(value) => `${value}%`}
        disabled
        hint="Produtos em promoção não aceitam desconto."
      />
    </div>
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

#### Cor: só a paleta

`swatches` é a paleta sugerida do painel: cada cor é o texto dela ou `{ value, label }`, com o nome que o leitor de tela diz. Com `swatchesOnly`, o painel traz só a paleta, o valor é sempre uma das cores dela, como foi escrita, e o texto de fora é recusado. A cor pode ser um tom do kit pelo nome (`"primary"`, `"success"`): o valor continua sendo o nome do tom e acompanha o tema.

```tsx title="tom-do-selo.tsx"
import { useState } from "react";
import { Chip, ColorField } from "@geminexus/reactify";

// Os tons do kit, pelo nome: o valor do campo é o próprio nome do tom.
const tones = [
  { value: "primary", label: "Marca" },
  { value: "info", label: "Informação" },
  { value: "success", label: "Sucesso" },
  { value: "warning", label: "Atenção" },
  { value: "danger", label: "Perigo" },
  { value: "neutral", label: "Neutro" },
] as const;

type Tone = (typeof tones)[number]["value"];

function StampTone() {
  const [tone, setTone] = useState<Tone>("success");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Tom do selo"
        // Só a paleta: o painel não traz a área livre, e o valor é sempre
        // uma das cores dela, como foi escrita.
        swatchesOnly
        swatches={tones}
        value={tone}
        onChange={(value) => setTone((value as Tone | undefined) ?? "neutral")}
        hint="A cor acompanha o tema do app."
      />
      <div>
        <Chip variant="tonal" color={tone}>
          Pedido conferido
        </Chip>
      </div>
    </div>
  );
}
```

#### Cor: transparência e notação

`alpha` acrescenta o trilho de opacidade, e o valor leva a transparência quando ela é menor que 100%. `format` escolhe a notação do valor: `hex` (o padrão), `rgb` ou `hsl`; a digitação aceita as três e converte ao sair. Onde o navegador oferece, o conta-gotas pega uma cor de qualquer ponto da tela (`eyeDropper={false}` o tira).

```tsx title="cor-com-transparencia.tsx"
import { useState } from "react";
import { ColorField } from "@geminexus/reactify";

function HighlightColor() {
  const [color, setColor] = useState<string | undefined>("rgb(245 158 11 / 0.35)");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ColorField
        label="Cor do destaque"
        // Com `alpha`, o painel ganha o trilho de opacidade; `format` muda a
        // notação do valor (a digitação aceita as três).
        alpha
        format="rgb"
        value={color}
        onChange={setColor}
        hint="O marca-texto sobre o trecho encontrado na busca."
      />
      <p className="m-0 text-body text-foreground">
        Pedido 4F2A9C:{" "}
        <mark
          className="rounded-sm bg-transparent px-1 text-foreground"
          style={{ backgroundColor: color }}
        >
          café torrado e moído
        </mark>
        , 12 pacotes.
      </p>
    </div>
  );
}
```

#### Erro

`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. No `FormBuilder`, o erro sai do schema sozinho.

```tsx title="erro.tsx"
import {
  AutocompleteField,
  CheckboxField,
  RadioField,
  SelectField,
  SliderField,
  SwitchField,
} from "@geminexus/reactify";

import { customers } from "./clientes";
import { deliveryOptions, orderStatuses } from "./pedidos";

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
function OrderWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <AutocompleteField label="Cliente" options={customers} required error="Escolha o cliente." />
      <SelectField
        label="Status do pedido"
        options={orderStatuses}
        defaultValue="delivered"
        error="O pedido ainda não saiu do depósito."
      />
      <RadioField
        label="Forma de entrega"
        options={deliveryOptions}
        required
        error="Escolha a forma de entrega."
      />
      <CheckboxField
        label="Li e aceito as condições de troca"
        required
        error="Aceite as condições para finalizar."
      />
      <SwitchField
        label="Avisar o cliente a cada mudança de status"
        defaultValue
        error="O WhatsApp do cliente não está confirmado."
      />
      <SliderField
        label="Desconto máximo no pedido"
        min={0}
        max={30}
        defaultValue={25}
        formatValue={(value) => `${value}%`}
        error="Acima de 20%, peça a aprovação do gerente."
      />
    </div>
  );
}
```

```ts title="clientes.ts"
import type { FieldOption } from "@geminexus/reactify";

export const customers: FieldOption[] = [
  { value: "c-104", label: "Mercado Bom Preço Ltda.", description: "12.345.678/0001-90" },
  { value: "c-118", label: "Padaria Bom Pão", description: "23.456.789/0001-12" },
  { value: "c-131", label: "Bombom Doces Finos", description: "34.567.890/0001-34" },
  { value: "c-142", label: "Empório Santa Luzia", description: "45.678.901/0001-56" },
  { value: "c-157", label: "Hortifruti Vale Verde", description: "56.789.012/0001-78" },
  { value: "c-163", label: "Café Aurora", description: "67.890.123/0001-90" },
  { value: "c-178", label: "Mercearia Norte", description: "78.901.234/0001-01" },
  { value: "c-185", label: "Distribuidora Serra Azul", description: "89.012.345/0001-23" },
];
```

```ts title="pedidos.ts"
import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
```

### Exemplos

#### Tela de aparência

A cor escolhida vai direto às peças, que aceitam uma cor livre em `color`: a prévia muda enquanto a pessoa arrasta. O `colorContrast` (de `helpers`, com o `parseColor` e o `formatColor`) mede o contraste com o branco e avisa quando a cor é clara demais. Escolha o amarelo claro.

```tsx title="aparencia.tsx"
import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Chip,
  ColorField,
  colorContrast,
  Progress,
  type KitColor,
} from "@geminexus/reactify";

const suggestions = [
  { value: "#1D4ED8", label: "Azul" },
  { value: "#0F766E", label: "Verde-petróleo" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#FDE047", label: "Amarelo claro" },
];

function Appearance() {
  const [brand, setBrand] = useState<string | undefined>("#0F766E");
  // Só uma cor de verdade vai à prévia: o texto em edição que ainda não é cor
  // mantém a anterior.
  const valid = brand !== undefined && /^#[0-9A-F]{6}$/.test(brand);
  const [shown, setShown] = useState<KitColor>("#0F766E");
  if (valid && brand !== shown) setShown(brand as KitColor);
  // O contraste da cor com o branco, para avisar antes de salvar.
  const contrast = colorContrast(shown, "#FFFFFF") ?? 1;

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ColorField
        label="Cor da marca"
        value={brand}
        onChange={setBrand}
        swatches={suggestions}
        hint="Vale nos botões, nos selos e nas barras de progresso."
      />
      {contrast < 3 && (
        <Alert tone="warning" title="Cor clara demais para ícones e fios">
          O contraste com o branco é de {contrast.toFixed(1)}:1; abaixo de 3:1, a cor some sobre o
          fundo claro.
        </Alert>
      )}
      {/* As peças aceitam a cor livre em `color`: a prévia muda na hora. */}
      <Card title="Prévia" subtitle="Como a cor aparece no app">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="flat" color={shown}>
              Novo pedido
            </Button>
            <Button variant="outlined" color={shown}>
              Exportar
            </Button>
            <Chip variant="tonal" color={shown}>
              Em separação
            </Chip>
          </div>
          <Progress label="Pedidos despachados hoje" value={64} color={shown} />
        </div>
      </Card>
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `↑` `↓` | Na lista aberta, anda entre as opções; no grupo de opção, troca a marcada. |
| `Enter` | Escolhe a opção em destaque e fecha a lista. |
| `Espaço` | Marca a caixa ou vira a chave. |
| `Esc` | Fecha a lista sem trocar o valor. |
| `Tab` | No `AutocompleteField` com `popupHeader` ou `popupFooter`, vai do campo às ações do painel aberto; Shift+Tab na primeira volta ao campo. |
| `←` `→` | Na faixa, move o polegar um passo. |
| `←` `→` `↑` `↓` | No painel de cor, movem a saturação e o brilho na área, e o matiz ou a opacidade nos trilhos; com Shift, dez vezes mais. Na paleta, andam entre as cores. |
| `Alt` `↓` | No campo de cor, abre o painel. |

- Cada campo liga o rótulo, a ajuda e o erro ao controle; o erro entra na descrição acessível.
- O grupo de opção é uma parada de Tab só; as setas andam dentro dele.
- Com `required`, o controle leva `aria-required` e o rótulo, a marca; quem valida é o schema.
- No campo de cor, a área e os trilhos são `slider` com o valor lido em texto (“Saturação 75%, brilho 85%”); os marcadores têm fio e anel que aparecem sobre qualquer cor, e a cor escolhida na paleta leva o ✓.

## Quando usar e quando não usar

- Até 5 opções que cabem à vista: **RadioField**.
- Mais que isso: **SelectField**; acima de 15, ou com busca no servidor, **AutocompleteField**.
- Preferência que vale na hora: **SwitchField**; aceite que vale no envio: **CheckboxField**.
- Um número numa faixa conhecida: **SliderField**; um número exato, o **NumberField**.
- Uma cor, livre ou de uma paleta: **ColorField**.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md)
- [DateField](https://geminexus.github.io/Reactify/componentes/campos-de-data.md)
- [FileField](https://geminexus.github.io/Reactify/componentes/campos-de-arquivo.md)
