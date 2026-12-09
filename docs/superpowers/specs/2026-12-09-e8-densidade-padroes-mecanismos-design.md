# E8. Densidade, padrões e mecanismos — design

Data: 2026-12-09. Base: `@geminexus/reactify` 0.2.0 (`4d3b816f`). Programa:
`2026-12-09-programa-lista-design.md` (contratos K3, K4 e K8; seção E8;
apêndices D, E e I; pendências 1 e 2). Caminhos relativos a
`packages/reactify/src/`, salvo indicação.

## Objetivo

Fechar três conceitos de uma vez, no kit inteiro:

- **K3.** A densidade de toda peça interna segue a subárvore. Toda altura de
  controle sai de um token de densidade. `Field` e `Skeleton` aceitam valor por
  breakpoint, como as demais peças.
- **K4.** O tempo e o limite que a pessoa percebe saem de um padrão
  ajustável. Só a geometria e os limiares de gesto continuam constantes.
- **K8.** Cada ideia tem um mecanismo só, público em `helpers`, e as peças o
  usam. Os vazamentos pela raiz se fecham.

## Escopo

- Densidade: 11 usos internos que fixam a densidade (os do apêndice D, menos os
  presets `list`/`card` do `Skeleton`, que são da E1); 9 controles de altura
  fixa (os 8 do apêndice e `autocomplete-field.tsx:387`); `Field` e `Skeleton`
  por breakpoint; pendências 1 e 2 da `List`.
- Padrões: a chave `Timing` no `KitDefaults` (espera da digitação e
  "feito"/"copiado"), a duração da ação do toast, o atraso do `TruncatedText`
  e os limites do `Select` (rótulos visíveis) e da `DataTable` (troca para
  cartão e linhas do esqueleto).
- Mecanismos: `formatPlural`, `useDebouncedValue`/`useDebouncedCallback`,
  `useAnnounce` e `useCopy`. Também `isThenable` e `deepEqual` deduplicados,
  os vazamentos fechados e a decisão sobre os genéricos internos.

## Fora do escopo (com dono)

- **Rolagem lateral (E6b).** `useOverflowEdges`, o esmaecimento das pontas, o
  `scroll-fade-*` do shadcn, o "trazer item à vista" (`Stepper`,
  `ButtonToggle`, `Tabs`), `SCROLL_STEP_RATIO` e `EDGE_FADE_PX` são da
  fileira deslizante. A E8 não os toca.
- **`useInView` e `BOTTOM_NAV_INSET` (E3).** A geometria da casca publica o
  inset uma vez (K6), e o `BOTTOM_NAV_INSET` sai da raiz lá. A E8 só o lista
  no guarda de vazamentos depois que a E3 o substituir.
- **E1:** os presets `list`/`card` do `Skeleton` com densidade fixa, as duas
  regiões vivas montadas com o texto, o bug de plural ("1 caracteres") e a
  contagem da nav com `formatCount` e teto de 99+. A E8 parte do que a E1
  entregar e troca as soluções locais pelos mecanismos daqui.
- **E3b:** `slotProps` das subpeças, inclusive a variante fixa de botão
  interno. A E8 só aponta onde um uso interno intencional fica ajustável por
  ali.
- **`density` como prop nova** em `Tabs`, menus, nav e paleta. Essas peças
  seguem a subárvore só por CSS.
- Os demais itens do vocabulário de layout por breakpoint (`position` do
  Toaster na E3; os já aceitos seguem como estão).

## Estado atual (medido)

- O `foundations/density.css` tem 20 variáveis mapeadas, repetidas em 19
  blocos: o `:root`, os `data-kit-density` (base e `sm`…`xl`) e os
  `data-density`. São 582 linhas, escritas à mão.
- Os 9 controles de altura fixa usam `h-11`/`min-h-11` no celular, com 36px ou
  32px a partir de `md` (o menu, a partir de `sm`). Nenhum segue a densidade.
- O `Field.density` e o `Skeleton.density` são `"scalar"` no
  `kit-defaults.tsx` (`:496`, `:532`). O objeto por breakpoint da `global`
  avisa em dev e deixa a peça no próprio padrão.
- Os tempos fixos:

  | Tempo | Valor | Onde |
  | --- | --- | --- |
  | Busca do autocomplete | 250 ms | `autocomplete-field.tsx:94` |
  | Filtro de texto | 300 ms | `table-filters.tsx:238`, exportado pela raiz (`TEXT_FILTER_DELAY_MS`) |
  | Sucesso à vista | 1600 ms | `button-parts.tsx:207`, `form-builder.tsx:258` |
  | "Copiado" | 2000 ms | `primitives/code-block.tsx:105` (primitivo `legacy`) |
  | Toast com ação | 8000 ms | `toast.tsx:37` |
  | Atraso do texto cortado | 300 ms próprio | `truncated-text.tsx:24`, que ignora o `Tooltip.delay` |

- As regiões vivas só para leitor de tela são cinco, cada uma montada por
  instância: `field-frame.tsx:538`, `query-state.tsx:376`,
  `table-view.tsx:273`, `button-parts.tsx:361` e o primitivo
  `code-block.tsx:129`.
  - Com um diálogo modal aberto, o Base UI põe `aria-hidden` em tudo fora dele,
    exceto nos `[aria-live]`
    (`floating-ui-react/utils/markOthers.mjs:65`).
  - O `role="status"` sem `aria-live` explícito do `QueryState` e da
    `DataTable` fica mudo nesse caso.
- O plural é feito à mão, com `count === 1 ? … : …`, em
  `messages.ts:458-565` e no `en-US.ts`.
- Há duplicatas: `isThenable` 3 vezes (`stepper-wizard.tsx:47`,
  `save-bar.tsx:86`, `confirmation.tsx:252`) e `deepEqual` 2 vezes, com regras
  diferentes.
  - O de `form-base.ts:39` compara `Date` pelo instante.
  - O de `use-shallow-stable.ts:18` compara elemento React por tipo, key e
    props.
- O guarda "a raiz não exporta peças @internal" (`exports.test.ts:246`) já
  existe e recebe uma lista de nomes.

## Desenho

### 1. Densidade (K3)

#### 1.1 Tokens

Três variáveis mapeadas novas no `density.css`. Elas entram nos 19 blocos,
como as atuais. Os valores por densidade reaproveitam os que já existem, exceto
a altura de opção.

| Variável mapeada | `compact` | `default` | `comfortable` | Usada por |
| --- | --- | --- | --- | --- |
| `--density-item-height` | `--density-compact-field-height` | `--density-default-field-height` | `--density-comfortable-field-height` | aba, item de nav, item de menu, item da paleta |
| `--density-option-height` | `--density-compact-option-height` | `--density-default-option-height` | `--density-comfortable-option-height` | opção do `Select` e do `Autocomplete`, linha de escolha (radio, checkbox) |
| `--density-option-padding-y` | `--density-compact-row-padding-y` | `--density-compact-row-padding-y` | `--density-default-row-padding-y` | respiro do `ListItem` dentro das opções e da paleta (um degrau abaixo da linha) |

A altura de opção ganha valores novos por densidade:

| Breakpoint | `compact` | `default` | `comfortable` |
| --- | --- | --- | --- |
| Base (toque) | 44px | 44px | 48px |
| A partir de `md` | 28px | 32px | 36px |

- Com densidade `default`, os valores repetem os de hoje: o visual sem
  configuração fica idêntico. Há uma exceção: o item de menu passa a trocar
  em `md`, não em `sm`, e fica com 44px entre 640 e 767px.
- `--density-list-row-padding-y` muda de mapa. Ver 1.5.
- O cabeçalho do `density.css` ganha um parágrafo com os quatro papéis de
  altura: campo, controle, item e opção.
- O conteúdo em portal (menu, opções, paleta) segue a densidade do `<html>`, e
  não a da subárvore do gatilho, como já acontece com os breakpoints.

#### 1.2 Os 9 controles de altura fixa

| Arquivo | Hoje | Passa a |
| --- | --- | --- |
| `navigation/tabs/tabs.tsx:325` | `h-11 … md:h-9` | `h-(--density-item-height)` |
| `shell/nav/nav-list.tsx:122` | `min-h-11 … md:min-h-9` | `min-h-(--density-item-height)` |
| `actions/action-menu/action-menu-items.tsx:86` | `min-h-11 … sm:min-h-9` | `min-h-(--density-item-height)` |
| `navigation/command-palette/command-palette.tsx:494` | `min-h-11 … md:min-h-9` | `min-h-(--density-item-height)` |
| `form/fields/select-field.tsx:116` | `min-h-11 md:min-h-8` | `min-h-(--density-option-height)` |
| `form/fields/autocomplete-field.tsx:387` | `min-h-11 … md:min-h-8` | `min-h-(--density-option-height)` |
| `form/fields/field-frame.tsx:30` (`choiceRowClass`) | `min-h-11 … md:min-h-8` | `min-h-(--density-option-height)`; o `py` fica |
| `form/form-loading.tsx:101` | `h-11 w-full md:h-9` | `h-(--density-field-height)` (o esqueleto do campo segue o campo) |
| `shell/bottom-nav/bottom-nav.tsx:70` | `min-h-11 min-w-11` | **Fica.** É o piso de toque de uma barra só de celular, e a altura dela compõe o inset da casca (E3; pendência 5 fechada). |

#### 1.3 Usos internos que fixam a densidade

Regra: o uso interno segue a subárvore. A exceção é o uso que é geometria de
uma moldura com altura própria: ele fica fixo, documentado no TSDoc da peça e
ajustável pela E3b.

| Uso | Decisão | Por quê |
| --- | --- | --- |
| `command-palette.tsx:260`, `Skeleton` `compact` | Segue a subárvore. A lista da paleta põe `[--density-row-padding-y:var(--density-option-padding-y)]`, e o esqueleto e os itens herdam. | O esqueleto imita os itens. |
| `command-palette.tsx:441`, `ListItem` `compact` | Segue a subárvore, pela mesma variável. | O `compact` servia só para caber nos 36px do item. Em `default` o respiro continua 4px, e com "Confortável" ele cresce. |
| `autocomplete-field.tsx:78` e `:494`, `ListItem` `compact` | Segue a subárvore, pela variável da opção. | Idem. |
| `autocomplete-field.tsx:435`, `Chip` `compact` | **Fica `compact`.** | O chip vive dentro da moldura do campo, que tem 32px em `compact` na tela larga. O chip `default` estouraria a moldura. |
| `data-table/columns.tsx:211`, carimbo `compact` | **Fica.** Já foi decidido na configuração do kit. | O carimbo cabe na célula sem mudar a altura da linha. |
| `form/form-repeat.tsx:276`, `Card` `compact` | **Fica.** | O item repetido é um sub-bloco dentro do bloco do formulário. Os campos dentro dele seguem a subárvore, porque a densidade do `Card` não passa para dentro. |
| `overlay/dialog/confirmation.tsx:238`, `Alert` `compact` | Segue a subárvore. | O erro do `FormDialog` (`form-body.tsx:89`) já segue. Os dois diálogos ficam iguais. |
| `content/chip/chip-group.tsx:187`, `pieceDefaults` `"default"` | Passa a `SUBTREE_DENSITY`. | Com `{ mobile: v }`, o grupo voltava a `default` fixo acima do celular, enquanto o `Chip` solto já herda. |
| `feedback/skeleton/skeleton.tsx:403`, cartões do preset `table` com `default` | Recebem a `density` do preset (`inherit` sem ela). | |
| `data/list/list.tsx:365-370`, esqueleto sem densidade | Recebe a densidade da lista e a variável da linha (1.5). | |

Efeito colateral aceito: um `KitDefaults.ListItem.density` do app passa a
alcançar os itens da paleta e do autocomplete. É a mesma regra do `Button`,
cujo padrão alcança os botões de dentro das peças.

#### 1.4 `Field` e `Skeleton` por breakpoint

```ts
// form/field-types.ts
export interface FieldBoxStyle {
  /**
   * Altura da moldura. Sem a prop nem padrão (`KitDefaults`, chave `Field`),
   * segue a densidade da subárvore. Aceita valor por breakpoint
   * (`{ base: "compact", md: "default" }`), resolvido por CSS.
   */
  density?: Responsive<KitDensity>;
  // …
}
export const fieldBoxResponsiveProps = ["density"] as const;

// feedback/skeleton/skeleton.tsx: presets `table`, `list` e `card`
density?: Responsive<KitDensity>;
export const skeletonResponsiveProps = ["density"] as const;
```

- O `FieldBox` usa o `useDensityClass(density, "field", "Field.density")` e o
  `pieceDefaults` `{ density: SUBTREE_DENSITY }`.
- O raio da borda de carregamento na pílula (`rounded="full"`) sai de uma
  tabela estática por breakpoint, na mesma forma das de `density-tables.ts`.
- O `Skeleton` faz o mesmo nas três formas (`TableShape`, `ListShape`,
  `CardShape`).
- No `kit-defaults.tsx`, `Field.density` e `Skeleton.density` passam a `true`.
  Saem o modo `"scalar"` (do `GlobalRule`, do `GlobalAccess` e do ramo do
  `defaultFor`) e a frase do TSDoc de `VocabularyDefaults` sobre ele.

```tsx
<TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} />
```

#### 1.5 `List`: pendências 1 e 2

**Pendência 1 (densidade "Padrão" explícita).** A `List` em linhas passa a ter
a escala da célula da `DataTable`, a mesma de `--density-<d>-cell-padding-y`.

| Densidade | Hoje (prop, ou subárvore explícita) | Passa a |
| --- | --- | --- |
| `compact` | 4px | 8px |
| `default` | 8px | 12px |
| `comfortable` | 12px | 16px |
| Sem escolha | 12px | 12px (igual) |

- Escolher "Padrão" passa a dar o mesmo que não escolher nada.
- Os três degraus continuam distintos, e a linha da lista se alinha à linha da
  tabela.
- Não há valor por densidade novo: os 19 blocos mapeiam
  `--density-list-row-padding-y` para `--density-<d>-cell-padding-y`, e o
  `:root` para `--density-default-cell-padding-y`.

**Pendência 2 (`{ mobile: v }`).** A densidade das linhas sai do `ul`, não dos
itens.

- Uma tabela estática interna (`listRowDensityTables`, em
  `lib/density-tables.ts`, ou num tipo de escala interno, sem mudar o
  `KitDensityScale` público) traduz cada degrau para
  `[--density-row-padding-y:var(--density-<d>-cell-padding-y)]`, e o
  `inherit` para `[--density-row-padding-y:var(--density-list-row-padding-y)]`.
- Os itens recebem `density` `undefined` (herdam).
- O `{ mobile: v }` normaliza com `SUBTREE_DENSITY` como padrão acima do
  celular. Assim, acima do celular a lista volta à densidade da subárvore, como
  `Alert`, `Pagination`, `ButtonToggle` e `Chip`.
- A grade mantém o item com a escala da linha. Também passa a
  `SUBTREE_DENSITY` no `{ mobile }`, e `layoutDensity()` sai.

```tsx
<List label="Pedidos" items={orders} density={{ mobile: "compact" }} />
// < md: 8px; ≥ md: a densidade da subárvore (12px sem escolha)
```

### 2. Padrões ajustáveis (K4)

#### 2.1 Chave `Timing` no `KitDefaults`

```ts
// lib/kit-defaults.tsx — KitComponentDefaults
/**
 * Tempos que a pessoa percebe, em ms. Valem para as peças do kit e para os
 * hooks públicos. A instância vence (o `delay` do `useDebouncedCallback`, o
 * `timeout` do `useCopy`); depois vem o `KitDefaults` mais interno.
 */
Timing: {
  /**
   * Pausa na digitação antes de buscar ou filtrar: `useDebouncedValue` e
   * `useDebouncedCallback` sem `delay`, a busca do `AutocompleteField` com
   * `loadOptions`, o filtro de texto do `TableFilters` e o campo de busca
   * (E5). Padrão 300.
   */
  debounce?: number;
  /**
   * Quanto o "feito" fica à vista: o sucesso do `Button` e do envio do
   * `FormBuilder`, o `copied` do `useCopy` e o "Copiado" do `CodeBlock`.
   * Padrão 2000.
   */
  success?: number;
};
```

- Ela entra em `KitComponentWithoutHide`, com
  `valueKeys.Timing = { debounce: false, success: false }`.
- O precedente é a chave `Collection` (o `useCollection` lê `pageSize`).
- Os valores se unificam: a busca do autocomplete vai de 250 para 300 ms, e o
  sucesso vai de 1600 para 2000 ms.
- Sai a constante exportada `TEXT_FILTER_DELAY_MS`.
- O `AutocompleteField` e o `TableFilters` não ganham prop própria de espera:
  um `<KitDefaults value={{ Timing: { debounce: 500 } }}>` em volta cobre o
  caso raro. O campo de busca da E5 tem a prop `debounce` dele, com o
  `Timing.debounce` como padrão.

```tsx
<KitProvider defaults={{ Timing: { debounce: 400 } }}>…</KitProvider>
```

#### 2.2 Duração do toast com ação

O `toast()` é imperativo e roda fora do React, então não lê o `KitDefaults`.
A duração com ação fica junto da duração base, no `Toaster`:

```ts
// lib/toaster-host.tsx — ToasterProps
/**
 * Tempo na tela do toast com `action`, em ms: o maior entre este e o
 * `duration`. Padrão 8000. O `duration` da chamada sempre vence.
 */
actionDuration?: number;
```

O host registra o valor como já registra o `duration`
(`lib/toaster-mounted.ts`, `toasterHostActionDuration()`), e `ACTION_DURATION`
vira o padrão.

```tsx
<KitProvider toaster={{ actionDuration: 10000 }}>
```

#### 2.3 `TruncatedText`

- O `TruncatedText` lê o atraso do `useTooltipDelay()` (`Tooltip.delay`).
- Dentro do grupo de dicas do `KitProvider` (`TooltipGroupContext`), ele entra
  no grupo em vez de montar um provider próprio, como o `Tooltip` já faz.
- O `TruncatedTextGroup` usa o mesmo atraso.
- Sai o `DELAY_MS`.

#### 2.4 Limites

```ts
// form/field-types.ts — config `type: "select"`
/** Com `multiple`, quantos rótulos o gatilho mostra antes do "+N". Padrão 2. */
maxLabels?: number;
// KitDefaults: SelectField: { maxLabels }

// data/data-table/data-table.tsx
/**
 * Abaixo de qual largura da própria tabela (contêiner) as linhas viram
 * cartões; `false` nunca vira. Padrão `"md"`.
 */
cardBelow?: KitBreakpoint | false;
/** Linhas do esqueleto ao carregar. Padrão: o tamanho da página, até 8. */
skeletonRows?: number;
// KitDefaults: DataTable: { cardBelow, skeletonRows }
```

- O `cardBelow` sai de tabelas estáticas `@max-kit-<bp>:` em `row-card.tsx`,
  no lugar do `@max-2xl:` fixo (42rem, fora da escala do kit).
- O `Skeleton preset="table"` aceita o mesmo `cardBelow`, para imitar a
  tabela.
- Ver a decisão 10, sobre o padrão `"md"`.

#### 2.5 O que fica constante

| Constante | Por quê |
| --- | --- |
| `EDGE_TOLERANCE_PX`, `OVERFLOW_TOLERANCE_PX` (1px) | Folga de arredondamento de subpixel: é medida, não comportamento. |
| `DISMISS_THRESHOLD_PX` 80 (`Alert`), `HANDLE_DRAG_THRESHOLD` 24 (`Sheet`) | Limiar de gesto, calibrado ao dedo. Variar por app quebra o hábito da pessoa entre telas. |
| `hoverCloseDelay` 150 ms (`nav-list.tsx:443`) | Tempo para o ponteiro atravessar o vão entre o botão e o menu: é geometria do flyout. |
| Piso de toque de 44px (`BottomNav`, alvo dos controles no celular) | Acessibilidade. |
| Limiar do `compact` em `formatNumber` (10 mil, `format.ts:154`) | Regra de leitura do formato. Quem quer outro corte usa o formato `integer` ou o próprio `Intl`. |
| Linhas dos esqueletos internos (paleta 4, carga do formulário 3, `List` 4/6) | Forma do esqueleto, não limite. A `List` recebe `skeleton` próprio na E2. |
| `SCROLL_STEP_RATIO`, `EDGE_FADE_PX` | São da E6b. |
| Durações de animação | Já são tokens (`motion.css`), ajustáveis por CSS. |

### 3. Mecanismos (K8)

Os módulos novos ficam em `lib/`. Os públicos saem por `helpers` (e pela raiz,
que reexporta `helpers`).

#### 3.1 `formatPlural`

```ts
// lib/format.ts
/**
 * As formas de uma mensagem com contagem. `#` vira a contagem formatada no
 * locale (`formatCount`). A chave numérica (`0`, `1`) casa a contagem exata
 * e vence a categoria do idioma; sem ela, vale a categoria do
 * `Intl.PluralRules`, e `other` é o fallback.
 */
export type PluralForms = {
  other: string;
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  [count: number]: string;
};

/**
 * A forma de `forms` para `count` no `locale`, com `#` trocado pela contagem.
 * Atenção: em português o `Intl` põe o 0 em `one` ("0 pedido"); passe a chave
 * `0` quando a contagem pode ser zero.
 *
 * @example
 * formatPlural(3, { one: "# pedido", other: "# pedidos" }, "pt-BR"); // "3 pedidos"
 * formatPlural(0, { 0: "Nenhum pedido", one: "# pedido", other: "# pedidos" }, "pt-BR");
 * // "Nenhum pedido"
 */
export function formatPlural(count: number, forms: PluralForms, locale: string): string;

// lib/use-format.ts — KitFormat
formatPlural: (count: number, forms: PluralForms) => string;
```

- O `Intl.PluralRules` fica em cache por locale, como os formatadores de
  número.
- As mensagens de `messages.ts` e `en-US.ts` com contagem passam a usá-lo:
  `minLength`, `minItems`, `maxLength`, `maxItems`, `fileTooMany`,
  `moreErrors`, `filtersActive`, `selectedCount`, o resumo de itens e
  filtros, os níveis ocultos, `navItemWithCount`, `counterOver` e as demais
  achadas por `=== 1`.
- A saída para 0, 1, 2 e 1000 fica igual à de hoje (depois da E1). O 0 recebe
  a chave `0` onde hoje sai no plural.
- O tipo `KitMessages` não muda: o app que troca mensagens usa o mesmo helper.
- A E6 usa `formatPlural` no `Metric`.

#### 3.2 `useDebouncedValue` e `useDebouncedCallback`

```ts
// lib/use-debounced.ts
/**
 * O valor atrasado: muda só depois de `delay` ms sem mudar. O primeiro render
 * devolve o valor na hora. Padrão do `delay`: `Timing.debounce` (300).
 *
 * @example
 * const debouncedQuery = useDebouncedValue(query);
 * const { data } = useOrders({ search: debouncedQuery });
 */
export function useDebouncedValue<T>(value: T, delay?: number): T;

export interface DebouncedFunction<A extends unknown[]> {
  (...args: A): void;
  /** Desarma a espera sem rodar. */
  cancel(): void;
  /** Roda já a chamada pendente, se houver. */
  flush(): void;
}

/**
 * A função atrasada. Cada chamada reinicia a espera, e só a última roda, com
 * a versão mais recente de `callback`. A identidade é estável, e a espera é
 * desarmada ao desmontar. Padrão do `delay`: `Timing.debounce`.
 *
 * @example
 * const saveDraft = useDebouncedCallback((text: string) => api.saveDraft(text));
 * <TextField name="notes" label="Observações" onChange={saveDraft} />
 */
export function useDebouncedCallback<A extends unknown[]>(
  callback: (...args: A) => void,
  delay?: number,
): DebouncedFunction<A>;
```

As peças passam a usá-los:

- `useRemoteSearch`, no `autocomplete-field.tsx:116-169`: o `searchSoon` usa o
  `useDebouncedCallback`, e o bilhete da resposta mais recente fica.
- `TextFilterField`, no `table-filters.tsx:636-661`: o `cancel` roda quando o
  valor de fora muda.
- O campo de busca da E5.

#### 3.3 `useAnnounce`

```ts
// lib/announcer.tsx
export type AnnouncePoliteness = "polite" | "assertive";

/**
 * Anuncia um texto ao leitor de tela pela região viva única do kit, montada
 * pelo `KitProvider` da raiz antes de qualquer anúncio. `assertive`
 * interrompe a leitura: só para erro que pede ação.
 *
 * @example
 * const announce = useAnnounce();
 * announce(formatPlural(total, { 0: "Nenhum resultado", one: "# resultado", other: "# resultados" }));
 */
export function useAnnounce(): (message: string, options?: { politeness?: AnnouncePoliteness }) => void;
```

- O `KitProvider` da raiz monta o `AnnouncerHost` (interno), como monta o
  `ConfirmHost`. Ele cria duas regiões em portal no `body`: uma
  `aria-live="polite"` e outra `aria-live="assertive"`, ambas com
  `aria-atomic`.
  - O `aria-live` explícito é o que as poupa do `aria-hidden` do Base UI sob
    diálogo modal.
  - O `role="status"` sozinho não basta.
- Cada anúncio entra na região como um nó novo e sai 7 s depois. Assim, o
  mesmo texto duas vezes é lido duas vezes, e o texto velho não é relido.
- Sem `KitProvider` na raiz, o hook cria a região no `body` ao montar. Ela já
  existe no primeiro anúncio, que vem de uma ação.
- O hook é seguro no servidor: não faz nada lá.

As peças passam a usá-lo:

- O sucesso do `Button` (`button-parts.tsx:360-364`), na subida para "feito".
- A atualização da `DataTable` (`table-view.tsx:272-276`) e do `QueryState`
  (`query-state.tsx:376`).
- O limite do contador do campo (`field-frame.tsx:538`), no cruzamento.
- O `useCopy` (3.4).

Ficam no lugar os textos visíveis que são a própria região: o resumo da
`Pagination` (`:416`), a contagem de selecionados (`table-parts.tsx:68`) e o
mês do calendário (primitivo). O erro com `role="alert"` ao lado do campo
também fica.

#### 3.4 `useCopy`

```ts
// lib/use-copy.ts
export interface CopyOptions {
  /** Quanto `copied` fica `true`, em ms. Padrão: `Timing.success` (2000). */
  timeout?: number;
  /** Texto anunciado ao copiar. Padrão `messages.copied`; `false` não anuncia. */
  announce?: string | false;
  /** Chamado quando a área de transferência recusa (sem permissão, contexto inseguro). */
  onError?: (error: unknown) => void;
}

export interface CopyState {
  /** Copia o texto; resolve `true` quando copiou e `false` quando falhou. */
  copy: (text: string) => Promise<boolean>;
  /** `true` por `timeout` ms depois de copiar. */
  copied: boolean;
}

/**
 * Copia para a área de transferência, com o estado "copiado" e o anúncio ao
 * leitor de tela.
 *
 * @example
 * const { copy, copied } = useCopy();
 * <Button onClick={() => copy(order.trackingCode)}>{copied ? "Copiado" : "Copiar rastreio"}</Button>
 */
export function useCopy(options?: CopyOptions): CopyState;
```

- A cópia usa só `navigator.clipboard.writeText`, sem o `execCommand`
  obsoleto.
- Na falha:
  - `copied` fica `false`;
  - `onError` é chamado;
  - `messages.copyFailed` é anunciado;
  - sem `navigator.clipboard` (contexto inseguro), um `warnOnce` em dev
    explica o motivo.
- Mensagens novas: `copied` ("Copiado") e `copyFailed` ("Não foi possível
  copiar").
- Com `Button success={copied}`, o botão já anuncia o sucesso. O TSDoc manda
  passar `announce: false` nesse caso.

As peças passam a usá-lo:

- O `CodeBlock` do kit monta o próprio botão de copiar, com o `Button` do
  primitivo (mesma variante e tamanho) e `useCopy({ announce:
  messages.codeCopied })`.
- O `CodeBlockCopyButton` do primitivo é `legacy` e não é editado (editar
  exige converter). Ele segue com os 2000 ms próprios até a conversão, e o
  TSDoc dele aponta o `useCopy`.
- O sucesso do `Button` e do `FormBuilder` passa a ler `Timing.success`.

#### 3.5 Rolagem lateral

Fica com a E6b: um sistema só de esmaecimento, o `useOverflowEdges` e o
`scroll-fade-*` do shadcn.

#### 3.6 Internos deduplicados

- `lib/is-thenable.ts`: um `isThenable`. Os 3 arquivos passam a importá-lo.
- `lib/deep-equal.ts`: um `deepEqual`, com as duas regras somadas.
  - `Date` se compara pelo instante.
  - O elemento React se compara por tipo, key e props.
  - Array e objeto plano se comparam chave a chave.
  - O resto se compara pela identidade.
  - O `form-base.ts` e o `use-shallow-stable.ts` passam a importá-lo. Nenhum
    dos dois muda de comportamento no que usa hoje: formulário não guarda
    elemento React, e `Date` igual no `defaults` inline passa a ser estável,
    o que é melhor.

#### 3.7 Genéricos internos: o que vira público

Critério (regra 11): o helper é público se o dev precisa dele para montar a
própria peça com o mesmo comportamento do kit, e se não existe outro público
que já o cubra.

| Genérico | Decisão | Motivo |
| --- | --- | --- |
| `useElementMeasure` | **Público** | Mede qualquer valor derivado do elemento (cortado, linhas, estouro) pelo observer único do kit e só redesenha quando o valor muda. Cobre o `useIsClipped`. |
| `useHideClass` | **Público**, com `label` opcional | É a versão em hook do `hideClass` público (escopo e celular em vigor), como o `useResponsiveClasses`. A peça própria do app ganha `hide` sem montar escopo. |
| `isExternalHref` | **Público** | O `linkRenderer` do app decide `<a>` ou o link do roteador. Sem ele, o app escreve outra regex. |
| `matchActivePath` (+ `PathCandidate`) | **Público** | A nav composta da E2 e a aba ou menu do app acham o ativo pela rota (regra 3). O `findActiveNavId` só serve à `NavConfig`. |
| `normalizePath` | Interno | Trivial. |
| `observeResize` | Interno | Imperativo, e deixa vazar assinatura. O `useElementMeasure` e o `useElementSize` o cobrem. |
| `useVisited` | Interno | Trivial e preso ao `keepMounted`. |
| `createMask` | Interno | Expõe o tipo do `maska`, o que prenderia a API à dependência. `applyMask` e `unmask` cobrem. |
| `PortalScope` | Interno | O `ResponsiveScopeProvider breakpointsOf="screen"`, que é público, faz o mesmo. O TSDoc dele ganha a dica para o portal próprio do app. |
| `useScreenName` | Interno | `useDisplay().name` e `useBreakpoint` cobrem. |
| `useOverflowEdges` | E6b | |
| `useInView` | E3 | |

#### 3.8 Vazamentos pela raiz

O nome sai da raiz e muda para um módulo interno vizinho. Ele continua no
subcaminho `./components/*`, sem garantia, como o `ToastCard` hoje. O guarda
`exports.test.ts` ("a raiz não exporta peças @internal") recebe os nomes.

| Nome | Para onde | Substituto público |
| --- | --- | --- |
| `useIsClipped` | `truncated-text/use-is-clipped.ts` | `useElementMeasure` |
| `useSaveBarPlacement` | `save-bar/save-bar-placement.ts` | (interno do `Page` e do `FormBuilder`) |
| `visibleCount`, `navItemName` | `shell/nav/nav-count.ts` | `NavItemLabel`; `messages.navItemWithCount` |
| `TEXT_FILTER_DELAY_MS` (achado) | removido | `Timing.debounce` |
| `getDismissDirection` (achado) | `alert/alert-gesture.ts` | (interno) |
| `NavIconBadge` | **fica público** (decisão 15) | |
| `BOTTOM_NAV_INSET` | E3 | a geometria da casca (K6) |

O exemplo `apps/docs/examples/drawer/nav-item-label.example.tsx` troca o
`navItemName` por `messages.navItemWithCount`.

### 4. Fronteira pública (resumo)

- **Em `helpers` (e na raiz):** `formatPlural`, `PluralForms`,
  `useDebouncedValue`, `useDebouncedCallback`, `DebouncedFunction`,
  `useAnnounce`, `AnnouncePoliteness`, `useCopy`, `CopyOptions`, `CopyState`,
  `useElementMeasure`, `useHideClass`, `isExternalHref`, `matchActivePath` e
  `PathCandidate`.
- **`KitDefaults`:**
  - a chave `Timing`;
  - `DataTable.cardBelow` e `DataTable.skeletonRows`;
  - `SelectField.maxLabels`;
  - `Field.density` e `Skeleton.density` por breakpoint.
- **Props novas:**
  - `DataTable`: `cardBelow` e `skeletonRows`;
  - `Skeleton preset="table"`: `cardBelow`;
  - config do `select`: `maxLabels`;
  - `ToasterProps`: `actionDuration`.
- **`messages`:** `copied` e `copyFailed`.
- **Saem da raiz:** a lista de 3.8.

## Decisões em aberto (com recomendação)

1. **Pendência 1: a `List` com "Padrão".** Recomendo a escala da célula (8,
   12 e 16px), em que "Padrão" é igual a não escolher nada. Alternativas:
   - (a) mapear `default` para `comfortable`, o que deixa "Padrão" e
     "Confortável" iguais na lista;
   - (b) só documentar.
2. **Tokens de altura.** Recomendo três variáveis novas (`item-height`,
   `option-height`, `option-padding-y`). A alternativa é reaproveitar
   `--density-field-height` para aba, menu e nav, com nome confuso para quem
   customiza.
3. **Usos intencionais.** Recomendo que o chip no campo, o carimbo na célula e
   o item repetido fiquem `compact` fixos e documentados. A alternativa é um
   mecanismo de degrau relativo, que dobraria as variáveis do
   `density.css`.
4. **`Alert` do `Confirmation`.** Recomendo que passe a seguir a subárvore,
   igual ao erro do `FormDialog`. Em `default`, o respiro passa de 8/12px a
   12/16px.
5. **Espera da digitação.** Recomendo unificar em 300 ms (o autocomplete vai
   de 250 para 300).
6. **"Feito" e "copiado".** Recomendo unificar em 2000 ms (o `Button` e o
   `FormBuilder` vão de 1600 para 2000).
7. **Uma chave `Timing` com `debounce` e `success`.** Recomendo uma chave só.
   A alternativa são chaves por hook (`Debounce`, `Success`).
8. **Duração do toast com ação.** Recomendo `ToasterProps.actionDuration`,
   porque o `toast()` é imperativo. Isso desvia do "tudo no `KitDefaults`" do
   programa.
9. **Prop de espera própria no `AutocompleteField` e no `TableFilters`.**
   Recomendo não criar: o `KitDefaults` em volta cobre.
10. **Padrão do `cardBelow` da `DataTable`.** Recomendo `"md"` (48rem), na
    escala do kit: a tabela entre 672 e 767px vira cartão. A alternativa é
    `"sm"` (40rem).
11. **Dois hooks de espera.** Recomendo `useDebouncedValue` e
    `useDebouncedCallback`. A alternativa é um `useDebounced` sobrecarregado,
    ambíguo quando o valor é uma função.
12. **Nome e assinatura do plural.** Recomendo
    `formatPlural(count, forms, locale)`, com `#` e a chave numérica exata,
    ligado no `useFormat`. A E6 usa o mesmo.
13. **Hook ou função.** Recomendo só o hook `useAnnounce`, sem uma função
    solta `announce()`.
14. **Genéricos.** Recomendo tornar públicos `useElementMeasure`,
    `useHideClass`, `isExternalHref` e `matchActivePath`, e manter o resto
    interno (tabela 3.7).
15. **`NavIconBadge` e `NavItemLabel`.** Recomendo que fiquem públicos, porque
    são documentados no site e servem de peça de composição da nav na E2
    (coordenar com a E2). Eles saem da lista de vazamentos.
16. **Remoção da raiz.** Recomendo remover direto na 0.3.0, como minor com
    seção "Quebra", sem ciclo de depreciação. A exceção é o nome que o app
    Lista usa: conferir antes do merge, e esse ganha `@deprecated` por uma
    release.
17. **Adiantar mecanismos.** Recomendo adiantar as tasks 2 a 4 num PR próprio
    antes da E1, da E5 e da E6, se elas ainda não começaram. Senão, elas
    resolvem no local e a E8 migra.
18. **Guarda do `density.css`.** Recomendo um teste que lê o arquivo e exige
    as mesmas variáveis mapeadas nos 19 blocos.

## Testes rápidos

Só unitário onde há lógica, sem e2e e sem story nova. O valor esperado é
literal.

- **`formatPlural`:**
  - `en-US` 1 dá `one`, e 2 dá `other`;
  - `pt-BR` 0 sem a chave `0` cai em `one`, e com a chave sai ela;
  - o `#` sai formatado (`1.234` em pt-BR);
  - as mensagens pt-BR e en-US com contagem dão os textos literais de hoje
    para 0, 1, 2 e 1000.
- **`useDebounced*` (timers falsos):**
  - só a última chamada roda;
  - `cancel` e `flush` funcionam;
  - desmontar desarma a espera;
  - sem `delay`, vale o `Timing.debounce` de um `KitDefaults` em volta.
- **`useAnnounce`:**
  - a região existe antes do primeiro anúncio;
  - o mesmo texto duas vezes gera dois nós;
  - `assertive` vai à outra região;
  - com um `Dialog` modal aberto, a região fica sem `aria-hidden`.
- **`useCopy`** (com a `navigator.clipboard` simulada, que é API externa):
  - `copied` fica `true` e volta a `false` após `Timing.success`;
  - a recusa chama `onError` e deixa `copied` em `false`.
- **`deepEqual`:** os testes atuais de `form-base` e `use-shallow-stable`
  migram para `deep-equal.test.ts`, e um caso cobre a soma das regras.
- **Densidade:**
  - a `List` com `{ mobile: "compact" }` dá ao `ul` a classe do degrau
    `compact` na base e a do `inherit` a partir do breakpoint de celular
    (tradução de prop para classe);
  - o `Field` com densidade por breakpoint não avisa e gera as classes por
    breakpoint;
  - saem os testes do modo `"scalar"` em `kit-defaults.test.tsx`;
  - o guarda do `density.css` (decisão 18) roda.
- **Fronteira:**
  - o `helpers.test.ts` recebe a lista nova;
  - o `exports.test.ts` recebe os nomes de 3.8 em `internalNames`.
- **`Timing`:** o `Button` com `success` some após o `Timing.success` dado (o
  teste atual troca a constante pelo padrão).

## Documentação mínima

- TSDoc de tudo o que é novo ou mudou. Os `@example` são os desta spec.
- **Site:**
  - `recursos/utilitarios.mdx`: seções "Interação" (`useCopy`,
    `useAnnounce`, `useDebounced*`) e "Medida e rota"
    (`useElementMeasure`, `useHideClass`, `matchActivePath`,
    `isExternalHref`);
  - `recursos/idioma-e-formatacao.mdx`: `formatPlural`, com o alerta do 0 em
    português;
  - `recursos/padroes-globais.mdx`: a chave `Timing`;
  - `estilos/espacamento.mdx`: as variáveis de item e de opção, e a `List` na
    escala da célula.
  - As props novas saem do TSDoc na página de cada peça.
- **`AGENTS.md` da raiz, "Padrões do kit":**
  - "internos: `observeResize`" (sai `useElementMeasure`);
  - uma linha nova: "anúncio por `useAnnounce`, cópia por `useCopy`, espera
    por `useDebounced*`, plural por `formatPlural`, tempos em
    `KitDefaults.Timing`".
- `make docs:agent-guide` regenera o guia do consumidor.

## Tasks (em ordem)

Cada task roda `make check:fast PATHS=…` com os próprios arquivos. As tasks de
1 a 5 têm arquivos disjuntos e rodam em paralelo.

1. **Tokens de densidade.**
   - Arquivos: `foundations/density.css` (3 variáveis nos 19 blocos, a altura
     de opção por densidade, o mapa novo da linha da lista),
     `lib/density-tables.ts` (`listRowDensityTables`) e
     `foundations/density.test.ts` (guarda).
2. **Plural.**
   - Arquivos: `lib/format.ts`, `lib/format.test.ts`, `lib/use-format.ts`,
     `lib/messages.ts`, `lib/messages/en-US.ts` e
     `lib/messages/en-US.test.tsx`.
3. **`Timing` e espera.**
   - Arquivos: `lib/kit-defaults.tsx` (chave `Timing`), `lib/use-debounced.ts`
     e o teste.
4. **Anúncio.**
   - Arquivos: `lib/announcer.tsx`, o teste e `lib/kit-provider.tsx` (monta o
     host).
5. **Internos deduplicados.**
   - Arquivos: `lib/is-thenable.ts`, `lib/deep-equal.ts` e o teste,
     `lib/form-base.ts`, `lib/use-shallow-stable.ts` e
     `components/navigation/stepper/stepper-wizard.tsx`.
6. **Cópia e "feito".** Depende das tasks 2, 3 e 4.
   - Arquivos: `lib/use-copy.ts` e o teste, `lib/messages.ts` e `en-US.ts`
     (`copied`, `copyFailed`), `components/content/code-block/code-block.tsx`,
     `components/actions/button/button-parts.tsx` (`Timing.success` e
     `useAnnounce`) e `components/form/form-builder.tsx`.
7. **Espera nas peças e opções do autocomplete.** Depende das tasks 1 e 3.
   - Arquivos: `components/form/fields/autocomplete-field.tsx` e
     `components/data/table-filters.tsx` (sai `TEXT_FILTER_DELAY_MS`).
8. **Campos.** Depende das tasks 1, 3, 4 e 7, porque divide o
   `kit-defaults.tsx`.
   - Arquivos: `components/form/fields/field-frame.tsx` (densidade por
     breakpoint, raio da pílula, `choiceRowClass`, contador com
     `useAnnounce`), `components/form/field-types.ts` (`density` por
     breakpoint, `maxLabels`), `components/form/fields/select-field.tsx`,
     `components/form/fields/otp-field.tsx`,
     `components/form/form-loading.tsx` e `lib/kit-defaults.tsx`
     (`Field.density: true`, `SelectField.maxLabels`).
9. **Menus, abas, nav e paleta.** Depende das tasks 1 e 5.
   - Arquivos: `navigation/tabs/tabs.tsx`, `shell/nav/nav-list.tsx`,
     `actions/action-menu/action-menu-items.tsx`,
     `navigation/command-palette/command-palette.tsx`,
     `content/chip/chip-group.tsx` e `overlay/dialog/confirmation.tsx`
     (`Alert` herdado, `isThenable`).
   - Também o TSDoc do uso intencional em `form/form-repeat.tsx`,
     `data/data-table/columns.tsx` e `autocomplete-field.tsx`. Este último já
     foi editado na task 7: só a linha do comentário.
10. **`List`: pendências 1 e 2.** Depende da task 1 e da E2 já mesclada.
    - Arquivo: `data/list/list.tsx` e o teste.
11. **`DataTable`, `Skeleton` e `QueryState`.** Depende das tasks 4 e 8.
    - Arquivos: `data/data-table/data-table.tsx`, `row-card.tsx`,
      `table-view.tsx` (atualização com `useAnnounce`),
      `feedback/skeleton/skeleton.tsx`,
      `feedback/query-state/query-state.tsx` e `lib/kit-defaults.tsx`
      (`DataTable.cardBelow`/`skeletonRows`, `Skeleton.density: true` e a
      remoção do modo `"scalar"`).
12. **`TruncatedText` e toast.** Pode rodar em paralelo com as tasks de 6 a 11.
    - Arquivos: `content/truncated-text/truncated-text.tsx` e
      `use-is-clipped.ts`, `feedback/toast/toast.tsx`,
      `lib/toaster-mounted.ts` e `lib/toaster-host.tsx`.
13. **Fronteira e vazamentos.** Vem por último no código.
    - Arquivos: `helpers.ts`, `helpers.test.ts`, `exports.test.ts`,
      `lib/responsive-classes.ts` (`label` opcional),
      `lib/responsive-scope.tsx` (TSDoc),
      `feedback/save-bar/save-bar.tsx` e `save-bar-placement.ts`
      (`isThenable` também), `shell/page/page.tsx`, `shell/nav/nav-badge.tsx`
      e `nav-count.ts`, `feedback/alert/alert.tsx` e `alert-gesture.ts`,
      `data/data-table/column-menu.tsx` e
      `apps/docs/examples/drawer/nav-item-label.example.tsx`.
14. **Documentação e changeset.**
    - Arquivos: as 4 páginas do site, o `AGENTS.md` da raiz, o guia
      regenerado e `.changeset/e8-densidade-padroes-mecanismos.md`.

Coordenação, porque a E8 roda depois das outras entregas:

- Rebase sobre a E3b nos arquivos `confirmation`, `command-palette`,
  `autocomplete`, `chip-group` e `columns`.
- Rebase sobre a E5 em `autocomplete-field.tsx`.
- Rebase sobre a E4 em `row-card.tsx`.
- Rebase sobre a E3 em `toaster-host.tsx` e `table-view.tsx`.
- Rebase sobre a E1 em `code-block.tsx`, `nav-badge.tsx`, `skeleton.tsx`,
  `button-parts.tsx` e `table-view.tsx`.

## Changeset previsto

Um changeset `minor` para `@geminexus/reactify`. O lote sai como 0.3.0, numa
release só, no fim do programa. Seções:

- **Densidade:**
  - opções, menus, abas, nav e paleta seguem a densidade;
  - o `Field` e o `Skeleton` aceitam breakpoint;
  - a `List` em linhas usa a escala da célula (8, 12 e 16px). Com "Padrão",
    fica igual a sem escolha;
  - com `{ mobile }`, a `List` volta à subárvore acima do celular;
  - o item de menu troca a altura em `md`, não mais em `sm`;
  - o erro do `Confirmation` segue a densidade.
- **Padrões:**
  - a chave `KitDefaults.Timing`;
  - a espera unificada em 300 ms (o autocomplete era 250);
  - o "feito" unificado em 2000 ms (o `Button` e o `FormBuilder` eram 1600);
  - `Toaster.actionDuration`;
  - o `TruncatedText` segue o `Tooltip.delay`;
  - `maxLabels`, `cardBelow` (a troca para cartão passa de 42rem a 48rem) e
    `skeletonRows`.
- **Mecanismos:** os hooks e helpers públicos novos (seção 4).
- **Quebra (antes da 1.0).**
  - Saem da raiz: `useIsClipped`, `useSaveBarPlacement`, `visibleCount`,
    `navItemName`, `TEXT_FILTER_DELAY_MS` e `getDismissDirection`, cada um com
    o substituto.
  - Os arquivos seguem no subcaminho `./components/*`, sem garantia.
  - Pela 0.x, a quebra entra como minor e fica anunciada no topo do
    changeset (decisão 16).

## Riscos

- **O `density.css` repetido à mão.** Uma variável esquecida num bloco cai, em
  silêncio, no valor do `:root`. O guarda da decisão 18 cobre.
- **O anunciador depende da exceção `[aria-live]` do Base UI sob modal.** Um
  teste a fixa. Se a exceção sumir numa atualização, o teste reprova o sync do
  shadcn.
- **O padrão do app passa a alcançar itens internos.** O
  `KitDefaults.ListItem.density` chega aos itens da paleta e das opções. Fica
  documentado no TSDoc do `ListItem`.
- **O valor do `cardBelow`.** Se o padrão `"md"` for aceito, tabela de
  672–767px vira cartão. Conferir em `make docs:shots
  PAGES="/componentes/data-table"` na task 11.
