# TableFilters

Filtros de uma lista num cartão próprio (o `Card` do kit), com os campos do
kit e as pílulas (`Chip` com fechar) do que está aplicado. Cada pílula
remove o seu filtro; "Limpar filtros" remove todos. Campo de texto guarda um
rascunho local e só aplica depois da pausa. A grade dos campos segue o
contêiner (`fieldColumns`): uma coluna, duas a partir de 640px e quatro a
partir de 768px de contêiner.

Os filtros aplicados ficam no app (`values` + `onChange`) ou aqui dentro
(`defaultValues`, com `onChange` só para saber).

Com menos de 480px de contêiner (`collapse`, medido na área de dentro do
cartão, não na tela), os campos vão para um
painel: a barra mostra os campos `inline` e o botão "Filtros", com o
contador dos filtros do painel aplicados; o botão abre um Dialog (bottom
sheet no celular) cujos campos editam um rascunho, sem aplicar nada até
"Aplicar" (ver `TableFiltersPanel`). As pílulas continuam sob a barra, e
remover uma aplica na hora.

Dentro de um `Card` (a tabela num cartão) os filtros não abrem outro
quadro: viram uma faixa separada do que vem abaixo por um fio, sem fundo,
raio nem sombra próprios.

O cartão dos filtros é um `Card`: sem `variant` e `density`, valem os
padrões do `Card` (`KitProvider` e `KitDefaults`, chave `Card`; a `global`
só alcança a densidade).

Partes (`tableFiltersParts`): `field`, `chips`, `chip`, `clear`, `toolbar`,
`button`, `counter` e `panel`; a raiz segue no `className`, e as props
nativas vão para ela. As subpeças (`card`, `dialog`) se ajustam por
`slotProps` (`TableFiltersSlotProps`). `collapse`,
`fieldColumns`, `slots`, `slotProps`, `className` e `classNames` aceitam padrão pelo
`KitProvider` e pelo `KitDefaults` (chave `TableFilters`, que também vale
para os filtros dentro da `DataTable`); as classes somam às da instância.
`classNames.chip` vence o `className` dos padrões do `Chip`.

```tsx
import { TableFilters } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `fields` (obrigatória) | `readonly FilterFieldConfig<V>[]` | — | Os mesmos campos do `FormBuilder`; o `name` é a chave do filtro. |
| `values` | `Partial<V>` | — | Filtros aplicados (controlado, com `onChange`): cada chave preenchida vira uma pílula. Sem ele, os filtros ficam aqui dentro (`defaultValues`). |
| `defaultValues` | `Partial<V>` | — | Filtros iniciais sem controlar. Mudar depois de montar não tem efeito. |
| `showClearAll` | `boolean` | `true` | Mostra "Limpar filtros" ao lado das pílulas. A `DataTable` desliga quando o vazio por filtro já oferece o mesmo botão. |
| `variant` | `CardVariant` | — | Superfície do cartão próprio dos filtros (`outlined`, o padrão, `flat` ou `tonal`). Dentro de um `Card` não há cartão próprio: ignorada. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Espaçamento interno do cartão próprio; dentro de um `Card`, ignorado. Aceita valor por breakpoint, como o do `Card` (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `collapse` | `KitBreakpoint \| number \| "always" \| false` | — | Quando os campos vão para um painel (o botão "Filtros" abre um Dialog, bottom sheet no celular), pela largura do **contêiner** dos filtros (a área de dentro do cartão, não a tela): abaixo de um número de px (`480`, o padrão), abaixo de um breakpoint do kit (`"md"`: 48rem de contêiner), sempre (`"always"`) ou nunca (`false`). Os campos `inline` ficam na barra, à vista. Antes da primeira medida (servidor, primeira pintura), vale a grade. |
| `fieldColumns` (aceita breakpoint) | `Responsive<1 \| 2 \| 3 \| 4>` | `{ base: 1, sm: 2, md: 4 }` | Colunas da grade por largura do **contêiner** dos filtros, nos breakpoints do kit (sm 640px, md 768px, lg 1024px, xl 1280px). Padrão: `{ base: 1, sm: 2, md: 4 }` (uma coluna, duas a partir de 640px e quatro a partir de 768px de contêiner). Sempre da largura dos filtros, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o padrão em vigor pela largura dos filtros, com os degraus presos à tela (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante. |
| `slots` | `Slots<{ button: TableFiltersPanelVars; panel: TableFiltersPanelVars; }>` | — | Conteúdo do modo painel: `button` (o que vai dentro do botão "Filtros"; o kit mantém o botão e o `aria-haspopup`; o nome acessível vem do conteúdo do slot) e `panel` (o corpo do Dialog; `renderDefault` desenha os campos empilhados; o kit mantém o título e as ações). Os dois recebem `count`, os filtros do painel aplicados. |
| `slotProps` | `SlotProps<TableFiltersSlotProps>` | — | Props das subpeças do kit (`TableFiltersSlotProps`): `card` (o cartão próprio), `dialog` (o painel), `chip` (as pílulas) e `clearButton`. Somam às da peça e vencem os padrões. |
| `className` | `string` | — | Classes da raiz: o cartão, ou a faixa dentro de um `Card` (margem, largura). As props nativas (`ref`, `id`, `data-*`, eventos) também vão para ela. |
| `classNames` | `ClassNames<TableFiltersPart>` | — | Classes por parte (`tableFiltersParts`): `field` (a casa de cada campo na grade e na barra), `chips` (a lista das pílulas aplicadas), `chip` (cada pílula), `clear` (o botão "Limpar filtros") e, no modo painel, `toolbar` (a barra com os campos `inline` e o botão), `button` (o botão "Filtros"), `counter` (o contador no botão) e `panel` (os campos empilhados no Dialog). A parte que não aparece não recebe classe. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onChange` | `(values: Partial<V>) => void` | Recebe os filtros inteiros, sem as chaves vazias, a cada troca. |

## Slots

- `slots.button`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableFiltersPanelVars>`
- `slots.panel`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableFiltersPanelVars>`

## Partes

- `className`
  - `data-collapsed`: Os campos estão no painel (`collapse` em vigor): a barra mostra só os campos `inline` e o botão Filtros. Antes da medida e no servidor, vale a grade.
- `classNames.field`
- `classNames.chips`
- `classNames.chip`
- `classNames.clear`
- `classNames.toolbar`
- `classNames.button`
- `classNames.counter`
- `classNames.panel`

Tipos do kit citados: [CardVariant](https://geminexus.github.io/Reactify/api/tipos/CardVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FilterFieldConfig](https://geminexus.github.io/Reactify/api/tipos/FilterFieldConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TableFiltersPanelVars](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPanelVars.md), [TableFiltersPart](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPart.md), [TableFiltersSlotProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersSlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/TableFilters.json](https://geminexus.github.io/Reactify/api/TableFilters.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
