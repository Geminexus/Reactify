# E3b. Contrato de peça nas demais peças

Data: 2026-12-09. Estado: proposta para aprovação do dono. Programa:
[`2026-12-09-programa-lista-design.md`](2026-12-09-programa-lista-design.md)
(entrega E3b, contratos K1 e K2, apêndices A e C). Depende da E2
([`2026-12-09-e2-list-e-nav-design.md`](2026-12-09-e2-list-e-nav-design.md)):
`mergeSlotProps`, `textOf` e a guarda de contrato. Caminhos relativos a
`packages/reactify/src/`, salvo indicação.

## Objetivo

Levar os contratos K1 (peça) e K2 (item) a todas as peças do kit:

- um mecanismo único para alcançar subpeças (`slotProps`, formalizado aqui);
- conteúdo de item em `ReactNode` com `textValue`;
- evento e atributo por item;
- `renderItem` onde a forma da opção varia;
- `disabled` com motivo;
- props nativas na raiz;
- `Parts` e `States` completos.

No fim, a guarda de contrato da E2 cobre todas as peças, e uma checagem de
cobertura barra peça nova sem ela.

## Escopo

1. **`slotProps`**: o contrato formal (tipo, mescla, precedência,
   `KitDefaults`, convenção de nomes). A infraestrutura entra na E2 (T1); aqui
   vale a regra, e cada peça declara as suas.
2. **K2** (apêndice C):
   - `label` `ReactNode` com `textValue` em `ActionConfig`, `TabConfig`,
     `BreadcrumbConfig`, `ButtonToggleItem`, `ChipGroupItem`, `FieldOption`,
     `CommandGroupConfig` e `Metric`, e no `header` da `Column`;
   - `itemProps` nas `Tabs`, nos `Breadcrumbs`, no `ButtonToggle`, no
     `ChipGroup` e nas ações (`ActionMenu`, `ActionBar`, `ContextMenu`,
     `CommandPalette`); `rowProps` na `DataTable`;
   - `renderItem` em `Select`, `Radio` e `Checkbox`;
   - `disabled` com motivo nas `Tabs`, no `Stepper` e nas opções de campo;
   - a `CommandPalette` respeita `destructive`.
3. **K1** (apêndice A):
   - props nativas na raiz de `DataTable`, `Tabs`, `Metric` e
     `CommandPalette`;
   - subpeças por `slotProps`, nos casos da lista "Subpeça sem as partes do
     pai";
   - `Parts` e `States` completos, cobrindo "`data-slot` fora de `Parts`",
     "`data-*` fora de `States`", "Sem `Parts` nem `States`" e "Sem
     `States`";
   - `data-slot` com o prefixo da raiz.
4. **Guarda**: um arquivo de contrato por peça e a checagem de cobertura.

## Fora de escopo

- `List`, `ListItem`, `NavList`, `Drawer` (só a parte de navegação),
  `BottomNav` e `AppShell.navItemProps`: E2.
- O desenho do `QueryState` e do `Empty` (moldura, classes separadas do
  conteúdo, `headingLevel`, subpeças em `query-state.tsx:158`, `:304-307`):
  E4. Aqui o `QueryState` entra só com `Parts`, `States` e a guarda.
- Montagem única (`DataTable`, `Pagination`), `headingLevel`, `description`
  fora de `<p>` e o tipo que segue o elemento em `Chip`, `Card`, `Drawer` e
  `Button`: E4.
- Densidade, altura por token e tempos no `KitDefaults` (E8). Tema e papéis
  tipográficos (E7). O campo de busca, e o header e o footer do
  `AutocompleteField` (E5).
- Estilo estrutural fixo do apêndice A (`stepper-parts.tsx:284`,
  `skeleton.tsx:336`, `file-field.tsx:240`…): entra só onde a parte nova o
  alcança por `classNames`. Valor fixo de geometria segue constante.
- `classNames` com função do estado em peça que não a tem. Fica fora porque
  mexeria no `classStateComponents`, um ponto de conflito entre as tasks.

## 1. `slotProps`: o contrato

```ts
// lib/customization.ts
/**
 * As props que uma peça repassa a cada subpeça do kit que ela desenha, par
 * do `slots`: `M` mapeia o nome da subpeça às props que a peça deixa trocar
 * (um `Pick` das props da subpeça). Subpeça ou prop fora do mapa não compila.
 *
 * @example
 * slotProps={{ confirmButton: { variant: "tonal" }, dialog: { size: "md" } }}
 */
export type SlotProps<M> = { [K in keyof M]?: Partial<M[K]> };

/**
 * Junta camadas de props de uma subpeça, da mais fraca para a mais forte:
 * o que a peça passa, os `KitDefaults` (de fora para dentro) e a instância.
 *
 * @example
 * <Pagination {...mergeSlotProps<PaginationProps>({ density: "compact" }, slotProps?.pagination)} page={page} />
 */
export function mergeSlotProps<P extends object>(
  ...layers: ReadonlyArray<Partial<P> | undefined>
): Partial<P>;
```

**Mescla**, chave a chave:

| Chave                                         | Regra                                                                                                            |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| valor (`variant`, `size`, `skeleton`, `empty`) | vence a camada mais forte que o define; `undefined` não conta, `null` conta                                       |
| `className`                                   | soma pelo `cn`, da mais fraca para a mais forte (no conflito, vence a mais forte)                                 |
| `classNames`                                  | parte a parte, soma pelo `cn`; a parte com função vira função que avalia cada camada com o estado (como o `resolveClassNames`) |
| `slots`                                       | parte a parte, vence a camada mais forte que define a parte (`null` conta)                                        |
| `on…` (função)                                | encadeadas: a camada mais forte primeiro, todas rodam                                                             |
| `style`                                       | raso, por propriedade, vence a mais forte                                                                        |
| `ref`                                         | composta: todas recebem o elemento                                                                               |

**Precedência** de uma subpeça dentro de uma peça (do que vence para o que
perde):

1. o `slotProps` da instância da peça;
2. o `slotProps` dos `KitDefaults` da peça (`DataTable: { slotProps: { pagination: … } }`);
3. o que a peça passa por dentro (o padrão interno);
4. os `KitDefaults` da chave da própria subpeça (`Pagination: …`);
5. o padrão da subpeça.

As classes somam em todos os níveis. O que a peça controla (`page`,
`onPageChange`, `query`, `children`) fica fora do `Pick` e não se troca.

**Convenção de nomes:**

- A chave é o nome da subpeça em lowerCamel (`pagination`, `actionMenu`,
  `chip`).
- Quando a peça desenha duas da mesma com papéis diferentes, a chave diz o
  papel (`confirmButton`, `cancelButton`, `primaryButton`).
- Cada peça exporta `<Nome>SlotProps` (a interface do mapa) e descreve cada
  chave no TSDoc.

**`KitDefaults`.** `slotProps` é chave de customização (`CustomizationKey`).
O `PickDefaults` da E2 já a inclui em toda chave cuja peça tenha a prop: as
tasks não editam o `kit-defaults.tsx`.

**Com caminho achatado que já existe.** O caminho antigo continua: as partes
da `NavList` na `Drawer` e as `classNames.cancel`/`confirm` da
`Confirmation`. Ele soma com o `slotProps` (`classNames.confirm` é o mesmo que
`slotProps.confirmButton.className`). Não se cria caminho achatado novo.

## 2. Texto de item

Todo `label` (e o `header` da `Column`) passa a `ReactNode` e ganha
`textValue?: string`. O texto sai do `textOf(label, textValue, "<Peça>")`,
interno, da E2, nos lugares que pedem texto:

| Peça                       | Onde o texto é preciso                                                          |
| -------------------------- | ------------------------------------------------------------------------------- |
| `ActionConfig`             | `aria-label` da ação só ícone, dica, `confirmLabel` padrão, busca da `CommandPalette` |
| `TabConfig`                | nome com contagem ("Itens, 12"), dica da aba com motivo                          |
| `BreadcrumbConfig`         | dica do `TruncatedText`, item no menu do `…`                                     |
| `ButtonToggleItem`, `ChipGroupItem` | nome e dica com `iconOnly`                                              |
| `FieldOption`              | texto do `Autocomplete` no campo, typeahead do `Select`, busca                   |
| `Column.header`            | seletor de ordem do cartão, pílula de filtro, nome do cabeçalho ordenável        |
| `Metric.label`             | nada além do nó (o link já leva o conteúdo)                                      |
| `CommandGroupConfig.label` | nada além do nó (cabeçalho do grupo)                                             |

Sem texto onde é preciso, `console.error` em dev, que diz qual `textValue`
falta, e o kit usa o padrão das `messages` (regra 5). `FieldOption.description`
também passa a `ReactNode`. O `normalizeOptions` copia `textValue` e aceita
`description` em nó.

## 3. `itemProps` e `rowProps`

```ts
/** Props do elemento interativo de um item: eventos, `data-*`, `aria-*`, `className`, `style`. */
export type ItemDomProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  [key: `data-${string}`]: string | undefined;
};

// Tabs
itemProps?: (tab: TabConfig, state: { active: boolean; disabled: boolean }) => ItemDomProps | undefined;
// Breadcrumbs
itemProps?: (item: BreadcrumbConfig, state: { index: number; current: boolean }) => ItemDomProps | undefined;
// ButtonToggle (no ChipGroup, o mesmo com `ChipGroupItem`)
itemProps?: (item: ButtonToggleItem, state: { pressed: boolean; disabled: boolean }) => ItemDomProps | undefined;
// ActionMenu, ActionBar, ContextMenu, CommandPalette
itemProps?: (action: ActionConfig, state: { disabled: boolean }) => ItemDomProps | undefined;
// DataTable: o `tr` na tabela e o cartão abaixo de `@2xl`
rowProps?: (item: R, state: { index: number; selected: boolean; expanded: boolean }) => ItemDomProps | undefined;
```

- **Onde vai:**
  - no elemento interativo do item: a aba, o link do nível, o botão do
    toggle, o item do menu, o botão da barra e o comando;
  - na `DataTable`, na linha: o nome segue o `rowClassName` que já existe, e
    "row" é a parte visual.
- **Mescla, igual à da Nav na E2:**
  - o kit vence nos atributos que ele mesmo põe (`role`, `aria-*` de estado,
    `tabIndex`, `data-*` dos `States`);
  - `className` e `style` somam;
  - os eventos se encadeiam: o do kit primeiro, depois o do app.
  - O `rowClassName` continua e soma com o `rowProps().className`.
- **Pelo `linkRenderer`.** No item que é link (aba com `href`, nível do
  `Breadcrumbs`, ação com `href`), as props chegam ao `linkRenderer`.

## 4. `renderItem` nas opções de campo

```ts
/** Estado de uma opção para o `renderItem`. */
export interface FieldOptionState {
  /** A opção está no valor do campo. */
  selected: boolean;
  /** Destaque do teclado ou do ponteiro (select e autocomplete; no radio e no checkbox, sempre `false`). */
  active: boolean;
  disabled: boolean;
}
/** Mantido: o estado do autocomplete é o mesmo, agora com `disabled`. */
export type AutocompleteItemState = FieldOptionState;

// na config de `select`, `radio` e `checkbox` (o `autocomplete` já tem):
renderItem?: (option: FieldOption, state: FieldOptionState) => ReactNode;
```

- **O que fica com o kit:**
  - o papel da opção, o teclado e a escolha;
  - no radio e no checkbox, o controle e o `<label>`.
- **O que o `renderItem` desenha:**
  - o conteúdo da opção (no select, dentro do item da lista);
  - no radio e no checkbox, o texto ao lado do controle.
- O padrão é o desenho de hoje. O `renderItem` devolve as peças do kit
  (`ListItem`, `Avatar`) ou nó livre.
- O `textValue` da opção segue no typeahead do `Select` e no texto do campo do
  `Autocomplete`.
- Os invólucros convencionais (`SelectField`, `RadioField`, `CheckboxField`)
  herdam a prop do tipo da config.

```tsx
// mínimo
<SelectField name="cliente" label="Cliente" options={clientes} optionLabel="nome" optionValue="id" />
// avançado
<SelectField
  name="cliente"
  label="Cliente"
  options={clientes}
  optionLabel="nome"
  optionValue="id"
  renderItem={(option, { selected }) => (
    <ListItem density="compact" media={<Avatar name={String(option.label)} size="sm" />}
      title={option.label} description={option.description} selected={selected} />
  )}
/>
```

## 5. `disabled` com motivo

`TabConfig.disabled`, `StepConfig.disabled` e `FieldOption.disabled` passam a
`boolean | string`. O texto é o motivo, no padrão do kit:

- **Aba e etapa.** Seguem focáveis e nas setas, com o mesmo mecanismo do item
  com motivo do `ButtonToggle`:
  - `reasonItemProps`, sem `aria-disabled`, porque o grupo do Base UI pularia
    o item;
  - a dica no `ReasonTooltip` (mouse, foco e toque);
  - a descrição "Indisponível: <motivo>" (`unavailableReason`);
  - a escolha recusada no `onValueChange`.
- **Opção de campo.** Desabilitada como hoje. O motivo aparece como a linha de
  apoio da opção (no lugar da `description`), legível e lido junto com o nome.
- `true` segue como hoje em todos.

## 6. `CommandPalette` e `destructive`

- O comando `destructive` ganha o tom de erro no ícone e no título (o mesmo
  par AA do item destrutivo do `ActionMenu`) e o ícone de alerta quando não
  tem ícone.
- Ele vai para o fim do grupo, como no menu, inclusive em "Recentes".
- A confirmação segue pelo `runAction`.
- O `label` do grupo passa a `ReactNode`.

## 7. Props nativas na raiz

```ts
export type DataTableProps<R> = DataTableOwnProps<R> &
  Omit<ComponentPropsWithRef<"div">, keyof DataTableOwnProps<R> | "children">;
export interface TabsProps extends Omit<ComponentPropsWithRef<"div">, keyof TabsOwnProps | "children"> { … }
export interface MetricProps extends Omit<ComponentPropsWithRef<"dl">, "children">, KitCommonProps { … }
/** A raiz é o quadro do diálogo (o `className` já vai nele); a `ref` também. */
export interface CommandPaletteProps extends Omit<ComponentPropsWithRef<"div">, keyof CommandPaletteOwnProps | "children"> { … }
```

O `Omit` pelas chaves próprias evita colisão com atributo nativo de mesmo
nome. O `defaultValue` das `Tabs` já existe no `HTMLAttributes`.

## 8. Subpeças por peça (`slotProps`)

| Peça                | Chave → subpeça (props aceitas)                                                                                                                     | Origem (apêndice A)                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `ActionBar`         | `primaryButton`, `button` → `Button` (`variant`, `color`, `rounded`, `className`, `classNames`); `overflowMenu` → `ActionMenu` (`rounded`, `className`, `classNames`) | `action-bar.tsx:312`, `:343`, `:357`; variantes fixas `:337-348`, `:381-398` |
| `Button`            | `tooltip` → `Tooltip` do motivo (`align`, `className`)                                                                                              | `button-parts.tsx:275`                                                               |
| `Card`              | `progress` → `Progress` (`size`, `color`, `className`, `classNames`)                                                                                | `card.tsx:806`                                                                       |
| `ChipGroup`         | `chip` → `Chip` (`variant`, `color`, `density`, `className`, `classNames`)                                                                         | `chip-group.tsx:33`, `:123-139`                                                      |
| `Markdown`          | `codeBlock` → `CodeBlock` (`theme`, `className`, `classNames`)                                                                                      | `markdown-elements.tsx:368-371`                                                      |
| `TruncatedText`     | `tooltip` → `Tooltip` (`align`, `className`)                                                                                                        | `truncated-text.tsx:161`                                                             |
| `DataTable`         | `pagination`, `actionMenu` (ações da linha), `bulkBar` (`ActionBar`), `statusChip`, `truncatedText`, `tableFilters`, `progress` (barra de atualização), `queryState` (`skeleton`, `slots`, `errorMessage`) | `data-table.tsx:684`, `:702`, `:719`; `table-parts.tsx:87`, `:253`, `:285`; `table-view.tsx:307`; `columns.tsx:192`, `:211` |
| `TableFilters`      | `dialog` (painel no celular), `card`                                                                                                                | `table-filters-panel.tsx:113`; `table-filters.tsx:410`, `:584`                       |
| `Confirmation`      | `dialog` (`size`, `mobile`, `className`, `classNames`), `confirmButton`, `cancelButton` (`variant`, `color`, `className`), `alert`                   | `confirmation.tsx:210`, `:236`; variantes fixas `:214-224`                           |
| `FormBuilder`/`FormGrid` | `card` (a seção)                                                                                                                               | `form-grid.tsx:96-101`, `:168-173`                                                   |
| `FormBuilder`       | `saveErrorAlert`, `loadErrorAlert` → `Alert` (`variant`, `density`, `className`, `classNames`)                                                       | `form-body.tsx:89`; `form-loading.tsx:82`                                            |
| `FormDialog`        | `dialog`, `stepper`                                                                                                                                 | `form-dialog.tsx:319`                                                                |
| `AutocompleteField` | `listItem` (opção padrão), `chip` (valores do múltiplo)                                                                                             | `autocomplete-field.tsx:77-85`, `:434`                                               |
| Campos com moldura  | `popover` (o da ajuda), na config do campo                                                                                                          | `field-frame.tsx:340`                                                                |
| `CommandPalette`    | `listItem` (`density`, `classNames`)                                                                                                                | `command-palette.tsx:260`, `:440-462`                                                |
| `Page`              | `actionBar` → `ActionBar` do cabeçalho (`variant`, `overflowBelow`, `className`, `classNames`)                                                       | `page-header.tsx:76`                                                                 |

A tabela é o alvo de cada task. Um `Pick` maior só entra quando a prop não
conflita com o que a peça controla.

Exemplo avançado:

```tsx
<Confirmation
  title="Cancelar o pedido?"
  confirmLabel="Cancelar pedido"
  destructive
  onConfirm={cancelOrder}
  slotProps={{ confirmButton: { variant: "tonal" }, dialog: { size: "md" } }}
/>
<DataTable
  items={orders}
  columns={orderColumns}
  data-testid="orders"
  rowProps={(order) => ({ onPointerEnter: () => prefetchOrder(order.id) })}
  slotProps={{ pagination: { layout: "compact" } }}
/>
```

## 9. `Parts`, `States` e `data-slot`

- **Convenção** (a mesma da guarda):
  - a raiz tem `data-slot="<raiz>"`;
  - toda parte visível tem `data-slot="<raiz>-<parte em kebab>"`;
  - moldura interna leva o mesmo prefixo e entra em `internalSlots` com o
    porquê.
  - `data-slot` segue interno: o público é o `classNames`.
- **Para cada ocorrência do apêndice A:**
  - "`data-slot` fora de `Parts`": vira parte (com classe por `classNames`)
    quando é visível e alguém pode querer ajustá-la (o indicador das `Tabs`,
    `tabs.tsx:272`; o ícone da `Metric`, `metric.tsx:263`; o fim do item do
    `Breadcrumbs`, `breadcrumbs.tsx:194`, `:251`). Senão, vai para
    `internalSlots`.
  - "`data-*` fora de `States`": entra em `<nome>States` com o `when`, ou em
    `internalAttrs` quando é chave interna. Os casos: `data-location` e
    `data-mode` da `Drawer`, `data-variant` e `data-color` em `Button`,
    `Chip`, `ButtonToggle`, `ActionBar` e `Card`, os da moldura dos campos,
    `row-card` e `row-radio`.
- **Peças sem `States`** (lista do apêndice): ganham `<nome>States` com os
  `data-*` que emitem. A que não emite nenhum não exporta lista vazia; a
  guarda confere que nada sai.
- **`Row`, `Col`, `Container` e `Stack`** (sem partes): entram na guarda só
  pela raiz (props nativas e nenhum `data-slot` ou `data-*` fora do contrato),
  sem exportar `Parts` vazio. **`FormDialog`** ganha `formDialogParts`, com as
  partes que já repassa ao `Dialog` e ao `FormBuilder`.
- **`data-slot` renomeado** para seguir o prefixo. Exemplos:
  `kit-code-block` passa a `code-block`, `command-item` a
  `command-palette-item` e `breadcrumb-separator` a `breadcrumbs-separator`.
  A lista final sai da guarda e vai no changeset. O CSS interno do kit que
  usa o seletor antigo muda junto.

## 10. A guarda em todas as peças

- Cada task cria o `<arquivo>.contract.test.tsx` de cada peça dela, com o
  `describePieceContract` da E2.
  - A fixture é mínima e rica (os estados à vista).
  - O `extra` cobre os estados que não convivem (carregando, vazio).
  - A peça em portal (`Dialog`, `Popover`, `Tooltip`, `Toast`, menus,
    `CommandPalette`) abre na fixture (`defaultOpen`) e passa `root`.
- **Cobertura** (task final): `src/piece-contract-coverage.test.ts` falha se
  uma peça não tem contrato.
  - As peças são toda exportação `*Parts` da raiz (`./index`), mais `Row`,
    `Col`, `Container` e `Stack`.
  - Os contratos são os arquivos `import.meta.glob("./components/**/*.contract.test.tsx")`.
  - O mapa peça → arquivo é por kebab (`navListParts` → `nav-list`). As
    exceções ficam num mapa explícito no teste (`fieldParts` →
    `field-frame`; `Col` e `Container` → `row`).
  - Fica no projeto `unit`, em jsdom, e só lê nomes de arquivo, sem render.

## 11. Conteúdo e layout inteiros trocáveis (decisão do dono, 2026-12-09)

Revisando a E3, o dono pediu que três lacunas de customização entrem nesta
entrega, no padrão das bibliotecas de UI maduras: estilo por coluna, toast
com layout próprio e cabeçalho da página inteiro trocável. A regra que as
une: quem troca o desenho mantém o comportamento do kit (ordem, posição,
tempo, fixar no topo, acessibilidade), sem fork.

Toda task desta entrega faz a mesma passada nas peças que toca, para cada
parte visível: dá para mudar uma instância só (prop no item ou na coluna)?
Todas de uma vez (slot ou `KitDefaults`)? Acrescentar conteúdo (ícone, dica,
selo) sem perder o comportamento? Trocar o desenho inteiro mantendo o
comportamento (slot com `renderDefault`)? Só os casos úteis e frequentes:
nada de prop por detalhe. Lacuna achada entra na task ou vira apontamento na
revisão.

### 11.1 `DataTable`: estilo por coluna

```ts
// Column (columns.tsx)
/** Classes do cabeçalho desta coluna (o `th` e o rótulo do cartão). Soma ao `classNames.headerCell`. */
headerClassName?: string;
/**
 * Classes das células desta coluna. Função para variar por linha
 * (`(row) => row.overdue ? "text-danger" : undefined`). Soma ao
 * `classNames.cell`.
 */
cellClassName?: string | ((row: R) => string | undefined);
```

```ts
// Column (columns.tsx)
/**
 * Ajuda da coluna: um ícone de "?" ao lado do cabeçalho, com o texto num
 * tooltip (abre no foco e no toque). No cartão do celular, ao lado do rótulo.
 */
hint?: ReactNode;

// DataTableProps.slots (data-table.tsx)
/**
 * Desenho de todo cabeçalho de coluna. Recebe o conteúdo padrão (`children`:
 * só o `header`) e a coluna; o botão de ordenar e o indicador de ordem seguem
 * do kit em volta. A `hint` fica do kit, ao lado do slot e fora do botão de
 * ordenar, para não aninhar botão em botão. Aceita padrão pelo `KitDefaults.DataTable`.
 *
 * @example
 * slots={{ headerCell: ({ column, children }) => <>{icons[column.id]}{children}</> }}
 */
headerCell: { column: Column<R>; children: ReactNode; sorted: false | "asc" | "desc" };
```

Casos de uso cobertos:

| Quero                                         | Como                                                      |
| --------------------------------------------- | --------------------------------------------------------- |
| Ícone ou selo num cabeçalho                   | `header` em nó, na coluna                                 |
| Ícone em todos os cabeçalhos                  | `slots.headerCell` (ou o mesmo no `KitDefaults`)          |
| "?" com explicação num cabeçalho              | `hint` na coluna                                          |
| Tooltip próprio, outro desenho de ajuda       | `header` em nó com o `Tooltip` do kit, ou `slots.headerCell` |
| Estilo de um cabeçalho / de uma coluna        | `headerClassName` / `cellClassName`                       |
| Estilo de todos                               | `classNames.headerCell` / `classNames.cell`               |

- O conteúdo do cabeçalho já vira nó (`header` em `ReactNode` com
  `textValue`, §2); o botão de ordenar segue do kit, em volta do nó.
- O estilo de todos os cabeçalhos segue no `classNames.headerCell` e, para o
  app inteiro, no `KitDefaults.DataTable`.
- No cartão do celular, o `headerClassName` vale para o rótulo do campo e o
  `cellClassName` para o valor.

### 11.2 `toast.custom`: layout próprio com o motor do kit

```ts
// ToastApi (toast.tsx)
/**
 * Toast com o conteúdo todo do app. O kit cuida da posição, do tempo, da
 * pilha, do gesto de arrastar, do anúncio ao leitor de tela e do `onClose`;
 * o app desenha o cartão. `close()` fecha este toast.
 *
 * @example
 * toast.custom(({ close }) => <ReceiptCard onOpen={close} />, { duration: 8000 })
 */
custom: (
  render: (api: { id: ToastId; close: () => void }) => ReactNode,
  options?: Omit<ToastOptions, "description" | "action" | "icon" | "classNames">,
) => ToastId;
```

- O conteúdo entra sem o cartão do kit (sem fundo, borda nem ícone). O
  `className` das opções vai ao invólucro do sonner, para largura e posição.
- O anúncio usa o texto do conteúdo; com `title` nas opções (texto), o kit
  anuncia o `title` em vez dele.
- `dismissible: false` tira o gesto de arrastar, como nos outros tons.
- Mesmo `id` substitui o toast na tela, como nos outros tons.

### 11.3 `Page`: cabeçalho inteiro por slot

```ts
// PageProps.slots (page.tsx)
header: {
  /** O cabeçalho padrão do kit, para envolver ou reaproveitar. */
  renderDefault: () => ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  breadcrumbs?: ReactNode;
  /** As ações já resolvidas (barra do kit). */
  renderActions: () => ReactNode;
  /** Se o cabeçalho está preso no topo agora (com `stickyHeader`). */
  stuck: boolean;
};
```

- O slot troca o conteúdo do cabeçalho inteiro. O kit mantém o invólucro:
  fixar no topo (`stickyHeader`), medida da altura (`--page-header-height`),
  lugar da `saveBar` e a sangria até as calhas (`--page-gutter`).
- O slot vale mesmo sem `title`: `slots.header` sozinho já monta o
  cabeçalho.
- Os slots `title`, `description` e `actions` continuam para trocar uma
  parte só.
- Aceita padrão pelo `KitDefaults.Page`, como os outros slots.

### 11.4 `List`: fim da rolagem infinita (vindo da revisão final da E3)

```ts
// ListProps (list.tsx)
/**
 * O rolador da lista quando não é o `main` da casca nem a tela (painel com
 * rolagem, corpo de um `Dialog`): com ele, a carga antecipa meia altura do
 * rolador. Sem ele, num rolador próprio a lista carrega quando o fim aparece.
 */
scrollRoot?: Element | null;
// slotProps.end: props da área do fim; slots.end: { renderDefault, loadingMore,
// error, retry, hasMore } — troca o fim inteiro (ex.: botão "Carregar mais"
// no lugar da carga automática, esqueleto próprio), mantendo o anúncio e o foco.
```

### Testes (11)

- `DataTable`: `headerClassName` no `th` e no rótulo do cartão;
  `cellClassName` em função da linha; `hint` abre o tooltip no foco;
  `slots.headerCell` envolve todo cabeçalho e o botão de ordenar segue
  funcionando.
- `toast.custom`: o conteúdo aparece sem o cartão do kit; `close()` fecha e
  chama o `onClose` com `"dismiss"`; mesmo `id` substitui.
- `Page`: `slots.header` sem `title` monta o cabeçalho; com `stickyHeader`
  segue preso e mede a altura; `renderDefault` devolve o padrão.
- `List`: `scrollRoot` vira o `root` do `useInView`; `slots.end` troca o fim
  e o `retry` chama o `onEndReached`.

## Mudanças de tipo potencialmente quebrantes

| Mudança                                                                                         | Quem quebra                                                          | Como fica compatível                                                                                                  |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `label: string` passa a `ReactNode` (oito tipos da §2) e `Column.header` também                 | código do app que **lê** o campo como `string` (`.toUpperCase()`, passar a API de texto) | quem só escreve não muda; para ler, `textValue ?? (typeof label === "string" ? label : "")` (receita no guia)        |
| `disabled: boolean` passa a `boolean \| string` (`TabConfig`, `StepConfig`, `FieldOption`)        | quem lê e repassa a atributo nativo booleano                         | `Boolean(x.disabled)`                                                                                                 |
| `FieldOption.description: string` passa a `ReactNode`                                           | quem lê como texto                                                   | idem ao `label`                                                                                                       |
| `AutocompleteItemState` passa a alias de `FieldOptionState` (ganha `disabled`)                   | ninguém (aditivo)                                                    | o nome antigo continua                                                                                                 |
| Raiz com props nativas (`DataTable`, `Tabs`, `Metric`, `CommandPalette`)                        | ninguém: `Omit` das chaves próprias                                   | aditivo                                                                                                               |
| `data-slot` renomeados                                                                          | CSS ou teste do app com `[data-slot=…]` (não era contrato)             | trocar por `classNames` ou `data-testid`; lista no changeset                                                          |
| `CommandPalette`: destrutivo no fim do grupo                                                    | quem conta com a ordem de antes                                       | anunciado no changeset                                                                                                |
| `ChipGroup`, `Confirmation`, `ActionBar`: `slotProps`                                            | ninguém                                                              | `classNames.confirm`/`cancel` continuam e somam                                                                       |

Tudo entra como minor (pacote em 0.x), com a seção "Tipos alargados" no
changeset.

## Comportamento

- **Teclado.**
  - A aba e a etapa com motivo seguem nas setas e focáveis. Enter e Espaço
    nelas não trocam e abrem a dica.
  - A opção desabilitada segue fora da escolha, como hoje.
  - O `itemProps` não muda o foco: o kit vence o `tabIndex`.
- **ARIA.**
  - O nome acessível vem do `textValue` quando o rótulo é nó.
  - O motivo é a descrição ("Indisponível: <motivo>") na aba e na etapa, e
    texto visível na opção.
  - O comando destrutivo mantém o papel de opção. O tom não é o único sinal:
    há o ícone de alerta e o texto do verbo.
- **Responsivo.**
  - O `rowProps` vale na tabela e no cartão (`@2xl`).
  - O `slotProps.pagination` segue as regras da `Pagination` por largura.
  - Nada muda de lugar nesta entrega.

## Decisões em aberto

1. **`mergeSlotProps` público** em `lib/customization`, como `renderSlot` e
   `resolvePartClass`. Recomendação: sim. Serve a quem monta peça própria com
   subpeças do kit, e a regra 11 pede o mecanismo útil como ferramenta.
2. **Ordem dos eventos** no `slotProps` (a instância primeiro) e no
   `itemProps` (o kit primeiro). Recomendação: manter as duas.
   - No `slotProps`, a instância é a camada mais específica, como no
     `mergeProps` do Base UI.
   - No `itemProps`, o kit precisa agir antes (o `preventDefault` do
     desabilitado), e o app vê o resultado.
3. **`renderItem` com peças compostas nas `Tabs`, nos `Breadcrumbs` e nos
   menus** (decisão 1 do dono). Recomendação: adiar. O `slots.tab` das
   `Tabs`, o `slots.separator` dos `Breadcrumbs` e o `itemProps` cobrem os
   casos do relatório. A peça composta entra quando um caso real pedir.
4. **`ChipAppearance.label` e `FilterFieldConfig.label`** (fora da lista da
   E3b, no apêndice C). Recomendação: continuam `string`. São texto de pílula
   e nome do botão que remove o filtro, e nó ali só pediria `textValue` sem
   ganho.
5. **`Metric.label` em `ReactNode`**, que está na E3b e na E6.
   Recomendação: aqui. A E6 fica só com o plural.
6. **Objeto original da API no `renderItem` das opções** (`FieldOption.item`,
   preenchido pelo `normalizeOptions` quando há `optionLabel`/`optionValue`).
   Recomendação: entra. Sem ele, o `renderItem` não chega ao avatar ou ao
   dado do objeto.
7. **A guarda exigir o inverso** (toda parte de `Parts` aparece com
   `data-slot` na fixture). Recomendação: não agora. A parte que depende de
   prop rara deixaria a fixture artificial. Fica como opção (`absentParts`) se
   o uso pedir.
8. **Renomear `data-slot` para o prefixo da raiz.** Isso quebra seletores de
   app, que não eram contrato. Recomendação: renomear e listar no changeset. O
   app do relatório já migra para `classNames` nesta leva.

## Testes

Só unitário onde há lógica nova, mais a guarda. Tudo em jsdom, pelo
`make check:fast PATHS=…` de cada task.

- **Guarda**: um `*.contract.test.tsx` por peça, e o
  `piece-contract-coverage.test.ts` na task final.
- **Lógica nova:**
  - `normalizeOptions` com `textValue`, `description` em nó e `item`
    (`field-options.test.ts`);
  - aba com motivo: não troca no clique nem no Enter, é descrita pelo motivo,
    e o `onValueChange` não é chamado (`tabs.test.tsx`);
  - etapa com motivo, idem (`stepper.test.tsx`);
  - `renderItem` do select, do radio e do checkbox: o nó aparece, a escolha
    pelo teclado e pelo clique segue funcionando, e o `state.selected` é
    verdadeiro só na escolhida (um teste por campo, nos arquivos de teste dos
    campos);
  - comando destrutivo no fim do grupo, e a busca acha pelo `textValue`
    quando o rótulo é nó (`command-palette.test.tsx`);
  - `rowProps` chega ao `tr` e ao cartão (`data-table.test.tsx` ou o teste
    de linha que já existe);
  - rótulo em nó sem `textValue` onde é preciso gera `console.error` (um
    teste, na ação só ícone da `ActionBar`).
- Sem teste de que a classe do `slotProps` chega à subpeça, peça por peça:
  isso é marcação, e a regra da mescla tem teste na E2. Sem story nova e sem
  e2e.

## Documentação mínima

- **TSDoc** de toda prop nova (`textValue`, `itemProps`, `rowProps`,
  `renderItem`, `slotProps` e o `<Nome>SlotProps` de cada peça), com o
  `@example` mínimo. O avançado vai onde a peça tem caso novo:
  `Confirmation`, `DataTable` e `SelectField`.
- **Página do componente, só no essencial** (as props novas na tabela e, nas
  três peças acima, um exemplo). Cada task edita a página das próprias peças
  em `apps/docs/content/pt-BR/componentes/*.doc.tsx`.
- Guia do consumidor (`packages/reactify/AGENTS.md`):
  - uma seção curta "Subpeças: `slotProps`", com a precedência e a convenção;
  - uma linha sobre `data-slot` ser interno;
  - o resto sai das páginas pelo `make docs:agent-guide`, na task final.

## Tasks

As tasks T2 a T15 têm arquivos disjuntos e rodam em paralelo. Pré-requisitos:
a E2 mesclada (infra) e a T1, que mexe num tipo lido por várias peças. A T16
fecha.

O `kit-defaults.tsx` não entra em nenhuma task: o `PickDefaults` da E2 pega o
`slotProps` sozinho. Só o `parts.ts` do site entra na T8, por causa de
`formDialogParts`.

1. **T1. Ações** (sequencial).
   - `actions/action-menu/action-config.ts`: `label` em nó e `textValue`;
   - `action-menu.tsx`, `action-menu-items.tsx` e `run-action.ts`;
   - `actions/action-bar/action-bar.tsx` e `action-button.tsx`;
   - `actions/context-menu/context-menu.tsx`;
   - `actions/button/button.tsx` e `button-parts.tsx`: `slotProps.tooltip` e
     os `States`;
   - nos leitores de fora, só a linha que lê o `label` como texto, pelo
     `textOf`: `navigation/command-palette/command-palette.tsx` e
     `feedback/toast/toast.tsx`;
   - `itemProps` nas três peças de ação e `slotProps` da `ActionBar`;
   - contratos: `action-menu`, `action-bar`, `context-menu` e `button`;
   - páginas: `action-bar.doc.tsx`, `action-menu.doc.tsx`,
     `context-menu.doc.tsx` e `button.doc.tsx`.
2. **T2. Tabs.**
   - `navigation/tabs/*`: `label` em nó e `textValue`, `disabled` com motivo,
     `itemProps`, props nativas e o indicador como parte (`:272`);
   - contrato e `tabs.doc.tsx`.
3. **T3. Breadcrumbs.**
   - `navigation/breadcrumbs/*`: `label` em nó e `textValue`, `itemProps`,
     partes (`:194`, `:251`) e `States`;
   - contrato e `breadcrumbs.doc.tsx`.
4. **T4. Stepper.**
   - `navigation/stepper/*` (`stepper.tsx`, `stepper-parts.tsx`,
     `stepper-wizard.tsx`): `disabled` com motivo, partes e internos
     (`stepper.tsx:521`, `:584`; `stepper-parts.tsx:39`, `:134`, `:136`,
     `:175`, `:181`; `stepper-wizard.tsx:245`, `:254`) e `States`;
   - contrato e `stepper.doc.tsx`.
5. **T5. CommandPalette.**
   - `navigation/command-palette/*`: `destructive`, o `label` do grupo em nó,
     a busca pelo `textValue`, props nativas, `itemProps`,
     `slotProps.listItem` e `States`;
   - contrato e `command-palette.doc.tsx`.
6. **T6. Chip, ChipGroup e ButtonToggle.**
   - `content/chip/chip.tsx` e `chip-group.tsx`;
   - `actions/button-toggle/button-toggle.tsx`;
   - `label` em nó e `textValue`, `itemProps`, `slotProps.chip`, e
     `data-variant` e `data-color` nos `States`;
   - contratos e as três páginas.
7. **T7. Campos.**
   - `form/field-types.ts`, `form/field-options.ts`;
   - `form/fields/*`: `select`, `radio`, `checkbox`, `autocomplete`,
     `field-frame`, `file-field` e os demais só nos `States`;
   - `FieldOption` (`label`, `textValue`, `description`, `disabled` com
     motivo, `item`), `renderItem`, `FieldOptionState`,
     `slotProps.listItem`/`chip` do `AutocompleteField`, `slotProps.popover`
     da moldura, partes e `States` (`field-frame.tsx:192`, `:216`, `:223`,
     `:235`, `:248`, `:252`, `:528`; `file-field.tsx:536`, `:542`);
   - contratos de cada campo;
   - páginas: `campos-de-escolha.doc.tsx`, `campos-de-texto.doc.tsx`,
     `campos-de-arquivo.doc.tsx` e `campos-de-data.doc.tsx`.
   - É a maior task: se o revisor pedir, divide-se em duas sequenciais
     (opções e depois moldura), porque as duas mexem no `field-types.ts`.
8. **T8. Formulário.**
   - `form/form-builder.tsx`, `form-grid.tsx`, `form-body.tsx`,
     `form-loading.tsx`, `form-dialog.tsx`, `form-repeat.tsx` e
     `form-sections-view.tsx`: `slotProps` (`card`, os `Alert`, `dialog`,
     `stepper`), `formDialogParts`, partes (`form-repeat.tsx:284`,
     `form-grid.tsx:151`) e `States`;
   - `apps/docs/app/api/parts.ts` (`formDialogParts`);
   - contratos, `form-builder.doc.tsx` e `form-dialog.doc.tsx`.
9. **T9. DataTable.**
   - `data/data-table/*` (`data-table.tsx`, `columns.tsx`, `table-parts.tsx`,
     `row-card.tsx`, `table-view.tsx`, `row-radio.tsx`):
     - `header` em nó e `textValue`, `rowProps`, props nativas e `slotProps`
       (§8);
     - `headerClassName`, `cellClassName` e `hint` na coluna e
       `slots.headerCell` (§11.1);
     - `data/list/*`: `scrollRoot`, `slotProps.end` e `slots.end` (§11.4);
     - partes e internos (`table-parts.tsx:64`, `:330`; `row-card.tsx:89`,
       `:117`) e `States` (`row-card.tsx:449`, `:451`; `row-radio.tsx:38`);
   - contrato e `data-table.doc.tsx`.
10. **T10. TableFilters.**
    - `data/table-filters.tsx` e `table-filters-panel.tsx`: `slotProps`
      (`dialog`, `card`) e `States`;
    - contrato e `table-filters.doc.tsx`.
11. **T11. Metric.**
    - `data/metric/*`: `label` em nó e `textValue`, props nativas no `dl`, o
      ícone como parte (`:263`) e `States`;
    - contrato e `metric.doc.tsx`.
12. **T12. Sobreposições.**
    - `overlay/dialog/*` (`dialog.tsx`, `dialog-internals.tsx`,
      `confirmation.tsx`), `overlay/popover/*` e `overlay/tooltip/*`;
    - `States` (`dialog.tsx:520`, `:588`; `dialog-internals.tsx:83`) e
      `slotProps` da `Confirmation`;
    - contratos, `dialog.doc.tsx`, `popover.doc.tsx` e `tooltip.doc.tsx`.
13. **T13. Conteúdo.**
    - `content/card/*`, `content/code-block/*`, `content/markdown/*` e
      `content/truncated-text/*`;
    - `slotProps` (`progress`, `codeBlock`, `tooltip`), partes e internos
      (`code-block.tsx:118-126`, `markdown-elements.tsx:400-401`) e `States`
      (`card.tsx:715`);
    - contratos e as páginas.
14. **T14. Feedback.**
    - `feedback/alert`, `toast`, `progress`, `save-bar`, `skeleton` e
      `query-state`;
    - só `Parts`, `States` e internos (`query-state.tsx:155`, `:169`, `:323`,
      `:340`, `:382`);
    - `toast.custom` (§11.2), com teste;
    - contratos e as páginas.
15. **T15. Casca.**
    - `shell/app-bar`, `app-shell`, `page` (`page.tsx:236`; `page-header.tsx`
      com `slotProps.actionBar` e o `slots.header` da §11.3, com teste), `split-layout`, `row` (`Row`, `Col`,
      `Container`), `stack` e `drawer` (`States` de `data-location` e
      `data-mode`, `drawer.tsx:422`, `:433`, `:478`, `:659`), mais
      `navigation/pagination/*` (só `Parts` e `States`; a montagem única é
      da E4);
    - contratos e as páginas.
16. **T16. Fechamento** (sequencial).
    - `src/piece-contract-coverage.test.ts`;
    - seção "Subpeças: `slotProps`" e a linha do `data-slot` no
      `packages/reactify/AGENTS.md`;
    - `make docs:agent-guide`;
    - `.changeset/e3b-contrato-das-pecas.md`.

## Changeset previsto

`@geminexus/reactify`: **minor**. Texto, em resumo:

- `slotProps` nas peças com subpeça (tabela da §8), com a precedência
  instância > `KitDefaults` > padrão da peça.
- Rótulo em `ReactNode` com `textValue` em ações, abas, trilha, toggles,
  `ChipGroup`, opções de campo, grupos da paleta, `Metric` e cabeçalho de
  coluna.
- `itemProps` em abas, trilha, toggles, `ChipGroup` e ações; `rowProps` na
  `DataTable`.
- `renderItem` em `select`, `radio` e `checkbox` (`FieldOptionState`; o
  `AutocompleteItemState` continua como alias).
- `disabled` com motivo nas abas, nas etapas e nas opções.
- A `CommandPalette` desenha o comando destrutivo no tom de erro e no fim do
  grupo.
- Props nativas e `ref` na raiz de `DataTable`, `Tabs`, `Metric` e
  `CommandPalette`.
- `Parts` e `States` completos.
- **Tipos alargados** (a tabela "Mudanças de tipo") e **`data-slot` interno**,
  com a lista dos renomeados: para ajustar uma parte, use `classNames`.
