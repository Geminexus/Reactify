import { useContext, useMemo, type ReactNode } from "react";
import type { FieldValues } from "react-hook-form";
import type { z } from "zod";

import { composeMobile, isByBreakpoint, type Responsive } from "./breakpoints";
import { mergeSlotProps, type ClassNames, type SlotProps } from "./customization";
import { warnOnce } from "./dev-warning";
import {
  instanceClassNames,
  ownValues,
  resolveClassName,
  resolveClassNames,
} from "./kit-defaults-classes";
import { KitDefaultsContext, useResolvedHide } from "./kit-defaults-context";
// Ciclo de import com o `kit-provider` (que monta o `KitDefaults`), pelo
// `useKit` e pelo `useHideClass` do `hide`: só em tempo de render, quando os
// módulos já carregaram.
import { useKit } from "./kit-provider";
import type { HideValue } from "./responsive-classes";
import { cn } from "./utils";
import type { KitDensity, KitRounded, KitVariant } from "../foundations/vocabulary";
import type { ActionBarProps } from "../components/actions/action-bar/action-bar";
import type { ActionMenuProps } from "../components/actions/action-menu/action-menu";
import type { ContextMenuProps } from "../components/actions/context-menu/context-menu";
import type { ButtonProps } from "../components/actions/button/button";
import type { ButtonToggleProps } from "../components/actions/button-toggle/button-toggle";
import type { AvatarProps } from "../components/content/avatar/avatar";
import type { AvatarGroupProps } from "../components/content/avatar/avatar-group";
import type { CardProps } from "../components/content/card/card";
import type { ChipProps, ChipVariant } from "../components/content/chip/chip";
import type { ChipGroupProps } from "../components/content/chip/chip-group";
import type { CodeBlockProps } from "../components/content/code-block/code-block";
import type { MarkdownProps } from "../components/content/markdown/markdown";
import type { HighlightProps } from "../components/content/highlight/highlight";
import type { ImageProps } from "../components/content/image/image";
import type { TruncatedTextProps } from "../components/content/truncated-text/truncated-text";
import type { DataTableProps } from "../components/data/data-table/data-table";
import type { ListProps } from "../components/data/list/list";
import type { ListItemProps } from "../components/data/list/list-item";
import type { DescriptionListProps } from "../components/data/description-list/description-list";
import type { MetricProps } from "../components/data/metric/metric";
import type { TableFiltersProps } from "../components/data/table-filters";
import type { AlertProps } from "../components/feedback/alert/alert";
import type { EmptyStateProps } from "../components/feedback/empty-state/empty-state";
import type { ProgressProps } from "../components/feedback/progress/progress";
import type { QueryStateProps } from "../components/feedback/query-state/query-state";
import type { SaveBarProps } from "../components/feedback/save-bar/save-bar";
import type { SkeletonProps } from "../components/feedback/skeleton/skeleton";
import type { ToastOptions } from "../components/feedback/toast/toast";
import type {
  AutocompleteFieldPart,
  AutocompleteFieldSlotProps,
  CheckboxFieldPart,
  DateFieldPart,
  FieldBoxStyle,
  FieldPart,
  FieldSlotProps,
  FileFieldPart,
  OtpFieldPart,
  RadioFieldPart,
  SearchFieldPart,
  SearchFieldSlotProps,
  SelectFieldPart,
  SelectFieldSlotProps,
  SliderFieldPart,
  SwitchFieldPart,
} from "../components/form/field-types";
import type { FormBuilderProps } from "../components/form/form-builder";
import type { FormDialogProps } from "../components/form/form-dialog";
import type { NavListProps } from "../components/shell/nav/nav-list";
import type { BreadcrumbsProps } from "../components/navigation/breadcrumbs/breadcrumbs";
import type { CommandPaletteProps } from "../components/navigation/command-palette/command-palette";
import type { PaginationProps } from "../components/navigation/pagination/pagination";
import type { StepperProps } from "../components/navigation/stepper/stepper";
import type { TabsProps } from "../components/navigation/tabs/tabs";
import type { ConfirmationProps } from "../components/overlay/dialog/confirmation";
import type { DialogProps } from "../components/overlay/dialog/dialog";
import type { PopoverProps } from "../components/overlay/popover/popover";
import type { TooltipProps } from "../components/overlay/tooltip/tooltip";
import type { AppBarProps } from "../components/shell/app-bar/app-bar";
import type { AppShellProps } from "../components/shell/app-shell/app-shell";
import type { BottomNavProps } from "../components/shell/bottom-nav/bottom-nav";
import type { DrawerProps } from "../components/shell/drawer/drawer";
import type { PageProps } from "../components/shell/page/page";
import type { ColProps, ContainerProps, RowProps } from "../components/shell/row/row";
import type { ScrollRowProps } from "../components/shell/scroll-row/scroll-row";
import type { SplitLayoutProps } from "../components/shell/split-layout/split-layout";
import type { StackProps } from "../components/shell/stack/stack";

/**
 * Props do vocabulário que valem para todo componente que as aceita com o
 * tipo comum (a chave `global`). `color` fica de fora de propósito: a cor diz
 * o papel (D2), e um papel único para o app inteiro pintaria avisos,
 * progresso e estados com a mesma cor. Cor padrão vai por componente
 * (`Button: { color: "primary" }`).
 *
 * `density` aceita valor por breakpoint (`{ base: "compact", md: "default" }`):
 * vale nas peças cuja `density` aceita breakpoint, inclusive os campos de
 * formulário (chave `Field`). O `Skeleton` só recebe o valor simples; o
 * objeto avisa em dev e o deixa no próprio padrão.
 */
export interface VocabularyDefaults {
  variant: KitVariant;
  density: Responsive<KitDensity>;
  rounded: KitRounded;
}

type SkeletonTableProps = Extract<SkeletonProps, { preset: "table" }>;

/**
 * As chaves do formato único de customização: `className` (a raiz),
 * `classNames` (as partes), `slots` (o conteúdo das partes) e `slotProps`
 * (as props de cada subpeça). Elas não são
 * props de valor: as classes somam entre os níveis em vez de substituir.
 */
export type CustomizationKey = "className" | "classNames" | "slots" | "slotProps";

/**
 * `Pick<P, K>` somado do `slotProps` de `P`, quando `P` tem essa prop: toda
 * peça com `slotProps` aceita o padrão dele sem listá-lo em cada chave. Sem
 * a prop, é o próprio `Pick`. Chave escrita como tipo literal (não `Pick`)
 * não ganha o `slotProps`: acrescente-o à mão quando a peça ganhar a prop.
 */
type PickDefaults<P, K extends keyof P> = Pick<P, K> &
  ("slotProps" extends keyof P ? Pick<P, "slotProps" & keyof P> : unknown);

/**
 * As props que cada componente do kit aceita como padrão: as de vocabulário
 * que ele tem, com o tipo dele (`Card.variant` é `CardVariant`, não o
 * `KitVariant` do Button), as configuráveis fora do vocabulário e as chaves
 * de customização (`CustomizationKey`) que ele tem. `Field` vale para a
 * moldura de todos os campos de texto (`FieldBox`): texto, área de texto,
 * número, moeda, código, select, autocomplete, data e segredo. As
 * `classNames` dela (`fieldParts`) valem para o rótulo, a ajuda e o erro de
 * todo campo; as partes próprias de um tipo vão na chave dele
 * (`SelectField`, `FileField` e afins).
 */
export interface KitComponentDefaults {
  ActionBar: PickDefaults<ActionBarProps, "variant" | "overflowBelow" | "className" | "classNames">;
  ActionMenu: PickDefaults<ActionMenuProps, "rounded" | "className" | "classNames">;
  Alert: PickDefaults<
    AlertProps,
    | "variant"
    | "color"
    | "density"
    | "rounded"
    | "border"
    | "closable"
    | "className"
    | "classNames"
    | "slots"
  >;
  AppBar: PickDefaults<
    AppBarProps,
    "variant" | "menuButton" | "className" | "classNames" | "slots"
  >;
  AppShell: PickDefaults<
    AppShellProps,
    | "variant"
    | "layout"
    | "mobileBreakpoint"
    | "scroll"
    | "restoreScroll"
    | "className"
    | "classNames"
  >;
  /**
   * As partes próprias do autocomplete e o `slotProps` dele (o `ListItem` da
   * opção, o `Chip` das escolhas e o `popover` da moldura, que soma ao da
   * chave `Field`).
   */
  AutocompleteField: {
    classNames?: ClassNames<AutocompleteFieldPart>;
    slotProps?: SlotProps<AutocompleteFieldSlotProps>;
  };
  /**
   * O `rounded` vale só aqui: o da `global` não chega ao avatar (faria todo
   * avatar quadrado). O `badge` segue o raio resolvido. O `fallback` é o
   * slot da reserva (com `renderDefault`).
   */
  Avatar: PickDefaults<
    AvatarProps,
    "size" | "color" | "variant" | "ring" | "rounded" | "fallback" | "className" | "classNames"
  >;
  AvatarGroup: PickDefaults<
    AvatarGroupProps,
    "max" | "size" | "className" | "classNames" | "slots"
  >;
  Breadcrumbs: PickDefaults<BreadcrumbsProps, "maxItems" | "className" | "classNames" | "slots">;
  BottomNav: PickDefaults<BottomNavProps, "className" | "classNames" | "more">;
  /**
   * `size` não inclui `icon`: o botão só de ícone o declara na instância, e o
   * padrão de tamanho não o alcança. O padrão vale para todo botão de texto
   * sem `size`, inclusive os de dentro das peças do kit (rodapé do diálogo,
   * `SaveBar`, filtros); a instância com `size` vence. O mesmo vale para
   * `block`: ponha-o num `KitDefaults` em volta da área (o rodapé de um
   * formulário no celular), não no provider da raiz.
   *
   * `size` e `block` aceitam valor por breakpoint, como na instância
   * (`block: { mobile: true }`, `size: { base: "md", lg: "sm" }`). A instância
   * vence o padrão inteira; só `{ mobile: v }` compõe: `v` no celular e,
   * acima, este padrão (ver `useKitDefaults`).
   */
  Button: PickDefaults<
    ButtonProps,
    "variant" | "color" | "rounded" | "block" | "className" | "classNames"
  > & {
    size?: Responsive<"sm" | "md" | "lg">;
  };
  /** A `global.variant` alcança o ButtonToggle só com `outlined`, `tonal` e `text`. */
  ButtonToggle: PickDefaults<
    ButtonToggleProps,
    "variant" | "color" | "rounded" | "density" | "className" | "classNames"
  >;
  /**
   * `defaults` são padrões só para o conteúdo do cartão: o Card os aplica com
   * um `KitDefaults` em volta dos filhos, e o que vem da instância vence o da
   * chave. A `global.variant` alcança o Card só com `outlined`, `flat`,
   * `tonal` e `plain`.
   */
  Card: PickDefaults<
    CardProps,
    "variant" | "density" | "layout" | "className" | "classNames" | "slots" | "defaults"
  >;
  CheckboxField: { classNames?: ClassNames<CheckboxFieldPart> };
  /**
   * `variant` não inclui `plain` (só vale em chip clicável, e o chip estático
   * é o padrão): a `global.variant` alcança o Chip só com `flat`, `tonal`,
   * `outlined` e `text`.
   */
  Chip: {
    variant?: Exclude<ChipVariant, "plain">;
    color?: ChipProps["color"];
    density?: ChipProps["density"];
    size?: ChipProps["size"];
    className?: string;
    classNames?: ChipProps["classNames"];
    slotProps?: ChipProps["slotProps"];
  };
  ChipGroup: PickDefaults<
    ChipGroupProps,
    "variant" | "color" | "density" | "size" | "filter" | "className" | "classNames" | "slots"
  >;
  CodeBlock: PickDefaults<CodeBlockProps, "theme" | "className" | "classNames">;
  /** O `useCollection`: o tamanho de página sem `pageSize` no estado (padrão 10). */
  Collection: { pageSize?: number };
  CommandPalette: PickDefaults<
    CommandPaletteProps,
    "closeOnSelect" | "className" | "classNames" | "slots"
  >;
  /**
   * O `confirm()` e o "Descartar alterações?" do `Dialog`. O host do
   * `confirm()` só é montado pelo `KitProvider` da raiz: para chegar nele, os
   * padrões ficam nesse provider.
   */
  Confirmation: PickDefaults<ConfirmationProps, "className" | "classNames" | "slots">;
  ContextMenu: PickDefaults<ContextMenuProps, "className" | "classNames">;
  Container: PickDefaults<ContainerProps, "width" | "gutters" | "className">;
  DataTable: PickDefaults<
    DataTableProps<never>,
    | "density"
    | "pageSizeOptions"
    | "stickyHeader"
    | "empty"
    | "errorMessage"
    | "className"
    | "classNames"
    | "slots"
  >;
  DateField: { classNames?: ClassNames<DateFieldPart> };
  DescriptionList: PickDefaults<
    DescriptionListProps,
    "layout" | "columns" | "density" | "className" | "classNames" | "slots"
  >;
  Dialog: PickDefaults<
    DialogProps,
    "size" | "mobile" | "fullscreen" | "closable" | "className" | "classNames" | "slots"
  >;
  Drawer: PickDefaults<
    DrawerProps,
    "mode" | "expandOnHover" | "submenu" | "className" | "classNames"
  >;
  /**
   * O vazio do `EmptyState` e os quadros do vazio e do erro que o
   * `QueryState`, a `List` e a `DataTable` desenham com ele.
   */
  EmptyState: PickDefaults<EmptyStateProps, "frame" | "headingLevel" | "className" | "classNames">;
  Field: PickDefaults<FieldBoxStyle, "variant" | "density" | "rounded"> & {
    /**
     * Marca no rótulo: `"required"` põe ` *` (decorativo, `aria-hidden`) nos
     * campos obrigatórios; `"optional"` põe ` (opcional)` no nome acessível dos
     * que não são. Padrão `false` (sem marca).
     */
    requiredMark?: "required" | "optional" | false;
    /**
     * Botão "Limpar" em todo campo que o aceita (texto, área, número, moeda,
     * autocomplete e data). A config `clearable` do campo vence, inclusive
     * `false`.
     */
    clearable?: boolean;
    classNames?: ClassNames<FieldPart>;
    /** As subpeças da moldura de todo campo (`FieldSlotProps`: o `popover` dos demais erros). */
    slotProps?: SlotProps<FieldSlotProps>;
  };
  FileField: { classNames?: ClassNames<FileFieldPart> };
  /** O `validateOn` (quando o campo valida), além de `className` e `classNames`. */
  FormBuilder: PickDefaults<
    FormBuilderProps<z.ZodObject>,
    "validateOn" | "className" | "classNames"
  >;
  /**
   * O `confirmOnClose`, o `size` e o `validateOn` do `FormDialog` (sem o
   * `validateOn`, vale o da chave `FormBuilder`); `className` e `classNames`
   * (as partes do `Dialog`) somam aos da chave `Dialog`. O `slotProps` vale
   * para as subpeças do diálogo (`dialog`, `stepper`, os botões) e do
   * formulário de dentro, que também lê o `slotProps` da chave `FormBuilder`.
   */
  FormDialog: PickDefaults<
    FormDialogProps<z.ZodObject>,
    "confirmOnClose" | "size" | "validateOn" | "className" | "classNames"
  >;
  /** O `className` e o `classNames` (a parte `mark`) do `Highlight`. */
  Highlight: PickDefaults<HighlightProps, "className" | "classNames">;
  /**
   * O `rounded` vale só aqui, como no `Avatar`: o da `global` não chega à
   * imagem (arredondaria toda imagem).
   */
  Image: PickDefaults<
    ImageProps,
    "aspect" | "fit" | "rounded" | "fallback" | "fallbackColor" | "className" | "classNames"
  >;
  List: PickDefaults<
    ListProps<never>,
    | "density"
    | "columns"
    | "empty"
    | "mediaSize"
    | "mediaFrame"
    | "className"
    | "classNames"
    | "slots"
  >;
  ListItem: PickDefaults<ListItemProps, "density" | "metaLayout" | "className" | "classNames">;
  Markdown: PickDefaults<MarkdownProps, "externalLinks" | "className" | "classNames" | "slots">;
  Metric: PickDefaults<MetricProps, "className" | "classNames" | "slots">;
  /**
   * A navegação por config da `Drawer`. O `submenu` vale quando a `Drawer`
   * não recebe o dela (nem o tem na chave `Drawer`).
   */
  NavList: PickDefaults<NavListProps, "submenu" | "classNames">;
  OtpField: { classNames?: ClassNames<OtpFieldPart> };
  Page: PickDefaults<
    PageProps,
    | "headerVariant"
    | "width"
    | "actionsPlacement"
    | "breadcrumbsPlacement"
    | "className"
    | "classNames"
    | "slots"
  >;
  Pagination: PickDefaults<
    PaginationProps,
    | "layout"
    | "siblings"
    | "boundaries"
    | "showEdges"
    | "density"
    | "rounded"
    | "className"
    | "classNames"
    | "slots"
  >;
  Popover: PickDefaults<PopoverProps, "offset" | "className" | "classNames" | "slots">;
  Progress: PickDefaults<ProgressProps, "type" | "size" | "color" | "className" | "classNames">;
  QueryState: PickDefaults<
    QueryStateProps<never>,
    | "empty"
    | "error"
    | "errorMessage"
    | "frame"
    | "headingLevel"
    | "className"
    | "classNames"
    | "slots"
  >;
  RadioField: { classNames?: ClassNames<RadioFieldPart> };
  Row: PickDefaults<RowProps, "gap" | "className">;
  Col: PickDefaults<ColProps, "className">;
  SaveBar: PickDefaults<SaveBarProps, "placement" | "className" | "classNames" | "slots">;
  ScrollRow: PickDefaults<
    ScrollRowProps,
    | "arrows"
    | "swipe"
    | "step"
    | "snap"
    | "centerActive"
    | "gap"
    | "itemWidth"
    | "className"
    | "classNames"
    | "slots"
  >;
  /**
   * A busca: a pausa do `onQueryChange` (`debounce`, padrão o `Timing.debounce`, 300 ms), as
   * classes da raiz e das partes próprias e o `slotProps` (o `ListItem` da
   * sugestão e o `popover` da moldura).
   */
  SearchField: {
    debounce?: number;
    className?: string;
    classNames?: ClassNames<SearchFieldPart>;
    slotProps?: SlotProps<SearchFieldSlotProps>;
  };
  /**
   * As partes próprias do select, o `slotProps` dele (o `ListItem` da opção e
   * o `popover` da moldura) e o `maxLabels` (rótulos no gatilho do
   * `multiple` antes do "+N").
   */
  SelectField: {
    maxLabels?: number;
    classNames?: ClassNames<SelectFieldPart>;
    slotProps?: SlotProps<SelectFieldSlotProps>;
  };
  // `density` vale nos presets `table`, `list` e `card` (o tipo é o mesmo nos três).
  Skeleton: PickDefaults<SkeletonTableProps, "density" | "className" | "classNames">;
  SliderField: { classNames?: ClassNames<SliderFieldPart> };
  SplitLayout: PickDefaults<
    SplitLayoutProps,
    "asideWidth" | "asideSide" | "stackBelow" | "stickyOffset" | "className" | "classNames"
  >;
  Stack: PickDefaults<StackProps, "gap" | "className">;
  Stepper: PickDefaults<
    StepperProps,
    "layout" | "clickable" | "actions" | "keepMounted" | "className" | "classNames" | "slots"
  >;
  SwitchField: { classNames?: ClassNames<SwitchFieldPart> };
  TableFilters: PickDefaults<
    TableFiltersProps<FieldValues>,
    "collapse" | "fieldColumns" | "className" | "classNames" | "slots"
  >;
  Tabs: PickDefaults<
    TabsProps,
    "variant" | "keepMounted" | "direction" | "align" | "className" | "classNames" | "slots"
  >;
  /**
   * Tempos que a pessoa percebe, em ms. A instância vence (o `delay` do
   * `useDebouncedCallback`); depois vem o `KitDefaults` mais interno.
   */
  Timing: {
    /**
     * Pausa na digitação: lida por `useDebouncedValue` e
     * `useDebouncedCallback` quando chamados sem `delay`. Padrão 300.
     */
    debounce?: number;
    /**
     * Quanto o "feito" fica à vista. Reservado: ainda sem leitor. As peças do
     * kit (sucesso do `Button`, envio do `FormBuilder`, "Copiado") passam a
     * lê-lo em versão futura. Padrão 2000.
     */
    success?: number;
  };
  Toast: PickDefaults<ToastOptions, "className" | "classNames" | "headingLevel">;
  /**
   * O `delay` vale também para o grupo de dicas que o `KitProvider` monta
   * (inclusive as dicas do primitivo); o `KitProvider` aninhado monta um
   * grupo próprio para a subárvore, com o `delay` dele.
   */
  Tooltip: PickDefaults<TooltipProps, "delay" | "align" | "className" | "classNames">;
  TruncatedText: PickDefaults<TruncatedTextProps, "className" | "classNames">;
}

export type KitComponentName = keyof KitComponentDefaults;

/**
 * Padrões de props do kit: `global` para o vocabulário comum e uma chave por
 * componente. Chave de componente desconhecida, ou prop que a chave do
 * componente não lista em `KitComponentDefaults`, não compila.
 *
 * Precedência das props de valor (vocabulário e configuráveis), da que vence
 * para a que perde: a prop escrita no uso; o `KitDefaults` mais interno; os
 * externos; os `defaults` do `KitProvider`; o padrão do próprio componente.
 * Em cada nível, a chave do componente vence a `global`. Valor `undefined`
 * (na prop ou aqui) conta como não passado.
 *
 * `className` e cada parte de `classNames` não substituem: somam pelo `cn`
 * do kit, dos `defaults` do `KitProvider` para dentro e por último a
 * instância. No conflito (`p-2` e `p-6`), vence o nível mais interno. Na peça
 * que declara estado nas classes (`ClassNames<P, S>`), cada parte aceita aqui
 * também uma função do estado, como na instância; a soma avalia cada nível
 * com o estado. Valor por breakpoint numa prop vai como veio (`Stack: {
 * gap: { base: "sm", md: "lg" } }`), e a peça o resolve; na `global`, a prop que a
 * peça só aceita em parte recebe o objeto só se todo valor dele couber. Os
 * `slots` substituem parte a parte, como as props de valor: vence o nível mais
 * específico que define a parte (`undefined` conta como não passado; `null`
 * é "sem conteúdo" e vence). Os `slotProps` somam subpeça a subpeça, pelas
 * regras do `mergeSlotProps` (a instância por último). A `global` não leva classes, slots nem `slotProps`.
 */
export type KitDefaults = {
  global?: Partial<VocabularyDefaults>;
} & {
  [C in KitComponentName]?: Partial<KitComponentDefaults[C]> &
    (C extends KitComponentWithoutHide ? unknown : KitCommonProps);
};

/**
 * As props que toda peça visível do kit aceita. O `hide` vale também como
 * padrão na chave do componente (`Button: { hide: "mobile" }`), com a
 * precedência das props de valor; não vale na `global`.
 */
export interface KitCommonProps {
  /**
   * Quando esconder a peça, só por CSS (segura na pré-renderização): `true`
   * sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima;
   * `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto
   * por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a
   * peça fica com o display dela. Num cartão ou diálogo com
   * `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver
   * `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera
   * `console.error` em dev e não esconde. É só visual: o campo escondido
   * segue validando no formulário; para tirá-lo, não o renderize.
   */
  hide?: HideValue;
}

/**
 * As props das peças que são contêiner de breakpoint (os painéis do
 * `SplitLayout` e `Drawer`): o conteúdo delas segue a largura da peça, não a
 * da tela. O `Card` e o `Dialog` aceitam os mesmos dois valores, mas são
 * contêiner só por opt-in (padrão da tela ou do escopo de fora).
 */
export interface ContainerScopeProps {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha
   * `@container`, e as variantes `@kit-md:` do conteúdo a consultam;
   * `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue
   * sempre a tela. O `hide` da própria peça segue o escopo de fora.
   */
  breakpointsOf?: "screen" | "container";
}

/**
 * As chaves de `KitComponentDefaults` sem `hide`: as que não são peça visível
 * (`Collection`, a moldura `Field` e as partes dos campos, que leem só
 * `classNames`) e as de portal, cujo `className` vai à caixa flutuante (esconder
 * a caixa deixaria o fundo e o foco preso sem ela).
 */
type KitComponentWithoutHide =
  | "AutocompleteField"
  | "CheckboxField"
  | "Collection"
  | "CommandPalette"
  | "Confirmation"
  | "DateField"
  | "Dialog"
  | "Field"
  | "FileField"
  | "FormDialog"
  | "OtpField"
  | "Popover"
  | "RadioField"
  | "SearchField"
  | "SelectField"
  | "SliderField"
  | "SwitchField"
  | "Timing"
  | "Toast"
  | "Tooltip";

// O que a `global` pode dar à prop `K` do componente `C`: os valores do
// vocabulário comum que o tipo da prop também aceita.
type GlobalSubset<C extends KitComponentName, K extends keyof VocabularyDefaults> = Extract<
  VocabularyDefaults[K],
  NonNullable<KitComponentDefaults[C][K & keyof KitComponentDefaults[C]]>
>;

// A regra da `global` para uma prop de valor: `true` quando o tipo comum
// inteiro cabe na prop (`global.variant` vale para o Button), ou `false` para
// deixar a peça fora da global mesmo assim (o `rounded` do Avatar); a lista dos
// valores aceitos quando só um subconjunto cabe (o Card não tem `text`, o campo
// só tem `outlined`; `false` deixa a peça fora da global); `false` quando nenhum
// valor comum cabe ou a prop não é do vocabulário. O tipo obriga a lista a ser
// subconjunto do vocabulário comum e do tipo da prop. `"scalar"` é para a prop
// que aceita todo valor simples comum, mas não o objeto por breakpoint (a
// `density` do `Skeleton`): o objeto da global avisa e deixa a peça no padrão.
type GlobalRule<C extends KitComponentName, K> = K extends keyof VocabularyDefaults
  ? VocabularyDefaults[K] extends NonNullable<
      KitComponentDefaults[C][K & keyof KitComponentDefaults[C]]
    >
    ? boolean
    : [GlobalSubset<C, K>] extends [never]
      ? false
      : false | "scalar" | readonly GlobalSubset<C, K>[]
  : false;

// O contrato em tempo de execução: cada prop de valor (vocabulário e
// configuráveis) de cada componente, e como a `global` a alcança (ver
// `GlobalRule`). O tipo obriga a listar toda prop de `KitComponentDefaults`
// fora das chaves de customização; a configurável fora do vocabulário fica
// `false`.
type ValueKeys = {
  [C in KitComponentName]: {
    [K in Exclude<keyof KitComponentDefaults[C], CustomizationKey>]-?: GlobalRule<C, K>;
  };
};

// A regra da `global` para uma prop, como o laço a lê.
type GlobalAccess = boolean | "scalar" | readonly unknown[];

const valueKeys: ValueKeys = {
  ActionBar: { variant: false, overflowBelow: false },
  ActionMenu: { rounded: true },
  Alert: {
    variant: ["tonal", "outlined", "flat"],
    color: false,
    density: true,
    rounded: true,
    border: false,
    closable: false,
  },
  AppBar: { variant: false, menuButton: false },
  AppShell: {
    variant: false,
    layout: false,
    mobileBreakpoint: false,
    scroll: false,
    restoreScroll: false,
  },
  AutocompleteField: {},
  Avatar: {
    size: false,
    color: false,
    variant: false,
    ring: false,
    rounded: false,
    fallback: false,
  },
  AvatarGroup: { max: false, size: false },
  BottomNav: { more: false },
  Breadcrumbs: { maxItems: false },
  Button: { variant: true, color: false, rounded: true, size: false, block: false },
  ButtonToggle: {
    variant: ["outlined", "tonal", "text"],
    color: false,
    rounded: true,
    density: true,
  },
  Card: {
    variant: ["outlined", "flat", "tonal", "plain"],
    density: true,
    layout: false,
    defaults: false,
  },
  CheckboxField: {},
  Chip: {
    variant: ["flat", "tonal", "outlined", "text"],
    color: false,
    density: true,
    size: false,
  },
  ChipGroup: { variant: true, color: false, density: true, size: false, filter: false },
  CodeBlock: { theme: false },
  Collection: { pageSize: false },
  CommandPalette: { closeOnSelect: false },
  Confirmation: {},
  ContextMenu: {},
  Container: { width: false, gutters: false },
  DataTable: {
    density: true,
    pageSizeOptions: false,
    stickyHeader: false,
    empty: false,
    errorMessage: false,
  },
  DateField: {},
  DescriptionList: { layout: false, columns: false, density: true },
  Dialog: { size: false, mobile: false, fullscreen: false, closable: false },
  Drawer: { mode: false, expandOnHover: false, submenu: false },
  EmptyState: { frame: false, headingLevel: false },
  Field: {
    variant: ["outlined"],
    density: true,
    rounded: true,
    requiredMark: false,
    clearable: false,
  },
  FileField: {},
  FormBuilder: { validateOn: false },
  FormDialog: { confirmOnClose: false, size: false, validateOn: false },
  Highlight: {},
  Image: { aspect: false, fit: false, rounded: false, fallback: false, fallbackColor: false },
  List: { density: true, columns: false, empty: false, mediaSize: false, mediaFrame: false },
  ListItem: { density: true, metaLayout: false },
  Markdown: { externalLinks: false },
  Metric: {},
  NavList: { submenu: false },
  OtpField: {},
  Page: {
    headerVariant: false,
    width: false,
    actionsPlacement: false,
    breadcrumbsPlacement: false,
  },
  Pagination: {
    layout: false,
    siblings: false,
    boundaries: false,
    showEdges: false,
    density: true,
    rounded: true,
  },
  Popover: { offset: false },
  Progress: { type: false, size: false, color: false },
  QueryState: {
    empty: false,
    error: false,
    errorMessage: false,
    frame: false,
    headingLevel: false,
  },
  RadioField: {},
  Row: { gap: false },
  Col: {},
  SaveBar: { placement: false },
  ScrollRow: {
    arrows: false,
    swipe: false,
    step: false,
    snap: false,
    centerActive: false,
    gap: false,
    itemWidth: false,
  },
  SearchField: { debounce: false },
  SelectField: { maxLabels: false },
  Skeleton: { density: "scalar" },
  SliderField: {},
  SplitLayout: { asideWidth: false, asideSide: false, stackBelow: false, stickyOffset: false },
  Stack: { gap: false },
  Stepper: { layout: false, clickable: false, actions: false, keepMounted: false },
  SwitchField: {},
  TableFilters: { collapse: false, fieldColumns: false },
  Tabs: { variant: false, keepMounted: false, direction: false, align: false },
  Timing: { debounce: false, success: false },
  Toast: { headingLevel: false },
  Tooltip: { delay: false, align: false },
  TruncatedText: {},
};

export interface KitDefaultsProps {
  /**
   * Padrões desta subárvore, por cima dos de fora (ver `KitDefaults`, o tipo).
   * Passe um objeto estável (constante de módulo ou `useMemo`): um objeto
   * novo a cada render redesenha todo componente da subárvore que lê padrões.
   */
  value: KitDefaults;
  children: ReactNode;
}

/**
 * Padrões de props para uma subárvore: uma seção de botões tonais, um
 * formulário todo compacto. Aninha: cada `KitDefaults` vale por cima do de
 * fora, prop a prop (`global` com `global`, `Button` com `Button`); o que ele
 * não diz continua vindo de fora. As props de valor e os `slots` do nível
 * interno substituem os de fora; os `slotProps` somam subpeça a subpeça, pelas
 * regras do `mergeSlotProps`; `className` e `classNames` somam às de fora
 * (`Card: { classNames: { title: "…" } }` aqui e no `KitProvider` dão as
 * duas classes ao título), e a instância soma por último.
 */
export function KitDefaults({ value, children }: KitDefaultsProps) {
  const parent = useContext(KitDefaultsContext);
  const levels = useMemo(() => [...parent, value], [parent, value]);
  return <KitDefaultsContext.Provider value={levels}>{children}</KitDefaultsContext.Provider>;
}

/**
 * As props do componente com os padrões em vigor nas que não vieram: a prop
 * ausente (ou `undefined`) recebe o valor do `KitDefaults` mais interno que o
 * defina, e assim para fora até os `defaults` do `KitProvider`; em cada
 * nível, a chave do componente antes da `global`. O que nenhum nível define
 * fica `undefined`, e o componente aplica o próprio padrão.
 *
 * A prop que veio vence inteira (valor simples ou por breakpoint), com uma
 * exceção: `{ mobile: v }` vale `v` abaixo do breakpoint de celular e, dele
 * para cima, o padrão em vigor (o do `KitDefaults`, resolvido por breakpoint;
 * onde ele não tem valor, o da peça, em `pieceDefaults`), pelo `composeMobile`.
 * Toda peça com chave que aceita breakpoint passa `pieceDefaults` com o padrão
 * dela nessa chave: sem ele, um padrão como `{ lg: x }` não tem valor no
 * breakpoint de celular, e o `{ mobile: v }` da instância fica como veio (o
 * padrão do `KitDefaults` se perde, sem aviso).
 *
 * `className` e cada parte de `classNames` saem da soma pelo `cn` do kit,
 * de fora para dentro e por último a instância; parte `undefined` num nível
 * não apaga as dos outros. Cada parte de `slots` vem da instância ou, sem ela,
 * do nível mais interno que a define (`null` conta como definido). Os
 * `slotProps` somam subpeça a subpeça, pelas regras do `mergeSlotProps`, de
 * fora para dentro e por último a instância.
 *
 * Só as props de valor, as classes e os slots do componente são resolvidos; o resto
 * passa como veio. As props precisam aceitar os tipos de
 * `KitComponentDefaults[C]`: componente cujas props divergem do tipo da chave
 * não compila.
 *
 * `hide` (da instância ou, sem ela, do nível mais interno que o define) vira a
 * classe do `hideClass`, pelo escopo de breakpoint (`ResponsiveScopeProvider`)
 * e o `display.mobileBreakpoint` em vigor, somada por último ao `className`;
 * a prop `hide` sai das props devolvidas e não chega ao DOM.
 *
 * @param component A chave do componente em `KitComponentDefaults` (`"Button"`).
 * @param props As props da instância.
 * @param pieceDefaults O padrão da peça por chave (`{ size: "md" }`), o que vale
 *   acima do breakpoint de celular no `{ mobile: v }` onde o `KitDefaults` não
 *   tem valor. Obrigatório na prática para toda chave que aceita breakpoint.
 *   Aceita valor por breakpoint (`{ columns: { base: 1, sm: 2, md: 3 } }`):
 *   cada degrau vale onde o `KitDefaults` não diz nada.
 */
export function useKitDefaults<
  C extends KitComponentName,
  P extends Partial<KitComponentDefaults[C]>,
>(component: C, props: P, pieceDefaults?: Partial<KitComponentDefaults[C]>): P {
  // Lidos sempre, na mesma ordem (regra dos hooks), com ou sem `hide`.
  const levels = useContext(KitDefaultsContext);
  const { mobileBreakpoint } = useKit().display;
  const given = props as Record<string, unknown>;
  const hidden = useResolvedHide(component, given.hide as HideValue | undefined, levels);
  // Na peça sem estado, a função da instância sai já aqui, com aviso.
  const ownClassNames = instanceClassNames(component, given.classNames);
  const sameClassNames = ownClassNames === given.classNames;
  // Memoizado (antes do retorno antecipado, para a ordem dos hooks): a
  // referência fica estável entre renders, e `ref` em `slotProps` não recria
  // a função composta a cada render.
  const resolvedSlotProps = useMemo(
    () => (levels.length > 0 ? resolveSlotProps(levels, component, given.slotProps) : undefined),
    [levels, component, given.slotProps],
  );
  if (levels.length === 0 && !("hide" in given) && sameClassNames) return props;
  const resolved: Record<string, unknown> = { ...given };
  delete resolved.hide;
  if (!sameClassNames) resolved.classNames = ownClassNames;
  if (levels.length > 0) {
    const keys: Record<string, GlobalAccess> = valueKeys[component];
    const pieces = pieceDefaults as Record<string, unknown> | undefined;
    for (const key of Object.keys(keys)) {
      const own = given[key] as Responsive<unknown> | undefined;
      // O local vence inteiro; só `{ mobile: v }` compõe com o padrão.
      if (own !== undefined && !(isByBreakpoint(own) && "mobile" in own)) continue;
      const value = defaultFor(levels, component, key, keys[key]);
      if (own !== undefined) {
        resolved[key] = composeMobile(own, value, mobileBreakpoint, pieces?.[key]);
      } else if (value !== undefined) resolved[key] = value;
    }
    const className = resolveClassName(levels, component, given.className);
    if (className !== undefined) resolved.className = className;
    const classNames = resolveClassNames(levels, component, ownClassNames);
    if (classNames !== undefined) resolved.classNames = classNames;
    const slots = resolveSlots(levels, component, given.slots);
    if (slots !== undefined) resolved.slots = slots;
    if (resolvedSlotProps !== undefined) resolved.slotProps = resolvedSlotProps;
  }
  if (hidden) {
    resolved.className = cn(resolved.className as string | undefined, hidden);
  }
  // Só chaves de `KitComponentDefaults[C]` foram preenchidas, com valores
  // desse tipo, e a restrição de `P` garante que as props os aceitam.
  return resolved as P;
}

// Os `slots` dos níveis e da instância, parte a parte: vence o mais específico
// que define a parte (de fora para dentro, cada nível sobrescreve o anterior).
// `undefined` não conta; `null` conta ("sem conteúdo"). Sem `slots` em nenhum
// nível, devolve os da instância como vieram.
function resolveSlots(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  given: unknown,
): Record<string, unknown> | undefined {
  const maps = [...ownValues(levels, component, "slots"), given].filter(
    (value): value is Record<string, unknown> => typeof value === "object" && value !== null,
  );
  if (maps.length === 0) return undefined;
  if (maps.length === 1 && maps[0] === given) return maps[0];
  const merged: Record<string, unknown> = {};
  for (const map of maps) {
    for (const [part, slot] of Object.entries(map)) {
      if (slot !== undefined) merged[part] = slot;
    }
  }
  return merged;
}

// Os `slotProps` dos níveis e da instância, subpeça a subpeça, pelas regras do
// `mergeSlotProps` (de fora para dentro, a instância por último). Sem
// `slotProps` em nenhum nível, devolve os da instância como vieram.
function resolveSlotProps(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  given: unknown,
): Record<string, unknown> | undefined {
  const maps = [...ownValues(levels, component, "slotProps"), given].filter(
    (value): value is Record<string, object | undefined> =>
      typeof value === "object" && value !== null,
  );
  if (maps.length === 0) return undefined;
  if (maps.length === 1 && maps[0] === given) return maps[0];
  const merged: Record<string, unknown> = {};
  for (const piece of new Set(maps.flatMap((map) => Object.keys(map)))) {
    merged[piece] = mergeSlotProps(...maps.map((map) => map[piece]));
  }
  return merged;
}

// Do nível mais interno para fora; em cada nível, componente e depois global.
function defaultFor(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  key: string,
  access: GlobalAccess,
): unknown {
  for (let index = levels.length - 1; index >= 0; index--) {
    const level = levels[index];
    const own = (level[component] as Record<string, unknown> | undefined)?.[key];
    if (own !== undefined) return own;
    if (access === false) continue;
    const shared = (level.global as Record<string, unknown> | undefined)?.[key];
    if (shared === undefined) continue;
    if (access === true) return shared;
    // O primeiro nível que traz a global decide: fora do subconjunto da peça,
    // ela fica no próprio padrão, sem herdar de um nível de fora.
    if (access === "scalar") {
      if (!isByBreakpoint(shared)) return shared;
      warnOnce(
        `${component}.${key}: o global traz valor por breakpoint, que a peça não aceita; ` +
          "usando o padrão da peça.",
      );
      return undefined;
    }
    if (isByBreakpoint(shared)) {
      // Objeto por breakpoint: vale inteiro, como veio, quando todo valor dele
      // (inclusive o do `mobile`) está no subconjunto; quem resolve o
      // breakpoint é a peça.
      const outside = Object.values(shared).filter(
        (item) => item !== undefined && !access.includes(item),
      );
      if (outside.length === 0) return shared;
      warnOnce(
        `${component}.${key}: o valor por breakpoint do global traz ` +
          `${outside.map((item) => `"${String(item)}"`).join(", ")}, fora do que a peça aceita ` +
          `(${access.map((item) => `"${String(item)}"`).join(", ")}); usando o padrão da peça.`,
      );
      return undefined;
    }
    if (access.includes(shared)) return shared;
    // Objeto que não é por breakpoint (vazio, chave desconhecida) vai como JSON.
    const shown = typeof shared === "object" ? JSON.stringify(shared) : `"${String(shared)}"`;
    warnOnce(`${component} não aceita ${key} ${shown} do global; usando o padrão da peça.`);
    return undefined;
  }
  return undefined;
}
