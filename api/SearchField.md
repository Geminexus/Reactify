# SearchField

Campo de busca com sugestões fora do `FormBuilder`: o texto digitado é a
busca (Enter chama `onSubmit`) e as sugestões são atalhos. Com o painel,
`loading`, Limpar e a lupa de padrão; o conteúdo das sugestões e de onde
elas vêm ficam com o app (`items`, `onQueryChange`, `loading`).

```tsx
import { SearchField } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | Rótulo visível. Sem ele, o nome acessível é `messages.search` ("Buscar"). |
| `open` | `boolean` | — | Painel aberto (controlado); abre de fato só com algo a mostrar. |
| `openOnFocus` | `boolean` | — | Abre ao receber foco (pelo Tab também). Padrão `false`: abre no toque, na digitação e na ↓. |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). @example <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} /> |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `string \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `popupHeader` | `FieldPopupContent` | — | Fixo no topo do painel, acima da lista (que rola): um título, uma ação ("Limpar recentes"). Com Tab, o foco vai do campo às ações dele; Esc ou Shift+Tab voltam ao campo. |
| `popupFooter` | `FieldPopupContent` | — | Fixo no pé do painel, abaixo da lista. Mesmo teclado do `popupHeader`. |
| `backdrop` | `"content" \| "none"` | `"none"` | O fundo com o painel aberto. `"content"` escurece e desfoca só o conteúdo do `AppShell` em volta (o `main`); as barras e as gavetas ficam nítidas, e o toque no fundo só fecha o painel. Vale com o campo fora do conteúdo (na `AppBar`); sem casca, não desenha nada. Padrão: `"none"`. |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "option" \| "group" \| "popupHeader" \| "popupFooter" \| "empty" \| "media" \| "remove" \| "backdrop" \| "control" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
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
| `debounce` | `number` | — | Pausa, em ms, antes do `onQueryChange`. Padrão: `KitDefaults.SearchField.debounce` (250). |
| `emptyText` | `ReactNode` | — | O texto do painel sem sugestões (nada achado, a busca delas que falhou), no lugar do convite ao Enter. Com ele, o painel abre também sem `onSubmit`. O "Buscando…" do `loading` vence. |
| `value` | `string \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<SearchFieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `items` | `readonly T[]` | — | Sugestões. Texto puro serve como sugestão de busca. |
| `renderItem` | `(item: T, state: SearchItemState) => ReactNode` | — | Desenha o conteúdo de cada sugestão; o papel de opção e o teclado seguem do campo. |
| `itemProps` | `(item: T) => SearchItemNativeProps` | — | Atributos e eventos de cada sugestão. |
| `filter` | `boolean \| ((item: T, query: string) => boolean)` | — | `false` (padrão): os itens como vieram. `true`: o kit filtra pelo texto, sem caixa nem acento. |
| `render` | `(item: T) => SearchItem` | — | Converte o registro do app na sugestão (o mesmo conversor da `List`). |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSubmit` | `(text: string) => void` | Enter sem sugestão destacada, com o texto aparado e não vazio. Com ele, o Enter não envia o `<form>` em volta. |
| `onOpenChange` | `(open: boolean) => void` | Chamado a cada pedido de abrir ou fechar (digitação, ↓, Esc, clique fora). Relata o pedido, não o aberto de fato (que sai em `data-open` na moldura): o painel sem nada a mostrar fica fechado mesmo com o pedido de abrir. O Limpar pede abrir (mostra o painel do campo vazio, como as buscas recentes), mesmo depois de um Esc; o clique nele pode emitir `false` (o foco que sai do input) e logo `true`. |
| `onBlur` | `() => void` |  |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onQueryChange` | `(query: string) => void` | O texto para buscar sugestões, depois da pausa na digitação. Texto vazio (e o Limpar) sai na hora; Enter cancela o pendente. |
| `onSelect` | `(item: T) => void` | Escolha de uma sugestão sem `href`. Sem ele, a sugestão preenche o campo e vai ao `onSubmit`. |
| `onItemRemove` | `(item: T) => void` | Tirar uma sugestão com `removable` (o X da linha ou a tecla Delete); o app a tira de `items`. |

## Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

## Partes

- `classNames.popup`
  - `data-empty`: O painel está sem sugestões (o vazio, o “Buscando…” ou só o cabeçalho e o rodapé).
- `classNames.popupHeader`
- `classNames.popupFooter`
- `classNames.group`
- `classNames.option`
  - `data-disabled`: A sugestão não se escolhe (`disabled`).
- `classNames.media`
- `classNames.remove`
- `classNames.empty`
- `classNames.backdrop`
  - `data-open`: O painel de sugestões está aberto.
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-open`: O painel de sugestões está aberto.
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldPopupContent](https://geminexus.github.io/Reactify/api/tipos/FieldPopupContent.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SearchFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SearchFieldSlotProps.md), [SearchItem](https://geminexus.github.io/Reactify/api/tipos/SearchItem.md), [SearchItemNativeProps](https://geminexus.github.io/Reactify/api/tipos/SearchItemNativeProps.md), [SearchItemState](https://geminexus.github.io/Reactify/api/tipos/SearchItemState.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/SearchField.json](https://geminexus.github.io/Reactify/api/SearchField.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
