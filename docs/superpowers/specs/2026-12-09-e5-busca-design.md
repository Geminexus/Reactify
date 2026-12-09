# E5. Busca — design

Data: 2026-12-09. Estado: proposta para aprovação do dono. Programa:
`2026-12-09-programa-lista-design.md` (E5; contratos K1, K2, K4). Caminhos
relativos a `packages/reactify/src/`, salvo indicação.

## Objetivo

Um campo de busca de texto livre com sugestões, em que **o texto digitado é a
busca** (Enter procura) e as sugestões são **atalhos**. O app fica só com o
conteúdo das sugestões e as regras de negócio (de onde vêm, histórico, o que
cada uma abre). Junto: a variante sublinhada em todos os campos com moldura e
o cabeçalho e o rodapé do painel também no `AutocompleteField`.

Teste de fogo: o caso do relatório (seção 3.4) cabe na API sem seletor
interno, sem `onKeyDown` do app e sem copiar animação ou alvo de toque.

## Escopo

- `SearchField`: renderizador (`SearchFieldRenderer`) + invólucro
  convencional, sobre o `Autocomplete` do Base UI; `type: "search"` no
  `FormBuilder`.
- `onSubmit(texto)` no Enter sem sugestão destacada (respeitando IME);
  escolha de sugestão por `href`, `onSelect(item)` ou o padrão (preenche e
  busca).
- Valor de texto sem reescrita ao fechar o painel nem ao escolher sugestão.
- `loading` com o traço do kit, `clearable` com alvo de toque, `variant`,
  `density`, ícone de busca por padrão.
- Painel ancorado no grupo inteiro, com `popupHeader` e `popupFooter`
  alcançáveis pelo teclado; vazio padrão ("Nenhuma sugestão…").
- Itens: `SearchItem` ou texto, registro próprio com conversor;
  `renderItem(item, state)`, `itemProps(item)`, grupos, `disabled` com
  motivo.
- `onQueryChange` com debounce por prop e pelo `KitDefaults`
  (`SearchField.debounce`).
- Variante `underlined` em `fieldVariants` (todos os campos com moldura).
- `AutocompleteField`: `popupHeader`/`popupFooter` pelo mesmo painel.
- Destaque do termo: `highlightMatch` (função) e `Highlight` (componente).

## Fora (fica no app)

- Scrim sobre a página com o painel aberto.
- Altura do painel acima do teclado virtual (`VisualViewport`).
- Fechar o painel com o gesto de voltar.
- Rolar o campo para baixo da `AppBar` ao focar. O kit só põe
  `scroll-margin-top` com a variável da casca da E3 no campo, para o
  `scrollIntoView` do app parar no lugar certo.

O kit dá as portas para o app fazer isso sem seletor interno: `open`/
`onOpenChange` controlados e `data-open` na moldura.

Também fora: `loadItems` (busca feita pelo kit, como o `loadOptions` do
`AutocompleteField`), prop `size` e mudança no tempo do `AutocompleteField`
(E8).

## Estado atual (medido em `4d3b816f`)

- `AutocompleteField` (`fields/autocomplete-field.tsx`): escolhe **valor**
  sobre o `Combobox` do Base UI. Enter com texto livre só passa com
  `allowCreate`, que cria o item "Criar …"; atraso fixo de 250 ms
  (`:94`); âncora num `div` sem o `prependIcon` (`:766`); densidade fixa no
  item (`:78`). Sem cabeçalho nem rodapé no painel.
- `primitives/combobox.tsx`: `ComboboxContent` (portal, positioner e popup)
  aceita `anchor`; `ComboboxItem` reserva `pr-8` para o ✓; `ComboboxClear`
  já tem 44px no celular.
- Base UI 1.9, `autocomplete/root/AutocompleteRoot.d.ts`: `value`,
  `defaultValue`, `onValueChange(value, { reason })`, `mode` (`list`,
  `both`, `inline`, `none`), `autoHighlight` (padrão `false`),
  `openOnInputClick`, `itemToStringValue`, `onItemHighlighted`,
  `actionsRef.close`, `submitOnItemClick`. Por baixo é o `AriaCombobox` com
  `selectionMode: "none"` e `fillInputOnItemPress: true`.
- Comportamento conferido no código do Base UI:
  - `combobox/input/ComboboxInput.mjs:313-330`: Enter com o painel aberto e
    sem destaque fecha o painel e deixa o evento seguir (envio de formulário);
    com destaque, clica o item. Ignora `which === 229` (IME). Com o painel
    fechado, o Base UI não trata o Enter.
  - `AriaCombobox.mjs:604-640` e `:736-752`: a reescrita do texto ao fechar
    (o motivo `input-clear` que apagava o texto do app) só acontece com
    seleção `single` ou `multiple`. No `Autocomplete` (sem seleção) não há
    reescrita ao fechar; há o preenchimento ao escolher item
    (`item-press`, `:653-662`), que o kit controla.
  - `:669-678`: item que é link (`<a href>`) navega sozinho; o painel não
    fecha (só com `#`).
  - `ComboboxInput.mjs:284-294`: Esc com o painel fechado apaga o texto
    (motivo `escape-key`), como o `input type="search"`.
  - `combobox/positioner/ComboboxPositioner.mjs:59`: sem `anchor`, a âncora
    é o `InputGroup` ou o input.
  - `ComboboxPopup.mjs:96-118` e `floating-ui-react/components/FloatingFocusManager.mjs:145`:
    com o input fora do painel, o foco não fica preso (combobox digitável
    "sem trava"); o foco que entra no painel não o fecha; `finalFocus`
    escolhe para onde o foco volta.
- `data/table-filters.tsx:238`, `:636-661`: debounce de 300 ms escrito à
  mão (a E8 unifica com `useDebounced`).
- `field-frame.tsx`: `fieldVariants` = `outlined` | `filled`; `filled` usa
  `motion-loading-line` e o fio de baixo em `muted-foreground` (o `input` não
  chega a 3:1).

## Desenho

### 1. Nome e camada

`SearchField` é um campo: renderizador + invólucro convencional
(`fields/conventional.tsx`), como `TextField` e `AutocompleteField`. Ganha de
graça rótulo, ajuda, erro, `disabled`, `readonly`, `density`, `variant`,
`rounded`, `clearable`, `name` e a moldura com `loading`. Entra no
`FormBuilder` como `type: "search"` (texto livre com sugestões num
formulário; Enter envia o formulário).

O contrato de valor é o dos campos: `value`/`defaultValue`/`onChange(texto)`.
Limpar entrega `undefined` (regra dos campos de texto). Não entra
`onValueChange`, para não abrir um segundo formato.

### 2. Tipos

```ts
// components/form/field-types.ts

/** Uma sugestão. `label` em nó pede `textValue`. */
export interface SearchItem {
  /** Chave estável. */
  id: string;
  label: ReactNode;
  /**
   * O texto da sugestão: nome acessível, destaque do termo e o que vai ao
   * campo no preenchimento. Padrão: o `label`, se for texto.
   */
  textValue?: string;
  /** Linha de apoio sob o rótulo. */
  description?: ReactNode;
  /** Ícone, avatar ou capa à frente. */
  media?: ReactNode;
  /** A sugestão leva a outra página: o item vira o link do `linkRenderer`. */
  href?: string;
  /** Grupo: os do mesmo `group` ficam juntos, com o nome, na ordem da primeira aparição. */
  group?: string;
  /** Não se escolhe; texto é o motivo, lido junto do item. */
  disabled?: boolean | string;
}

/** O que o `renderItem` recebe além do item. */
export interface SearchItemState {
  /** Destacado (seta ou ponteiro): Enter o escolhe. */
  highlighted: boolean;
  /** O texto que gerou as sugestões (o último `onQueryChange`). */
  query: string;
}

/** O que o conteúdo em função do painel recebe para agir no campo. */
export interface FieldPopupControls {
  /** O texto no campo. */
  value: string;
  close: () => void;
  /** Apaga o texto (como o botão Limpar). */
  clear: () => void;
  focusInput: () => void;
}
export type FieldPopupContent = ReactNode | ((controls: FieldPopupControls) => ReactNode);

/** Atributos e eventos por item: os do papel `option` ficam com o kit. */
export type SearchItemNativeProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "id" | "children" | "aria-selected" | "aria-disabled"
>;

export const fieldVariants = ["outlined", "filled", "underlined"] as const;

export const searchFieldParts = [
  "popup",
  "popupHeader",
  "popupFooter",
  "group", // o rótulo de cada grupo
  "option",
  "empty", // o texto do painel sem sugestões
] as const;
export type SearchFieldPart = (typeof searchFieldParts)[number];

export const autocompleteFieldParts = [
  "popup",
  "popupHeader",
  "popupFooter",
  "option",
  "chip",
  "empty",
] as const;

/** Os `data-*` próprios da busca, além dos de todo campo (`fieldStates`). */
export const searchFieldStates = [
  { part: "box", attr: "data-open", when: "O painel de sugestões está aberto." },
] as const satisfies readonly StateAttribute<FieldPart | SearchFieldPart>[];
```

Config do `FormBuilder` (o item da config é `SearchItem` ou texto; registro
próprio fica para o invólucro):

```ts
| (FieldBase<V, SearchFieldPart> &
    FieldBoxStyle &
    ClearableConfig & {
      type: "search";
      /** Sugestões, já filtradas pelo app (ver `filter`). */
      items?: readonly (SearchItem | string)[];
      /** O texto para buscar sugestões, depois da pausa na digitação. */
      onQueryChange?: (query: string) => void;
      /** Pausa, em ms, antes do `onQueryChange`. Padrão: `KitDefaults.SearchField.debounce` (250). */
      debounce?: number;
      /** Chamado ao escolher uma sugestão sem `href`. */
      onSelect?: (item: SearchItem | string) => void;
      /** `false` (padrão): os itens como vieram. `true`: o kit filtra pelo texto, sem caixa nem acento. */
      filter?: boolean | ((item: SearchItem | string, query: string) => boolean);
      renderItem?: (item: SearchItem | string, state: SearchItemState) => ReactNode;
      itemProps?: (item: SearchItem | string) => SearchItemNativeProps;
      popupHeader?: FieldPopupContent;
      popupFooter?: FieldPopupContent;
    })
```

O `autocomplete` ganha `popupHeader?: FieldPopupContent` e `popupFooter?:
FieldPopupContent` (ali, `clear` apaga o texto digitado, não o valor).

### 3. `SearchField` (invólucro)

```ts
type SearchItemsProps<T> = {
  /** Sugestões. Texto puro serve como sugestão de busca. */
  items?: readonly T[];
  onSelect?: (item: T) => void;
  renderItem?: (item: T, state: SearchItemState) => ReactNode;
  itemProps?: (item: T) => SearchItemNativeProps;
  filter?: boolean | ((item: T, query: string) => boolean);
} & ([T] extends [SearchItem | string]
  ? { render?: never }
  : {
      /**
       * Converte o registro do app na sugestão. Mesmo nome e papel do conversor
       * da `List` (fixado na E2).
       */
      render: (item: T) => SearchItem;
    });

export type SearchFieldProps<T = SearchItem | string> = Omit<
  ConventionalProps<SearchFieldConfig, string>,
  "label" | "items" | "onSelect" | "renderItem" | "itemProps" | "filter"
> &
  SearchItemsProps<T> & {
    /** Rótulo visível. Sem ele, o nome acessível é `messages.search` ("Buscar"). */
    label?: ReactNode;
    /**
     * Enter sem sugestão destacada, com o texto aparado e não vazio. Com ele, o
     * Enter não envia o `<form>` em volta.
     */
    onSubmit?: (text: string) => void;
    /** Painel aberto (controlado). */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Abre ao receber foco (pelo Tab também). Padrão `false`: abre no toque, na digitação e na ↓. */
    openOnFocus?: boolean;
  };
```

Padrões que mudam em relação aos outros campos: `prependIcon` é o
`icons.search` (`null` tira); `clearable` é `true` (a config vence, inclusive
`false`); `placeholder` vem de `messages.searchPlaceholder`.

```tsx
// @example mínimo
<SearchField onSubmit={(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)} />

// @example com sugestões do servidor
const [query, setQuery] = useState("");
const suggestions = useProductSuggestions(query); // do app

<SearchField
  label="Buscar produtos"
  onQueryChange={setQuery}
  loading={suggestions.isFetching}
  items={suggestions.data ?? []}
  render={(product) => ({
    id: product.id,
    label: product.name,
    description: product.brand,
    media: <img src={product.thumbnail} alt="" />,
    href: `/produtos/${product.id}`,
  })}
  onSubmit={(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)}
/>
```

### 4. Teste de fogo (o caso do relatório, em domínio genérico)

Enter busca no catálogo; as sugestões (até 8 produtos e marcas, com o termo
destacado) abrem a página de cada um; com o campo vazio, o painel mostra as
buscas recentes com "Limpar" em dois passos.

```tsx
function CatalogSearch() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const suggestions = useCatalogSuggestions(query); // do app: SearchItem[] com href e group
  const recent = useRecentSearches(); // do app: string[], add(), clear()
  const empty = text.trim() === "";

  return (
    <SearchField
      label="Buscar no catálogo"
      classNames={{ label: "sr-only" }}
      variant="underlined"
      density="comfortable"
      openOnFocus
      value={text}
      onChange={(next) => setText(next ?? "")}
      onQueryChange={setQuery}
      loading={!empty && suggestions.isFetching}
      items={empty ? recent.items : suggestions.items}
      onSubmit={(q) => {
        recent.add(q);
        navigate(`/busca?q=${encodeURIComponent(q)}`);
      }}
      popupHeader={
        empty && recent.items.length > 0
          ? ({ focusInput }) => (
              <RecentHeader onClear={() => { recent.clear(); focusInput(); }} />
            )
          : undefined
      }
    />
  );
}
```

- Recente (texto) escolhido: sem `href` nem `onSelect`, o padrão preenche o
  campo e chama `onSubmit`.
- Produto e marca: `href` (o item é o link), `group` ("Produtos", "Marcas"),
  destaque do termo no rótulo pelo item padrão.
- "Nenhuma sugestão. Aperte Enter para buscar “…”.": o vazio padrão do
  painel.
- `RecentHeader` é do app ("Buscas recentes" + "Limpar" com confirmação na
  mesma linha); o Tab alcança o "Limpar".
- O app apaga: o `onKeyDown`, o controle do motivo `input-clear`, o limpar
  próprio, a linha de carregamento copiada, o CSS `search-box` e a âncora
  trocada.

### 5. Variante `underlined`

Vale em todo campo com moldura (`text`, `textarea`, `number`, `currency`,
`select`, `autocomplete`, `date`, `secret`, `search`) e nas casas do `otp`.

- Só o fio de baixo, em `muted-foreground` (≥ 3:1 sobre o fundo nos dois
  temas; par novo no `contrast.test.ts` se ainda não existir); sem fundo, sem
  sombra, sem raio.
- Foco: o fio vira `ring` com 2px aparentes (sombra interna de 1px, sem mudar
  a altura) e o halo de sempre (`ring-3 ring-ring/50`).
- Erro: fio `destructive`. `readonly`: fio tracejado. Desabilitado: esmaece
  como os outros.
- `loading`: `motion-loading-line` + `LoadingBorder shape="line"` (o do
  `filled`).
- O texto alinha com o início do fio; o padding final sai da crítica de UX.
- `rounded` não vale no sublinhado: aviso em dev e ignorado.

### 6. Painel compartilhado (`FieldPopup`, interno)

Arquivo novo `fields/field-popup.tsx`, usado pelo `SearchField` e pelo
`AutocompleteField`. Usa o `ComboboxContent` do primitivo (as partes de
popup do `Autocomplete` são as do `Combobox`):

- âncora = a raiz da `FieldBox` (o grupo inteiro, com ícone e Limpar); a
  `FieldBox` ganha `ref`; largura = a do grupo;
- coluna: `popupHeader` (fixo), a lista (rola), o vazio, `popupFooter`
  (fixo);
- `finalFocus` = o input: fechar com o foco no header ou no footer devolve o
  foco ao campo;
- sem o ✓ e sem o `pr-8` do `ComboboxItem` no `SearchField`;
- `collisionPadding` pela geometria da casca da E3, quando existir.

## Comportamento

### Teclado

| Tecla | Painel fechado | Painel aberto, sem destaque | Painel aberto, item destacado |
| --- | --- | --- | --- |
| Digitar | abre se há o que mostrar | filtra/atualiza | tira o destaque |
| ↓ / ↑ | abre | destaca o primeiro/último | anda entre os itens |
| Enter | `onSubmit(texto)` | `onSubmit(texto)` e fecha | escolhe o item |
| Esc | apaga o texto | fecha | fecha |
| Tab | sai do campo | vai ao header/footer, se houver; senão sai e fecha | idem |

- Enter: o kit trata no `onKeyDown` do input, antes do Base UI. Ignora com
  `nativeEvent.isComposing` ou `keyCode === 229` (IME). Texto aparado vazio:
  não chama. Com `onSubmit`, `preventDefault` (não envia o `<form>` em
  volta) e cancela o debounce pendente. Sem `onSubmit`, o Base UI segue
  (envia o formulário, como no `FormBuilder`).
- `autoHighlight` fica `false`: sem seta, Enter é sempre a busca do texto.
- Escolher um item: com `href`, o item é o link (`linkRenderer` no `render`
  do item, que recebe o papel `option`); clique e Enter navegam, e o kit
  fecha o painel (o Base UI não fecha em link). Sem `href`: `onSelect(item)`
  e fecha. Sem `href` nem `onSelect`: preenche o campo com o texto do item e
  chama `onSubmit`; sem `onSubmit` também, aviso em dev (nada acontece em
  silêncio).
- O texto nunca é reescrito ao fechar. O preenchimento do Base UI ao
  escolher (`item-press`) é descartado, salvo no padrão acima.
- Limpar: apaga o texto, mantém o foco no input, chama `onQueryChange("")` na
  hora e não fecha o painel (as recentes aparecem).

### Painel

- Abre só com algo a mostrar: itens, header/footer, "Buscando…" (com
  `loading` e sem itens) ou o vazio padrão (texto digitado, sem `loading`,
  sem itens, com `onSubmit`). O `open` controlado passa pelo mesmo filtro.
- Vazio padrão: `messages.searchNoSuggestions(texto)` ("Nenhuma sugestão.
  Aperte Enter para buscar “…”."), trocável por `popupFooter` ou
  `classNames.empty`.
- `loading`: o traço da moldura e `aria-busy` no input; os itens antigos
  ficam até os novos chegarem.
- `filter: false` (padrão) usa o `mode="none"` do Base UI (itens como
  vieram); `true` ou função usa o filtro do kit (sem caixa nem acento, o
  mesmo da `CommandPalette`).

### Debounce

- `onQueryChange` sai depois de `debounce` ms sem digitar. Padrão: a chave
  `SearchField.debounce` do `KitDefaults` (250).
- Texto vazio sai na hora. Enviar (Enter) cancela o pendente. Desmontar
  cancela.
- Mecanismo: `useDebouncedCallback` em `lib/use-debounced.ts`, interno nesta
  entrega; a E8 o publica em `helpers` e passa `TableFilters` e
  `AutocompleteField` para ele.

### ARIA

- Input: `role="combobox"`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant` (Base UI); `type="search"`,
  `enterKeyHint="search"`, `autoComplete="off"`; o X nativo do navegador
  some (o kit tem o Limpar).
- Lista: `role="listbox"` nomeada pelo rótulo (`aria-labelledby`) ou por
  `messages.search`. Grupo: `role="group"` com o rótulo. Item:
  `role="option"`; desabilitado com `aria-disabled` e o motivo na descrição
  acessível.
- Status (região que já existe antes, regra da E1): "Buscando…", a contagem
  (`messages.suggestionCount`, com plural) e o vazio, só depois do debounce.
- Header e footer ficam fora da lista: texto não é lido ao navegar pelas
  setas. Por isso o rótulo "Buscas recentes" vai no `group` dos itens; o
  header leva só a ação ("Limpar").
- Tab do input para o header: o Base UI não prende o foco e não fecha quando
  ele entra no painel (conferido no código). Falta confirmar a ordem de Tab
  até o portal; a task 3 começa por esse teste. Plano B, se não alcançar: as
  ações do header e do footer viram itens de ação no começo e no fim da lista
  (`role="option"`, Enter roda a ação), com a mesma API.

### Responsivo (390 / 820 / 1440)

- 390: o campo ocupa a largura dada; moldura de 44px (`default`) ou maior
  (`comfortable`); Limpar com 44px; item com 44px de altura mínima; painel na
  largura do campo, até a altura disponível; header e footer quebram linha.
- 820 e 1440: item com 32px a partir de `md` (altura pelo token de densidade,
  K3; sem densidade fixa no item); painel com a largura do campo.
- Na `AppBar` (o `children`), o campo cresce no meio.

## Decisões em aberto (com recomendação)

1. **Nome e camada.** Recomendo `SearchField` como campo (renderizador +
   invólucro) e `type: "search"` no `FormBuilder` já nesta entrega (custo:
   registro, tipo da config e uma linha no guia).
2. **Contrato de valor.** Recomendo `value`/`defaultValue`/`onChange(texto)`
   dos campos, não `onValueChange`.
3. **Fonte das sugestões.** Recomendo controlada pelo app (`items` +
   `onQueryChange` + `loading`), sem `loadItems` agora.
4. **Formato do item.** Recomendo `SearchItem` ou texto direto; registro
   próprio com o conversor da `List` (nome que a E2 fixar, hoje `render`).
5. **Escolher sugestão.** Recomendo: `href` navega; senão `onSelect`; senão
   preenche e chama `onSubmit`.
6. **Enter com texto vazio.** Recomendo não chamar `onSubmit`.
7. **Abrir ao focar.** Recomendo `openOnFocus` com padrão `false`.
8. **Filtro local.** Recomendo `filter` com padrão `false` (itens como
   vieram).
9. **Nomes do cabeçalho e do rodapé.** Recomendo `popupHeader`/`popupFooter`
   (o painel já é a parte `popup`; `header` num campo confunde com o rótulo).
10. **`useDebounced`.** Recomendo nascer interno aqui e ficar público na E8.
11. **Destaque do termo.** Recomendo `highlightMatch` em `helpers` e o
    componente `Highlight` na raiz; o item padrão já destaca.
12. **Sem rótulo visível.** Recomendo nome padrão `messages.search` e, com
    `label`, `classNames.label: "sr-only"`; sem prop `hideLabel`.
13. **`clearable` padrão `true`** no `SearchField`. Recomendo sim.
14. **Esc com o painel fechado apaga o texto** (Base UI e `type="search"`).
    Recomendo manter.
15. **Âncora do `AutocompleteField`.** Recomendo ancorar também no grupo
    inteiro (painel um pouco mais largo com `prependIcon`), pelo painel
    compartilhado.

## Testes (rápidos, só onde há lógica)

- `lib/use-debounced.test.ts` (novo, relógio falso): uma chamada depois da
  pausa; `cancel` e desmontar descartam; `flush` chama já.
- `lib/highlight-match.test.ts` (novo): "Pão" com "pao" marca "Pão"; caixa;
  termo em dois lugares; termo vazio sem marca; acento decomposto mantém os
  índices do texto original.
- `fields/search-field.test.tsx` (novo):
  - Enter sem destaque chama `onSubmit` com o texto aparado e não envia o
    `<form>`; durante composição (IME) não chama; com texto vazio não chama;
  - ↓ + Enter chama `onSelect` e não `onSubmit`; o texto do campo fica o
    digitado;
  - texto (string) sem `onSelect` preenche e chama `onSubmit`;
  - digitar, fechar com Esc e clicar fora: o texto continua;
  - `onQueryChange` uma vez depois da pausa; Limpar chama `onQueryChange("")`
    na hora e devolve o foco ao input;
  - Tab do input chega ao botão do `popupHeader`; Esc nele fecha e devolve o
    foco ao input.
- `autocomplete-field.test.tsx`: Tab do input chega ao botão do
  `popupFooter` (outra raiz do Base UI: `Combobox`, não `Autocomplete`).
- Sem teste da variante `underlined` além do par de contraste (classe é
  visual). Nenhum e2e.
- Stories sem `play`: `SearchField` (padrão, sugestões em grupos com mídia,
  recentes com header, carregando, vazio, desabilitado, sublinhado) e a
  variante `underlined` nos controles das stories de campo que já existem.

## Documentação mínima

- TSDoc de `SearchField`, `SearchItem`, `SearchItemState`,
  `FieldPopupControls`, `Highlight`, `highlightMatch`, `underlined`,
  `popupHeader`/`popupFooter`.
- Página nova `apps/docs/content/pt-BR/componentes/search-field.doc.tsx`:
  props e um exemplo (o de sugestões). `campos-de-texto.doc.tsx` cita a
  variante `underlined`.
- Guia do consumidor (`packages/reactify/AGENTS.md`, parte escrita à mão):
  `search` na lista de `type` do `FormBuilder` e os extras dele.
  `make docs:agent-guide` para a parte gerada.

## Tasks (em ordem; arquivos disjuntos onde dá)

1. **Mecanismos e textos** (paralela à 2). `lib/use-debounced.ts` e teste
   (novos), `lib/highlight-match.ts` e teste (novos),
   `components/content/highlight/highlight.tsx` (novo), `lib/messages.ts` e
   `lib/messages/en-US.ts` (`searchNoSuggestions`, `suggestionCount`),
   `helpers.ts` e `helpers.test.ts` (`highlightMatch`), `index.ts`
   (`Highlight`).
2. **Variante `underlined`** (paralela à 1). `components/form/field-types.ts`
   (`fieldVariants` e TSDoc), `components/form/fields/field-frame.tsx`
   (classes, `ref` e `data-open` na `FieldBox`), `foundations/contrast.test.ts`
   (par do fio, se faltar), controles das stories de campo.
3. **Painel compartilhado e `AutocompleteField`** (depois da 2:
   `field-types.ts`). `components/form/fields/field-popup.tsx` (novo),
   `autocomplete-field.tsx` e teste, `field-types.ts` (`popupHeader`/
   `popupFooter` e partes do `autocomplete`). Começa pelo teste do Tab até o
   header; se falhar, aplica o plano B antes de seguir.
4. **`SearchField`** (depois da 1 e da 3). `fields/search-field.tsx` e teste
   (novos), `field-types.ts` (`type: "search"`, partes, estados, `SearchItem`),
   `field-registry.tsx`, `fields/conventional.tsx` (`componentNames`),
   `lib/kit-defaults.tsx` (chave `SearchField`: `debounce`, `className`,
   `classNames`), `index.ts`.
5. **Fechamento.** Story `apps/storybook/stories/form/search-field.stories.tsx`
   (nova), página `search-field.doc.tsx` e exemplo, guia do consumidor,
   crítica de UX em 390/820/1440 (skill `impeccable`: o sublinhado, o painel
   com header e footer, o item com mídia), `make docs:agent-guide`,
   changeset.

Cada task: `make check:fast PATHS=…` dos seus arquivos.

## Changeset previsto

Minor (pacote em 0.x):

- Novo: `SearchField` (e `type: "search"` no `FormBuilder`), com
  `onSubmit`, `onSelect`, `onQueryChange` com debounce
  (`KitDefaults.SearchField.debounce`), `loading`, `clearable`, grupos,
  `renderItem`, `itemProps`, `popupHeader`/`popupFooter` e `open`
  controlado; `Highlight` e `highlightMatch`.
- Novo: `variant="underlined"` em todo campo com moldura.
- `AutocompleteField`: `popupHeader`/`popupFooter`; o painel passa a se
  ancorar no grupo inteiro (com o ícone), ficando um pouco mais largo com
  `prependIcon`.
