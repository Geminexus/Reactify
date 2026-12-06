import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { FieldValues } from "react-hook-form";
import type { z } from "zod";

import { composeMobile, isByBreakpoint, type Responsive } from "./breakpoints";
import type { ClassNames } from "./customization";
import { warnOnce } from "./dev-warning";
import {
  instanceClassNames,
  ownValues,
  resolveClassName,
  resolveClassNames,
} from "./kit-defaults-classes";
// Ciclo de import com o `kit-provider` (que monta o `KitDefaults`), pelo
// `useKit` e pelo `useHideClass`: só em tempo de render, quando os dois
// módulos já carregaram.
import { useKit } from "./kit-provider";
import { useHideClass, type HideValue } from "./responsive-classes";
import { cn } from "./utils";
import type { KitDensity, KitRounded, KitVariant } from "../foundations/vocabulary";
import type { ActionBarProps } from "../components/actions/action-bar/action-bar";
import type { ActionMenuProps } from "../components/actions/action-menu/action-menu";
import type { ContextMenuProps } from "../components/actions/context-menu/context-menu";
import type { ButtonProps } from "../components/actions/button/button";
import type { ButtonToggleProps } from "../components/actions/button-toggle/button-toggle";
import type { CardProps } from "../components/content/card/card";
import type { ChipProps, ChipVariant } from "../components/content/chip/chip";
import type { ChipGroupProps } from "../components/content/chip/chip-group";
import type { CodeBlockProps } from "../components/content/code-block/code-block";
import type { MarkdownProps } from "../components/content/markdown/markdown";
import type { TruncatedTextProps } from "../components/content/truncated-text/truncated-text";
import type { DataTableProps } from "../components/data/data-table/data-table";
import type { ListProps } from "../components/data/list/list";
import type { ListItemProps } from "../components/data/list/list-item";
import type { MetricProps } from "../components/data/metric/metric";
import type { TableFiltersProps } from "../components/data/table-filters";
import type { AlertProps } from "../components/feedback/alert/alert";
import type { ProgressProps } from "../components/feedback/progress/progress";
import type { QueryStateProps } from "../components/feedback/query-state/query-state";
import type { SaveBarProps } from "../components/feedback/save-bar/save-bar";
import type { SkeletonProps } from "../components/feedback/skeleton/skeleton";
import type { ToastOptions } from "../components/feedback/toast/toast";
import type {
  AutocompleteFieldPart,
  CheckboxFieldPart,
  DateFieldPart,
  FieldBoxStyle,
  FieldPart,
  FileFieldPart,
  OtpFieldPart,
  RadioFieldPart,
  SelectFieldPart,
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
 * vale nas peças cuja `density` aceita breakpoint. Os campos de formulário
 * (chave `Field`) e o `Skeleton` só recebem o valor simples; o objeto avisa em
 * dev e os deixa no próprio padrão.
 */
export interface VocabularyDefaults {
  variant: KitVariant;
  density: Responsive<KitDensity>;
  rounded: KitRounded;
}

type SkeletonTableProps = Extract<SkeletonProps, { preset: "table" }>;

/**
 * As chaves do formato único de customização: `className` (a raiz),
 * `classNames` (as partes) e `slots` (o conteúdo das partes). Elas não são
 * props de valor: as classes somam entre os níveis em vez de substituir.
 */
export type CustomizationKey = "className" | "classNames" | "slots";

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
  ActionBar: Pick<ActionBarProps, "variant" | "overflowBelow" | "className" | "classNames">;
  ActionMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
  Alert: Pick<
    AlertProps,
    "variant" | "color" | "density" | "rounded" | "border" | "closable" | "className" | "classNames"
  >;
  AppBar: Pick<AppBarProps, "variant" | "menuButton" | "className" | "classNames" | "slots">;
  AppShell: Pick<
    AppShellProps,
    "variant" | "layout" | "mobileBreakpoint" | "scroll" | "className" | "classNames"
  >;
  AutocompleteField: { classNames?: ClassNames<AutocompleteFieldPart> };
  Breadcrumbs: Pick<BreadcrumbsProps, "maxItems" | "className" | "classNames" | "slots">;
  BottomNav: Pick<BottomNavProps, "className" | "classNames">;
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
  Button: Pick<
    ButtonProps,
    "variant" | "color" | "rounded" | "block" | "className" | "classNames"
  > & {
    size?: Responsive<"sm" | "md" | "lg">;
  };
  /** A `global.variant` alcança o ButtonToggle só com `outlined`, `tonal` e `text`. */
  ButtonToggle: Pick<
    ButtonToggleProps,
    "variant" | "color" | "rounded" | "density" | "className" | "classNames"
  >;
  /**
   * `defaults` são padrões só para o conteúdo do cartão: o Card os aplica com
   * um `KitDefaults` em volta dos filhos, e o que vem da instância vence o da
   * chave. A `global.variant` alcança o Card só com `outlined`, `flat`,
   * `tonal` e `plain`.
   */
  Card: Pick<CardProps, "variant" | "density" | "className" | "classNames" | "defaults">;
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
    className?: string;
    classNames?: ChipProps["classNames"];
  };
  ChipGroup: Pick<
    ChipGroupProps,
    "variant" | "color" | "density" | "filter" | "className" | "classNames"
  >;
  CodeBlock: Pick<CodeBlockProps, "theme" | "className" | "classNames">;
  /** O `useCollection`: o tamanho de página sem `pageSize` no estado (padrão 10). */
  Collection: { pageSize?: number };
  CommandPalette: Pick<CommandPaletteProps, "closeOnSelect" | "className" | "classNames">;
  /**
   * O `confirm()` e o "Descartar alterações?" do `Dialog`. O host do
   * `confirm()` só é montado pelo `KitProvider` da raiz: para chegar nele, os
   * padrões ficam nesse provider.
   */
  Confirmation: Pick<ConfirmationProps, "className" | "classNames" | "slots">;
  ContextMenu: Pick<ContextMenuProps, "className" | "classNames">;
  Container: Pick<ContainerProps, "width" | "gutters" | "className">;
  DataTable: Pick<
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
  Dialog: Pick<
    DialogProps,
    "size" | "mobile" | "fullscreen" | "closable" | "className" | "classNames"
  >;
  Drawer: Pick<DrawerProps, "mode" | "expandOnHover" | "submenu" | "className" | "classNames">;
  Field: Pick<FieldBoxStyle, "variant" | "density" | "rounded"> & {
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
  };
  FileField: { classNames?: ClassNames<FileFieldPart> };
  /** O `validateOn` (quando o campo valida), além de `className` e `classNames`. */
  FormBuilder: Pick<FormBuilderProps<z.ZodObject>, "validateOn" | "className" | "classNames">;
  /**
   * O `confirmOnClose`, o `size` e o `validateOn` do `FormDialog` (sem o
   * `validateOn`, vale o da chave `FormBuilder`); `className` e `classNames`
   * (as partes do `Dialog`) somam aos da chave `Dialog`.
   */
  FormDialog: Pick<
    FormDialogProps<z.ZodObject>,
    "confirmOnClose" | "size" | "validateOn" | "className" | "classNames"
  >;
  List: Pick<ListProps<never>, "density" | "columns" | "empty" | "className" | "classNames">;
  ListItem: Pick<ListItemProps, "density" | "className" | "classNames">;
  Markdown: Pick<MarkdownProps, "externalLinks" | "className" | "classNames" | "slots">;
  Metric: Pick<MetricProps, "className" | "classNames">;
  /**
   * A navegação por config da `Drawer`. O `submenu` vale quando a `Drawer`
   * não recebe o dela (nem o tem na chave `Drawer`).
   */
  NavList: Pick<NavListProps, "submenu" | "classNames">;
  OtpField: { classNames?: ClassNames<OtpFieldPart> };
  Page: Pick<
    PageProps,
    | "headerVariant"
    | "width"
    | "actionsPlacement"
    | "breadcrumbsPlacement"
    | "className"
    | "classNames"
    | "slots"
  >;
  Pagination: Pick<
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
  Popover: Pick<PopoverProps, "offset" | "className" | "classNames">;
  Progress: Pick<ProgressProps, "type" | "size" | "color" | "className" | "classNames">;
  QueryState: Pick<
    QueryStateProps<never>,
    "empty" | "errorMessage" | "className" | "classNames" | "slots"
  >;
  RadioField: { classNames?: ClassNames<RadioFieldPart> };
  Row: Pick<RowProps, "gap" | "className">;
  Col: Pick<ColProps, "className">;
  SaveBar: Pick<SaveBarProps, "placement" | "className" | "classNames" | "slots">;
  SelectField: { classNames?: ClassNames<SelectFieldPart> };
  // `density` vale nos presets `table`, `list` e `card` (o tipo é o mesmo nos três).
  Skeleton: Pick<SkeletonTableProps, "density" | "className" | "classNames">;
  SliderField: { classNames?: ClassNames<SliderFieldPart> };
  SplitLayout: Pick<
    SplitLayoutProps,
    "asideWidth" | "asideSide" | "stackBelow" | "stickyOffset" | "className" | "classNames"
  >;
  Stack: Pick<StackProps, "gap" | "className">;
  Stepper: Pick<
    StepperProps,
    "layout" | "clickable" | "actions" | "keepMounted" | "className" | "classNames" | "slots"
  >;
  SwitchField: { classNames?: ClassNames<SwitchFieldPart> };
  TableFilters: Pick<
    TableFiltersProps<FieldValues>,
    "collapse" | "fieldColumns" | "className" | "classNames" | "slots"
  >;
  Tabs: Pick<
    TabsProps,
    "variant" | "keepMounted" | "direction" | "align" | "className" | "classNames" | "slots"
  >;
  Toast: Pick<ToastOptions, "className" | "classNames">;
  /**
   * O `delay` vale também para o grupo de dicas que o `KitProvider` monta
   * (inclusive as dicas do primitivo); o `KitProvider` aninhado monta um
   * grupo próprio para a subárvore, com o `delay` dele.
   */
  Tooltip: Pick<TooltipProps, "delay" | "align" | "className" | "classNames">;
  TruncatedText: Pick<TruncatedTextProps, "className" | "classNames">;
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
 * é "sem conteúdo" e vence). A `global` não leva classes nem slots.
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
   * `breakpointsOf`). Valor
   * inválido gera `console.error` em dev e não esconde.
   */
  hide?: HideValue;
}

/**
 * As props das peças que são contêiner de breakpoint (os painéis do
 * `SplitLayout` e `Drawer`): o conteúdo delas segue a largura da peça, não a
 * da tela. O `Card` e o `Dialog` são contêiner só por opt-in
 * (`breakpointsOf="container"`, prop deles).
 */
export interface ContainerScopeProps {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * Sem a prop, da largura desta peça (o elemento ganha `@container`, e as
   * variantes `@kit-md:` do conteúdo a consultam); `"screen"` faz o conteúdo
   * seguir a tela, como fora dela. O `hide` da própria peça segue o escopo de
   * fora.
   */
  breakpointsOf?: "screen";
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
  | "SelectField"
  | "SliderField"
  | "SwitchField"
  | "Toast"
  | "Tooltip";

// O que a `global` pode dar à prop `K` do componente `C`: os valores do
// vocabulário comum que o tipo da prop também aceita.
type GlobalSubset<C extends KitComponentName, K extends keyof VocabularyDefaults> = Extract<
  VocabularyDefaults[K],
  NonNullable<KitComponentDefaults[C][K & keyof KitComponentDefaults[C]]>
>;

// A regra da `global` para uma prop de valor: `true` quando o tipo comum
// inteiro cabe na prop (`global.variant` vale para o Button); a lista dos
// valores aceitos quando só um subconjunto cabe (o Card não tem `text`, o campo
// só tem `outlined`; `false` deixa a peça fora da global); `false` quando nenhum
// valor comum cabe ou a prop não é do vocabulário. O tipo obriga a lista a ser
// subconjunto do vocabulário comum e do tipo da prop. `"scalar"` é para a prop
// que aceita todo valor simples comum, mas não o objeto por breakpoint (a
// `density` dos campos): o objeto da global avisa e deixa a peça no padrão.
type GlobalRule<C extends KitComponentName, K> = K extends keyof VocabularyDefaults
  ? VocabularyDefaults[K] extends NonNullable<
      KitComponentDefaults[C][K & keyof KitComponentDefaults[C]]
    >
    ? true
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
  AppShell: { variant: false, layout: false, mobileBreakpoint: false, scroll: false },
  AutocompleteField: {},
  BottomNav: {},
  Breadcrumbs: { maxItems: false },
  Button: { variant: true, color: false, rounded: true, size: false, block: false },
  ButtonToggle: {
    variant: ["outlined", "tonal", "text"],
    color: false,
    rounded: true,
    density: true,
  },
  Card: { variant: ["outlined", "flat", "tonal", "plain"], density: true, defaults: false },
  CheckboxField: {},
  Chip: { variant: ["flat", "tonal", "outlined", "text"], color: false, density: true },
  ChipGroup: { variant: true, color: false, density: true, filter: false },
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
  Dialog: { size: false, mobile: false, fullscreen: false, closable: false },
  Drawer: { mode: false, expandOnHover: false, submenu: false },
  Field: {
    variant: ["outlined"],
    density: "scalar",
    rounded: true,
    requiredMark: false,
    clearable: false,
  },
  FileField: {},
  FormBuilder: { validateOn: false },
  FormDialog: { confirmOnClose: false, size: false, validateOn: false },
  List: { density: true, columns: false, empty: false },
  ListItem: { density: true },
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
  QueryState: { empty: false, errorMessage: false },
  RadioField: {},
  Row: { gap: false },
  Col: {},
  SaveBar: { placement: false },
  SelectField: {},
  Skeleton: { density: "scalar" },
  SliderField: {},
  SplitLayout: { asideWidth: false, asideSide: false, stackBelow: false, stickyOffset: false },
  Stack: { gap: false },
  Stepper: { layout: false, clickable: false, actions: false, keepMounted: false },
  SwitchField: {},
  TableFilters: { collapse: false, fieldColumns: false },
  Tabs: { variant: false, keepMounted: false, direction: false, align: false },
  Toast: {},
  Tooltip: { delay: false, align: false },
  TruncatedText: {},
};

// O conjunto das peças com estado nas classes mora com a soma das classes.
export { classStateComponents } from "./kit-defaults-classes";

// Do nível mais externo (os `defaults` do `KitProvider`) ao mais interno.
const KitDefaultsContext = createContext<readonly KitDefaults[]>([]);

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
 * interno substituem os de fora; `className` e `classNames` somam às de fora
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
 * do nível mais interno que a define (`null` conta como definido).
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
  }
  if (hidden) {
    resolved.className = cn(resolved.className as string | undefined, hidden);
  }
  // Só chaves de `KitComponentDefaults[C]` foram preenchidas, com valores
  // desse tipo, e a restrição de `P` garante que as props os aceitam.
  return resolved as P;
}

/**
 * A classe do `hide` da peça: o da instância ou, sem ele, o do nível mais
 * interno que o define, pelo escopo e o breakpoint de celular em vigor. Para a
 * peça que aplica o `hide` só em parte dos modos (a `Drawer` temporária não se
 * esconde): ela passa `hide: false` ao `useKitDefaults` e usa esta classe onde
 * vale.
 *
 * @internal
 */
export function useHideFromDefaults(component: KitComponentName, hide: HideValue | undefined) {
  return useResolvedHide(component, hide, useContext(KitDefaultsContext));
}

function useResolvedHide(
  component: KitComponentName,
  given: HideValue | undefined,
  levels: readonly KitDefaults[],
): string {
  const hide = (given ?? defaultFor(levels, component, "hide", false)) as HideValue | undefined;
  return useHideClass(hide, `${component}.hide`);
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
