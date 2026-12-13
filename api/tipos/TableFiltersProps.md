# TableFiltersProps

```tsx
import type { TableFiltersProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TableFiltersProps<V extends FieldValues>
  extends
    Omit<ComponentProps<"div">, "className" | "children" | "onChange" | "defaultValue">,
    KitCommonProps {
  /** Os mesmos campos do `FormBuilder`; o `name` é a chave do filtro. */
  fields: readonly FilterFieldConfig<V>[];
  /**
   * Filtros aplicados (controlado, com `onChange`): cada chave preenchida vira
   * uma pílula. Sem ele, os filtros ficam aqui dentro (`defaultValues`).
   */
  values?: Partial<V>;
  /** Filtros iniciais sem controlar. Mudar depois de montar não tem efeito. */
  defaultValues?: Partial<V>;
  /** Recebe os filtros inteiros, sem as chaves vazias, a cada troca. */
  onChange?: (values: Partial<V>) => void;
  /**
   * Mostra "Limpar filtros" ao lado das pílulas. A `DataTable` desliga quando
   * o vazio por filtro já oferece o mesmo botão.
   */
  showClearAll?: boolean;
  /**
   * Superfície do cartão próprio dos filtros (`outlined`, o padrão, `flat` ou
   * `tonal`). Dentro de um `Card` não há cartão próprio: ignorada.
   */
  variant?: CardProps["variant"];
  /**
   * Espaçamento interno do cartão próprio; dentro de um `Card`, ignorado.
   * Aceita valor por breakpoint, como o do `Card` (`{ base: "compact", md:
   * "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular
   * volta ao padrão.
   */
  density?: CardProps["density"];
  /**
   * Quando os campos vão para um painel (o botão "Filtros" abre um Dialog,
   * bottom sheet no celular), pela largura do **contêiner** dos filtros (a
   * área de dentro do cartão, não a tela): abaixo de um número de px (`480`,
   * o padrão), abaixo de um breakpoint do kit (`"md"`: 48rem de contêiner), sempre
   * (`"always"`) ou nunca (`false`). Os campos `inline` ficam na barra, à
   * vista. Antes da primeira medida (servidor, primeira pintura), vale a
   * grade.
   */
  collapse?: KitBreakpoint | number | "always" | false;
  /**
   * Colunas da grade por largura do **contêiner** dos filtros, nos breakpoints do
   * kit (sm 640px, md 768px, lg 1024px, xl 1280px). Padrão:
   * `{ base: 1, sm: 2, md: 4 }` (uma coluna, duas a partir de 640px e quatro
   * a partir de 768px de contêiner). Sempre da largura dos filtros, em
   * qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do
   * breakpoint de celular do provider (`max-md:`); fora dele, o padrão em
   * vigor pela largura dos filtros, com os degraus presos à tela
   * (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante.
   */
  fieldColumns?: Responsive<1 | 2 | 3 | 4>;
  /**
   * Conteúdo do modo painel: `button` (o que vai dentro do botão "Filtros";
   * o kit mantém o botão e o `aria-haspopup`; o nome acessível vem do
   * conteúdo do slot) e `panel` (o
   * corpo do Dialog; `renderDefault` desenha os campos empilhados; o kit
   * mantém o título e as ações). Os dois recebem `count`, os filtros do
   * painel aplicados.
   */
  slots?: TableFiltersPanelSlots;
  /**
   * Props das subpeças do kit (`TableFiltersSlotProps`): `card` (o cartão
   * próprio), `dialog` (o painel), `chip` (as pílulas) e `clearButton`. Somam
   * às da peça e vencem os padrões.
   */
  slotProps?: SlotProps<TableFiltersSlotProps>;
  /**
   * Classes da raiz: o cartão, ou a faixa dentro de um `Card` (margem,
   * largura). As props nativas (`ref`, `id`, `data-*`, eventos) também vão
   * para ela.
   */
  className?: string;
  /**
   * Classes por parte (`tableFiltersParts`): `field` (a casa de cada campo
   * na grade e na barra), `chips` (a lista das pílulas aplicadas), `chip`
   * (cada pílula), `clear` (o botão "Limpar filtros") e, no modo painel,
   * `toolbar` (a barra com os campos `inline` e o botão), `button` (o botão
   * "Filtros"), `counter` (o contador no botão) e `panel` (os campos
   * empilhados no Dialog). A parte que não aparece não recebe classe.
   */
  classNames?: ClassNames<TableFiltersPart>;
}
```

Tipos do kit citados: [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [FilterFieldConfig](https://geminexus.github.io/Reactify/api/tipos/FilterFieldConfig.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [TableFiltersPanelSlots](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPanelSlots.md), [TableFiltersPart](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPart.md), [TableFiltersSlotProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersSlotProps.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `filterOptions`

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TableFiltersProps.json](https://geminexus.github.io/Reactify/api/types/TableFiltersProps.json).
