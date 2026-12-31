import type {
  ComponentPropsWithoutRef,
  ComponentType,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import type { FieldValues, Path } from "react-hook-form";

import type { KitDensity, KitRounded } from "../../foundations/vocabulary";
import type { Responsive } from "../../lib/breakpoints";
import type { ClassNames, SlotProps, StateAttribute } from "../../lib/customization";
import type { ColorFormat } from "../../lib/color";
import type { MaskPattern } from "../../lib/masks";
import { sliderParts } from "../../primitives/slider";
import type { SliderScaleConfig } from "./fields/slider-scale";
import type { ChipProps, ChipVariant } from "../content/chip/chip";
import type { ListItemProps } from "../data/list/list-item";
import type { TreeViewItem, TreeViewProps } from "../data/tree-view/tree-view";
import type { PopoverProps } from "../overlay/popover/popover";

/**
 * Partes da moldura de todo campo (`FieldFrame` e `FieldBox`), chave `Field`
 * nos padrões: `label` (rótulo), `hint` (ajuda), `box` (a moldura dos campos
 * de texto; no `otp`, a de cada casa), `control` (o controle dentro da
 * moldura), `prefix` e `suffix` (os textos fixos), `counter` (o contador) e
 * `error` (o bloco do erro, com o selo "+N"). Cada parte vale onde existe: o
 * checkbox, o switch, o radio, o slider e o arquivo não têm moldura, e só
 * `label`, `hint` e `error` chegam neles.
 */
export const fieldParts = [
  "label",
  "hint",
  "box",
  "control",
  "prefix",
  "suffix",
  "counter",
  "error",
] as const;
export type FieldPart = (typeof fieldParts)[number];

/**
 * Estilo da moldura: `outlined` (padrão) tem o fio de campo em volta;
 * `filled` tem fundo tingido e o fio só embaixo; `tonal` tem fundo tingido,
 * fio apagado em volta e o raio inteiro (com `rounded: "full"`, a pílula
 * preenchida); `solo` tem o fundo tingido sem fio (a borda só no foco e no
 * erro); `underlined` tem só o fio de baixo, sem fundo, sombra nem raio
 * (`rounded` não vale nele).
 */
export const fieldVariants = ["outlined", "filled", "tonal", "solo", "underlined"] as const;

export type FieldVariant = (typeof fieldVariants)[number];

/**
 * Os atributos `data-*` estáveis dos campos (`StateAttribute`): na raiz do
 * campo (rótulo, caixa, ajuda e erro), na `box`, a caixa do controle, e no
 * `counter`.
 */
export const fieldStates = [
  { part: "root", attr: "data-invalid", when: "Campo com erro à vista." },
  { part: ["root", "box"], attr: "data-disabled", when: "Campo desabilitado (`disabled`)." },
  { part: "box", attr: "data-readonly", when: "Campo somente leitura (`readonly`)." },
  {
    part: "box",
    attr: "data-variant",
    values: ["outlined", "filled", "tonal", "solo", "underlined"],
    when: "O estilo da moldura em vigor (`variant`, da config ou dos padrões).",
  },
  {
    part: "root",
    attr: "data-label-placement",
    values: ["hidden", "inline"],
    when: "O rótulo fora do lugar de sempre no `base` (`labelPlacement`); ausente no `top`.",
  },
  {
    part: "counter",
    attr: "data-over",
    when: "O texto passou do limite do `counter` (número).",
  },
] as const satisfies readonly StateAttribute<FieldPart>[];

/**
 * Partes próprias do `select` (chave `SelectField`): a lista aberta, cada
 * opção, cada grupo (`group` das opções) e o cabeçalho do grupo.
 */
export const selectFieldParts = ["popup", "option", "group", "groupLabel"] as const;
export type SelectFieldPart = (typeof selectFieldParts)[number];

/** Os atributos `data-*` estáveis do `select`, em cada opção (os do Base UI). */
export const selectFieldStates = [
  { part: "option", attr: "data-selected", when: "A opção está no valor do campo." },
  { part: "option", attr: "data-disabled", when: "A opção não se escolhe (`disabled`)." },
] as const satisfies readonly StateAttribute<SelectFieldPart>[];

/**
 * Partes próprias do `cascade` (chave `CascadeField`): o painel que o gatilho
 * abre (`popup`), a coluna de cada nível (`column`), cada opção (`option`) e,
 * no celular, a faixa de voltar com o nome do nível (`back`).
 */
export const cascadeFieldParts = ["popup", "column", "option", "back"] as const;
export type CascadeFieldPart = (typeof cascadeFieldParts)[number];

/**
 * Os atributos `data-*` estáveis do `cascade`: no gatilho (a parte `control`)
 * e em cada opção do painel.
 */
export const cascadeFieldStates = [
  {
    part: "control",
    attr: "data-placeholder",
    when: "Sem escolha: o gatilho mostra o placeholder.",
  },
  { part: "control", attr: "data-popup-open", when: "O painel está aberto." },
  { part: "option", attr: "data-selected", when: "A opção está no caminho escolhido." },
  {
    part: "option",
    attr: "data-expanded",
    when: "O nível da opção está aberto: a coluna dos filhos dela está à vista.",
  },
  { part: "option", attr: "data-disabled", when: "A opção não se escolhe (`disabled`)." },
  {
    part: "option",
    attr: "data-loading",
    when: "Buscando os filhos da opção (`loadChildren`).",
  },
] as const satisfies readonly StateAttribute<FieldPart | CascadeFieldPart>[];

/**
 * Opção do campo de cascata: a opção da família (`value`, `label`,
 * `textValue`, `description`, `icon` e `disabled`, com o motivo em texto)
 * mais os filhos dela, que são o nível seguinte.
 */
export interface CascadeOption extends Pick<
  FieldOption,
  "value" | "label" | "textValue" | "description" | "icon" | "disabled"
> {
  /** O nível seguinte. Sem filhos (nem `hasChildren`), a opção é folha. */
  children?: readonly CascadeOption[];
  /** Tem filhos que ainda não vieram: entrar na opção chama o `loadChildren` do campo. */
  hasChildren?: boolean;
}

/**
 * Partes próprias do `autocomplete` (chave `AutocompleteField`): a lista
 * aberta (`popup`), o cabeçalho e o rodapé dela (`popupHeader`,
 * `popupFooter`), cada opção, cada Chip do `multiple` e o texto da lista
 * vazia.
 */
export const autocompleteFieldParts = [
  "popup",
  "popupHeader",
  "popupFooter",
  "option",
  "chip",
  "empty",
] as const;
export type AutocompleteFieldPart = (typeof autocompleteFieldParts)[number];

/**
 * Os atributos `data-*` estáveis do `autocomplete`: o painel aberto, na
 * moldura, e os de cada opção (os do Base UI).
 */
export const autocompleteFieldStates = [
  { part: "box", attr: "data-open", when: "O painel de sugestões está aberto." },
  { part: "option", attr: "data-selected", when: "A opção está no valor do campo." },
  { part: "option", attr: "data-disabled", when: "A opção não se escolhe (`disabled`)." },
] as const satisfies readonly StateAttribute<FieldPart | AutocompleteFieldPart>[];

/**
 * Partes próprias do `search` (chave `SearchField`): o painel de sugestões
 * (`popup`), o cabeçalho e o rodapé dele (`popupHeader`, `popupFooter`), o
 * rótulo de cada grupo (`group`), cada sugestão (`option`), o botão que a tira
 * (`remove`), o texto do painel sem sugestões (`empty`) e o fundo sobre o
 * conteúdo da casca (`backdrop`).
 */
export const searchFieldParts = [
  "popup",
  "popupHeader",
  "popupFooter",
  "group",
  "option",
  "media", // a casa de 32px da mídia do item padrão
  "remove",
  "empty",
  "backdrop",
] as const;
export type SearchFieldPart = (typeof searchFieldParts)[number];

/** Os `data-*` próprios da busca, além dos de todo campo (`fieldStates`). */
export const searchFieldStates = [
  { part: "box", attr: "data-open", when: "O painel de sugestões está aberto." },
  {
    part: "popup",
    attr: "data-empty",
    when: "O painel está sem sugestões (o vazio, o “Buscando…” ou só o cabeçalho e o rodapé).",
  },
  { part: "option", attr: "data-disabled", when: "A sugestão não se escolhe (`disabled`)." },
  { part: "backdrop", attr: "data-open", when: "O painel de sugestões está aberto." },
] as const satisfies readonly StateAttribute<FieldPart | SearchFieldPart>[];

/**
 * Partes próprias da `date` (chave `DateField`): o popover, o calendário
 * dentro dele e, com `presets`, o grupo de atalhos de período (`presets`) e
 * cada atalho (`preset`).
 */
export const dateFieldParts = ["popup", "calendar", "presets", "preset"] as const;
export type DateFieldPart = (typeof dateFieldParts)[number];

/** Os atributos `data-*` estáveis da `date`, em cada atalho de período. */
export const dateFieldStates = [
  { part: "preset", attr: "data-selected", when: "O período do atalho é o valor do campo." },
  {
    part: "preset",
    attr: "data-disabled",
    when: "O período do atalho sai de `min` e `max` ou atravessa um dia bloqueado.",
  },
] as const satisfies readonly StateAttribute<FieldPart | DateFieldPart>[];

/**
 * Partes próprias do `datetime` (chave `DateTimeField`): o popover, o
 * calendário e cada horário da lista ao lado dele.
 */
export const dateTimeFieldParts = ["popup", "calendar", "option"] as const;
export type DateTimeFieldPart = (typeof dateTimeFieldParts)[number];

/** Os atributos `data-*` estáveis do `datetime`, em cada horário da lista. */
export const dateTimeFieldStates = [
  { part: "option", attr: "data-selected", when: "O horário é o do valor do campo." },
] as const satisfies readonly StateAttribute<FieldPart | DateTimeFieldPart>[];

/**
 * Partes próprias do `time` (chave `TimeField`): o painel dos horários
 * (`popup`) e cada horário da lista (`option`).
 */
export const timeFieldParts = ["popup", "option"] as const;
export type TimeFieldPart = (typeof timeFieldParts)[number];

/** Os atributos `data-*` estáveis do `time`, em cada horário da lista. */
export const timeFieldStates = [
  { part: "option", attr: "data-selected", when: "O horário é o valor do campo." },
] as const satisfies readonly StateAttribute<FieldPart | TimeFieldPart>[];

/**
 * Partes próprias do `month` (chave `MonthField`): o painel que o botão do
 * calendário abre (`popup`) e cada célula das grades de meses e de anos
 * (`cell`).
 */
export const monthFieldParts = ["popup", "cell"] as const;
export type MonthFieldPart = (typeof monthFieldParts)[number];

/** Os atributos `data-*` estáveis do `month`, em cada célula da grade. */
export const monthFieldStates = [
  { part: "cell", attr: "data-selected", when: "O mês (ou o ano à vista) é o do valor do campo." },
  { part: "cell", attr: "data-today", when: "O mês (ou o ano) de hoje." },
  { part: "cell", attr: "data-disabled", when: "Fora de `min` e `max`." },
] as const satisfies readonly StateAttribute<FieldPart | MonthFieldPart>[];

/**
 * Partes próprias do `year` (chave `YearField`): o painel (`popup`) e cada
 * ano da grade (`cell`).
 */
export const yearFieldParts = ["popup", "cell"] as const;
export type YearFieldPart = (typeof yearFieldParts)[number];

/** Os atributos `data-*` estáveis do `year`, em cada ano da grade. */
export const yearFieldStates = [
  { part: "cell", attr: "data-selected", when: "O ano é o valor do campo." },
  { part: "cell", attr: "data-today", when: "O ano de hoje." },
  { part: "cell", attr: "data-disabled", when: "Fora de `min` e `max`." },
] as const satisfies readonly StateAttribute<FieldPart | YearFieldPart>[];

/**
 * Partes próprias do `week` (chave `WeekField`): o painel (`popup`) e o
 * calendário dentro dele (`calendar`).
 */
export const weekFieldParts = ["popup", "calendar"] as const;
export type WeekFieldPart = (typeof weekFieldParts)[number];

/** A semana escolhida no `week`, como o `formatValue` a recebe. */
export interface WeekFieldValue {
  /** O ano da semana (o da quinta-feira dela). */
  year: number;
  /** O número da semana, de 1 a 53. */
  week: number;
  /** A segunda-feira da semana, à meia-noite local. */
  from: Date;
  /** O domingo da semana, à meia-noite local. */
  to: Date;
}

/**
 * Partes próprias do `tree-select` (chave `TreeSelectField`): o painel que o
 * gatilho abre (`popup`) e, com `searchable`, a faixa da busca (`search`). As
 * partes da árvore de dentro saem pelo `slotProps.tree` (as `classNames` da
 * `TreeView`).
 */
export const treeSelectFieldParts = ["popup", "search"] as const;
export type TreeSelectFieldPart = (typeof treeSelectFieldParts)[number];

/**
 * Os atributos `data-*` estáveis do `tree-select`, no gatilho (a parte
 * `control`). Os de cada nó são os da `TreeView` (`treeViewStates`).
 */
export const treeSelectFieldStates = [
  {
    part: "control",
    attr: "data-placeholder",
    when: "Sem escolha: o gatilho mostra o placeholder.",
  },
  { part: "control", attr: "data-popup-open", when: "O painel da árvore está aberto." },
] as const satisfies readonly StateAttribute<FieldPart | TreeSelectFieldPart>[];

/**
 * Partes próprias do `tags` (chave `TagsField`): cada etiqueta (`chip`), o
 * painel de sugestões (`popup`), cada sugestão (`option`) e o texto do painel
 * sem sugestões (`empty`).
 */
export const tagsFieldParts = ["chip", "popup", "option", "empty"] as const;
export type TagsFieldPart = (typeof tagsFieldParts)[number];

/** Os atributos `data-*` estáveis do `tags`: o painel aberto, na moldura. */
export const tagsFieldStates = [
  { part: "box", attr: "data-open", when: "O painel de sugestões está aberto." },
] as const satisfies readonly StateAttribute<FieldPart | TagsFieldPart>[];

/**
 * Partes próprias do `mentions` (chave `MentionsField`): o realce de cada
 * menção no texto (`mention`), a lista de sugestões (`popup`), cada sugestão
 * (`option`) e o texto da lista sem sugestões (`empty`).
 */
export const mentionsFieldParts = ["mention", "popup", "option", "empty"] as const;
export type MentionsFieldPart = (typeof mentionsFieldParts)[number];

/**
 * Os atributos `data-*` estáveis do `mentions`: a lista aberta, na moldura, e
 * os de cada sugestão.
 */
export const mentionsFieldStates = [
  { part: "box", attr: "data-open", when: "A lista de sugestões está aberta." },
  {
    part: "option",
    attr: "data-highlighted",
    when: "A sugestão em destaque: Enter ou Tab a escolhe.",
  },
  { part: "option", attr: "data-disabled", when: "A sugestão não se escolhe (`disabled`)." },
] as const satisfies readonly StateAttribute<FieldPart | MentionsFieldPart>[];

/**
 * Partes próprias do `color` (chave `ColorField`): a amostra da cor na
 * moldura (`swatch`), o painel (`popup`), a área de saturação e brilho
 * (`area`), os trilhos de matiz e de transparência (`slider`), o marcador de
 * cada um (`thumb`), a paleta (`swatches`) e cada cor dela (`swatchOption`).
 */
export const colorFieldParts = [
  "swatch",
  "popup",
  "area",
  "slider",
  "thumb",
  "swatches",
  "swatchOption",
] as const;
export type ColorFieldPart = (typeof colorFieldParts)[number];

/** Os atributos `data-*` estáveis do `color`. */
export const colorFieldStates = [
  { part: "swatch", attr: "data-empty", when: "O campo não tem cor (ou o texto não é uma cor)." },
  { part: "swatchOption", attr: "data-selected", when: "A cor da paleta é o valor do campo." },
  {
    part: "slider",
    attr: "data-channel",
    values: ["hue", "alpha"],
    when: "O que o trilho move: o matiz ou a transparência.",
  },
] as const satisfies readonly StateAttribute<FieldPart | ColorFieldPart>[];

/** Uma cor da paleta do `color`: o texto da cor, ou a cor com o nome que o leitor de tela diz. */
export type ColorSwatch = string | { value: string; label: string };

/** Partes próprias do `file` (chave `FileField`): a área de soltar e cada arquivo da lista. */
export const fileFieldParts = ["dropzone", "file"] as const;
export type FileFieldPart = (typeof fileFieldParts)[number];

/** Os atributos `data-*` estáveis do `file`, na área de soltar. */
export const fileFieldStates = [
  { part: "dropzone", attr: "data-readonly", when: "Campo somente leitura (`readonly`)." },
  {
    part: "dropzone",
    attr: "data-dragging",
    when: "Há arquivo sendo arrastado sobre a área (e ela aceita soltar).",
  },
] as const satisfies readonly StateAttribute<FileFieldPart>[];

/**
 * Parte própria do `otp` (chave `OtpField`): a moldura de cada casa, depois
 * do `box` da chave `Field` (que vale para toda moldura).
 */
export const otpFieldParts = ["cell"] as const;
export type OtpFieldPart = (typeof otpFieldParts)[number];

/** Os atributos `data-*` estáveis do `otp`, em cada casa (a moldura dela). */
export const otpFieldStates = [
  { part: "cell", attr: "data-disabled", when: "Campo desabilitado (`disabled`)." },
  { part: "cell", attr: "data-readonly", when: "Campo somente leitura (`readonly`)." },
  {
    part: "cell",
    attr: "data-variant",
    values: ["outlined", "filled", "tonal", "solo", "underlined"],
    when: "O estilo da moldura em vigor (`variant`, da config ou dos padrões).",
  },
] as const satisfies readonly StateAttribute<OtpFieldPart>[];

/** Partes próprias do `slider` (chave `SliderField`): as do primitivo `Slider`. */
export const sliderFieldParts = sliderParts;
export type SliderFieldPart = (typeof sliderFieldParts)[number];

/**
 * Partes próprias do `radio` (chave `RadioField`): a linha de cada opção, o
 * `control` (o círculo de cada opção, o `role="radio"`; marcado leva
 * `data-checked`, e o ponto fica em `data-slot="radio-group-dot"` dentro de
 * `radio-group-indicator`), o rótulo dela e a linha de apoio (a descrição ou
 * o motivo do `disabled`).
 */
export const radioFieldParts = ["option", "control", "optionLabel", "optionDescription"] as const;
export type RadioFieldPart = (typeof radioFieldParts)[number];

/** A forma das opções do `radio`: em linha (`list`) ou em cartões (`cards`). */
export type RadioFieldLayout = "list" | "cards";

/** O lado do botão no cartão do `radio`: `start` ou `end` (lógicos, seguem o RTL). */
export type RadioIndicatorPlacement = "start" | "end";

/**
 * A forma das opções do `radio`, em união: o `indicatorPlacement` só existe
 * com `layout: "cards"`.
 */
export type RadioFieldLayoutConfig =
  | {
      /** A linha com o botão antes do texto (padrão). */
      layout?: "list";
      indicatorPlacement?: never;
    }
  | {
      /**
       * Cada opção é um cartão clicável inteiro, com o rótulo como título, a
       * `description` como linha de apoio e a borda em destaque quando
       * marcado. Com `inline`, os cartões ficam lado a lado a partir de `md`.
       *
       * @example layout: "cards"
       */
      layout: "cards";
      /**
       * O lado do botão no cartão: `end` (padrão, no fim) ou `start` (no
       * começo). Lógicos: no RTL, `end` fica à esquerda. Sai em
       * `data-indicator-placement` na raiz.
       *
       * @example layout: "cards", indicatorPlacement: "start"
       */
      indicatorPlacement?: RadioIndicatorPlacement;
    };

/** Os atributos `data-*` estáveis do `radio`. */
export const radioFieldStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["list", "cards"],
    when: "A forma das opções (`layout`).",
  },
  {
    part: "root",
    attr: "data-indicator-placement",
    values: ["start", "end"],
    when: 'O lado do botão no cartão (`indicatorPlacement`); só com `layout="cards"`.',
  },
  { part: "option", attr: "data-checked", when: "A opção é a escolhida." },
] as const satisfies readonly StateAttribute<RadioFieldPart>[];

/**
 * Partes próprias do `checkbox` (chave `CheckboxField`): a caixa de marcar e,
 * no grupo (com `options`), a linha de cada opção, o rótulo dela, a linha de
 * apoio (a descrição ou o motivo do `disabled`) e a linha da caixa mestre
 * (`selectAll`, com a contagem). O `control` da chave `Field` não chega nele
 * (é o controle dentro da moldura).
 */
export const checkboxFieldParts = [
  "control",
  "option",
  "optionLabel",
  "optionDescription",
  "selectAll",
] as const;
export type CheckboxFieldPart = (typeof checkboxFieldParts)[number];

/**
 * Parte própria do `switch` (chave `SwitchField`): o interruptor. O `control`
 * da chave `Field` não chega nele (é o controle dentro da moldura).
 */
export const switchFieldParts = ["control"] as const;
export type SwitchFieldPart = (typeof switchFieldParts)[number];

/**
 * Largura do campo na grade de 12 colunas. No `colSpan`, o número vale a
 * partir de `md` (abaixo, a linha inteira); o objeto dá um valor por breakpoint
 * (`{ base: 12, sm: 6, lg: 4 }`), e sem `base` o campo ocupa a linha abaixo
 * do primeiro breakpoint dado; `{ mobile: 6 }` vale abaixo do breakpoint de
 * celular, e acima o campo volta à linha inteira. Dentro de um escopo de
 * contêiner (`Drawer`, painel do `SplitLayout`; `Card` e `Dialog` por opt-in), os breakpoints são
 * os do contêiner.
 */
export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * Valor de uma opção: texto ou número. O formulário guarda o valor com o tipo
 * original (o número `42` continua número no envio) e compara com
 * `Object.is`: o texto `"42"` não casa com a opção `42`.
 */
export type FieldOptionValue = string | number;

/**
 * Opção de select, radio, checkbox e autocomplete. O `value` é o que vai no
 * formulário. `T` é o objeto da API de onde a opção saiu (`item`).
 */
export interface FieldOption<T = unknown> {
  value: FieldOptionValue;
  /**
   * Rótulo da opção; aceita nó (ícone, selo, ênfase). Quando não é texto, dê
   * o `textValue`: o select o usa no gatilho e na busca por letra, e o
   * autocomplete, no texto do campo e no filtro.
   */
  label: ReactNode;
  /**
   * O texto da opção quando o `label` é nó. Vira também o nome acessível da
   * opção: o que mais o nó desenha (um selo "novo") não entra no nome.
   */
  textValue?: string;
  /** Texto de apoio sob o rótulo da opção, em `text-meta`. */
  description?: ReactNode;
  /**
   * Ícone antes do rótulo, no desenho padrão dos quatro campos (decorativo:
   * `aria-hidden`). Com `renderItem`, quem desenha decide.
   */
  icon?: ReactNode;
  /**
   * Não se escolhe: a opção aparece esmaecida, com `aria-disabled`. Um texto
   * é o motivo, que aparece legível como a linha de apoio da opção (no lugar
   * da `description`) e é lido junto com o nome.
   */
  disabled?: boolean | string;
  /**
   * Cabeçalho do grupo na lista do `select`: as opções do mesmo grupo ficam
   * juntas num `role="group"` com esse nome, na ordem da primeira aparição.
   * Texto, ou nó com o texto (`FieldOptionGroup`). O radio e o autocomplete
   * não agrupam.
   */
  group?: string | FieldOptionGroup;
  /**
   * O objeto original da API, quando as `options` são lidas por
   * `optionLabel`/`optionValue`: o `renderItem` chega ao avatar e aos dados
   * dele. Vazio nas opções no formato do kit e nos textos.
   */
  item?: T;
}

/**
 * Cabeçalho de grupo em nó (ícone, selo, ênfase): o `label` desenha e o
 * `textValue` é o nome do grupo para o leitor de tela e a chave que junta as
 * opções (as do mesmo `textValue` ficam no mesmo grupo). Declare uma vez e
 * repita o objeto nas opções.
 *
 * @example
 * const bebidas = { label: <><CupIcon aria-hidden /> Bebidas</>, textValue: "Bebidas" };
 * options: [{ value: "cafe", label: "Café", group: bebidas }]
 */
export interface FieldOptionGroup {
  label: ReactNode;
  textValue: string;
}

/**
 * Estado de uma opção para o `renderItem` (select, radio, checkbox e
 * autocomplete).
 */
export interface FieldOptionState {
  /** A opção está no valor do campo. */
  selected: boolean;
  /**
   * Destaque do teclado ou do ponteiro (select e autocomplete): Enter a
   * escolhe. No radio e no checkbox, sempre `false`.
   */
  active: boolean;
  /** A opção não se escolhe (`disabled` da opção ou do campo). */
  disabled: boolean;
}

/**
 * Desenha o conteúdo de uma opção (ícone, avatar, componente próprio); o
 * padrão é o desenho do kit. O papel de opção, o teclado e a escolha seguem
 * do campo; no radio e no checkbox, o controle e o `<label>` também (o nó
 * é o texto ao lado do controle).
 *
 * @example
 * renderItem: (option, { selected }) => (
 *   <ListItem density="compact" title={option.label} selected={selected} />
 * )
 */
export type FieldOptionRender<T = unknown> = (
  option: FieldOption<T>,
  state: FieldOptionState,
) => ReactNode;

/**
 * Opções como lista de objetos do kit (`FieldOption`), de textos (`"Pago"` é
 * valor e rótulo) ou de objetos da API, lidos por `optionLabel` e
 * `optionValue`.
 */
export type FieldOptions<T = unknown> = readonly FieldOption[] | readonly string[] | readonly T[];

/**
 * Como ler o rótulo e o valor de cada objeto da API em `options`: o nome de
 * uma chave (`"nome"`, `"id"`) ou uma função do item. Sem eles, o item segue
 * o formato `FieldOption` (`label` e `value`).
 */
export interface FieldOptionAccessors<T = never> {
  optionLabel?: keyof T | ((item: T) => string);
  optionValue?: keyof T | ((item: T) => FieldOptionValue);
}

/**
 * As opções na config do `FormBuilder`: a lista não tem tipo próprio de item
 * (a config é uma união), então a chave é qualquer texto e a função anota o
 * item (`(cliente: Cliente) => cliente.nome`). O campo convencional
 * (`SelectField` e afins) infere o tipo do item e confere as chaves.
 */
interface OptionsConfig extends FieldOptionAccessors {
  options: FieldOptions<object>;
}

interface DefaultOpenConfig {
  /**
   * A lista (no `date`, o calendário) começa aberta ao montar; depois, abre e
   * fecha como sempre. Não abre com `readonly` nem `disabled`. Padrão `false`.
   */
  defaultOpen?: boolean;
}

/**
 * O que o conteúdo em função do painel de sugestões (`popupHeader`,
 * `popupFooter`) recebe para agir no campo, sem estado no app.
 */
export interface FieldPopupControls {
  /** O texto no campo. */
  value: string;
  /** Fecha o painel; o foco volta ao campo. */
  close: () => void;
  /**
   * Apaga o texto digitado; o foco volta ao campo. No `autocomplete`, a
   * escolha feita (o valor) fica: sem texto digitado por cima dela, o campo
   * segue mostrando o rótulo da escolha.
   */
  clear: () => void;
  /** Põe o foco no campo. */
  focusInput: () => void;
}

/**
 * Conteúdo do cabeçalho ou do rodapé do painel de sugestões: um nó ou uma
 * função que recebe os `FieldPopupControls`. Fica fora da lista (não é lido
 * ao andar pelas setas) e é alcançável pelo Tab a partir do campo.
 */
export type FieldPopupContent = ReactNode | ((controls: FieldPopupControls) => ReactNode);

/** Cabeçalho e rodapé do painel de sugestões (`autocomplete`, `search`). */
interface PopupContentConfig {
  /**
   * Fixo no topo do painel, acima da lista (que rola): um título, uma ação
   * ("Limpar recentes"). Com Tab, o foco vai do campo às ações dele; Esc ou
   * Shift+Tab voltam ao campo.
   */
  popupHeader?: FieldPopupContent;
  /** Fixo no pé do painel, abaixo da lista. Mesmo teclado do `popupHeader`. */
  popupFooter?: FieldPopupContent;
}

/**
 * Uma sugestão do `search`. Rótulo em nó pede `textValue`.
 *
 * @example { id: "p1", label: "Caneca esmaltada", description: "Cozinha", href: "/produtos/p1" }
 */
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
  /**
   * Grupo: os do mesmo `group` ficam juntos, com o nome, na ordem da primeira
   * aparição. Texto, ou nó com o texto (`FieldOptionGroup`).
   */
  group?: string | FieldOptionGroup;
  /** Não se escolhe; texto é o motivo, mostrado e lido junto do item. */
  disabled?: boolean | string;
  /** A pessoa pode tirar a sugestão da lista (uma busca recente): ver `onItemRemove`. */
  removable?: boolean;
}

/** O que o `renderItem` do `search` recebe além do item. */
export interface SearchItemState {
  /** Destacado (seta ou ponteiro): Enter o escolhe. */
  highlighted: boolean;
  /** O texto que gerou as sugestões (o último `onQueryChange`). */
  query: string;
}

/** Atributos e eventos por sugestão (`itemProps`): os do papel `option` ficam com o kit. */
export type SearchItemNativeProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "id" | "children" | "aria-selected" | "aria-disabled"
>;

/**
 * As subpeças do `search`, além das da moldura: o `ListItem` da sugestão
 * padrão (sem `renderItem`).
 */
export interface SearchFieldSlotProps extends InputSlotProps {
  /** O `ListItem` da sugestão padrão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
}

interface RenderItemConfig {
  /**
   * Desenha o conteúdo de cada opção (ver `FieldOptionRender`). O padrão é o
   * desenho do kit: o rótulo e, sob ele, a descrição ou o motivo.
   */
  renderItem?: FieldOptionRender;
}

/**
 * As subpeças do kit que a moldura de todo campo desenha, para o `slotProps`
 * da config. Somam às do kit e vencem os padrões da subpeça (`Popover`).
 */
export interface FieldSlotProps {
  /** O popover dos demais erros (o selo "+N"): `side`, `align`, `className`, `classNames`. */
  popover: Pick<PopoverProps, "side" | "align" | "className" | "classNames">;
}

/**
 * Os atributos nativos do controle de texto que o kit não decide: limite de
 * caracteres, preenchimento automático, teclado e tecla Enter do celular,
 * correção e `data-*`. Os que o kit controla (valor, `id`, `aria-*`, eventos)
 * ficam com ele. Num campo com máscara, o `inputMode` daqui vence o do preset.
 *
 * @example slotProps: { input: { maxLength: 20, enterKeyHint: "send" } }
 */
export type FieldInputProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  | "maxLength"
  | "minLength"
  | "autoComplete"
  | "autoCapitalize"
  | "autoCorrect"
  | "spellCheck"
  | "enterKeyHint"
  | "inputMode"
> & { [key: `data-${string}`]: string | undefined };

/**
 * As subpeças dos campos de texto (texto, área de texto, número, moeda,
 * segredo, busca e autocomplete), além das da moldura: o `input` (ou o
 * `textarea`), com os atributos nativos de `FieldInputProps`.
 */
export interface InputSlotProps extends FieldSlotProps {
  /** Atributos nativos do controle (`maxLength`, `autoComplete`, `enterKeyHint`…). */
  input: FieldInputProps;
}

/**
 * As subpeças do `select`, além das da moldura: o `ListItem` da opção padrão
 * (sem `renderItem`).
 */
export interface SelectFieldSlotProps extends FieldSlotProps {
  /** O `ListItem` da opção padrão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
}

/**
 * As subpeças do `tree-select`, além das da moldura: a `TreeView` do painel.
 */
export interface TreeSelectFieldSlotProps extends FieldSlotProps {
  /**
   * A árvore do painel: `density`, `guides`, `className` e `classNames` (as
   * partes da `TreeView`: `row`, `label`, `checkbox`…).
   */
  tree: Pick<TreeViewProps, "density" | "guides" | "className" | "classNames">;
}

/**
 * As subpeças do `autocomplete`, além das da moldura: o `ListItem` da opção
 * padrão (sem `renderItem`) e do item "Criar", e o `Chip` de cada escolha do
 * `multiple`.
 */
export interface AutocompleteFieldSlotProps extends InputSlotProps {
  /** O `ListItem` da opção padrão e do "Criar": `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
  /** O `Chip` de cada escolha do `multiple`: `variant`, `color`, `density`, `className`, `classNames`. */
  chip: Pick<ChipProps, "color" | "density" | "className" | "classNames"> & {
    /** O chip das escolhas fecha: `plain` (sem fundo nem fio) não vale nele. */
    variant?: Exclude<ChipVariant, "plain">;
  };
}

/**
 * As subpeças do `tags`, além das da moldura: o `Chip` de cada etiqueta e o
 * `ListItem` de cada sugestão.
 */
export interface TagsFieldSlotProps extends InputSlotProps {
  /** O `ListItem` de cada sugestão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
  /** O `Chip` de cada etiqueta: `variant`, `color`, `density`, `className`, `classNames`. */
  chip: Pick<ChipProps, "color" | "density" | "className" | "classNames"> & {
    /** O chip da etiqueta fecha: `plain` (sem fundo nem fio) não vale nele. */
    variant?: Exclude<ChipVariant, "plain">;
  };
}

/**
 * As subpeças do `mentions`, além das da moldura: o `ListItem` de cada
 * sugestão (sem `renderItem`).
 */
export interface MentionsFieldSlotProps extends InputSlotProps {
  /** O `ListItem` de cada sugestão: `density`, `className`, `classNames`. */
  listItem: Pick<ListItemProps, "density" | "className" | "classNames">;
}

/**
 * De onde vêm as sugestões de um gatilho do `mentions`: uma lista fixa
 * (opções do kit ou textos), filtrada no próprio campo pelo que foi digitado
 * depois do gatilho, sem caixa nem acento; ou o servidor, por uma função que
 * recebe esse texto (vazio logo depois do gatilho) e devolve as opções. Vale
 * a resposta da busca mais recente.
 */
export type MentionSource =
  readonly FieldOption[] | readonly string[] | ((query: string) => Promise<FieldOption[]>);

/** Onde fica o rótulo do campo (`labelPlacement`). */
export type FieldLabelPlacement = "top" | "hidden" | "inline";

/**
 * `P`: as partes próprias do tipo do campo, além das da moldura (`FieldPart`).
 * `S`: as subpeças do `slotProps`.
 */
interface FieldBase<V extends FieldValues, P extends string = never, S = FieldSlotProps> {
  name: Path<V>;
  /** Classes da célula do campo na grade do `FormBuilder`. */
  className?: string;
  /**
   * Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões)
   * e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo).
   * Somam às do kit e às dos padrões; no conflito, vence a da config.
   */
  classNames?: ClassNames<FieldPart | P>;
  /**
   * Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no
   * `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no
   * conflito, vence a da config.
   *
   * @example slotProps: { popover: { align: "start" } }
   */
  slotProps?: SlotProps<S>;
  /**
   * Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado
   * ao controle: o nome acessível é o texto que ele renderiza.
   */
  label: ReactNode;
  /** Texto de apoio sob o campo; entra na descrição acessível do controle. */
  hint?: ReactNode;
  /**
   * Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o
   * leitor de tela (a busca em pílula, o campo de uma barra), e o controle
   * segue com o nome; `inline` ao lado do controle, na mesma linha (barra de
   * filtros). A ajuda e o erro seguem embaixo. Por breakpoint
   * (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor
   * (tela ou contêiner); o `data-label-placement` leva o valor do `base`.
   * Padrão do app pela chave `Field` do `KitDefaults`.
   *
   * @example <SearchField label="Buscar músicas" labelPlacement="hidden" />
   */
  labelPlacement?: Responsive<FieldLabelPlacement>;
  placeholder?: string;
  /** Largura na grade (ver `ColSpan`): `6`, ou por breakpoint, `{ base: 12, sm: 6, lg: 4 }`. */
  colSpan?: ColSpan | Responsive<ColSpan>;
  /**
   * Função pura dos valores: `false` esconde o campo e o tira da validação.
   * Não é linguagem de regras: nada de efeito entre campos.
   */
  show?: (values: V) => boolean;
  /**
   * Obrigatório por condição, sem `superRefine` no schema: uma função pura
   * dos valores, como o `show` (`(values) => values.tipo === "pj"`). Quando
   * devolve `true` (ou a mensagem do erro, em texto), o campo ganha o
   * `aria-required` e a marca do rótulo (onde o `requiredMark` está ligado),
   * e o envio reprova se ele estiver vazio (sem valor, texto vazio ou lista
   * vazia) com a mensagem dada ou a do kit ("Preencha
   * este campo."). No schema, o campo fica `.optional()`: o obrigatório fixo
   * continua vindo do schema, e as outras regras dele seguem valendo.
   *
   * Aceita também `true` ou um texto fixos, para o form do app
   * (`FormSections`), que não tem schema: lá liga só a marca e o
   * `aria-required`; a validação é a do app. Não vale em campo de seção
   * repetível.
   *
   * @example
   * { name: "cnpj", type: "text", label: "CNPJ", required: (v) => v.tipo === "pj" && "Informe o CNPJ da empresa" }
   */
  required?: boolean | string | ((values: V) => boolean | string);
  /**
   * Desabilitado: o controle esmaece e não recebe foco nem edição. Aceita uma
   * função pura dos valores, como o `show` (`(values) => values.tipo === "pf"`).
   * O valor continua no formulário e vai no envio; só esconder (`show`) o tira.
   * O `disabled` do `FormBuilder` vale para todos os campos.
   *
   * A validação do schema continua valendo para o campo desabilitado: um
   * campo obrigatório que fica desabilitado e vazio bloqueia o envio com um
   * erro que a pessoa não consegue corrigir. Torne-o opcional no schema
   * (`.optional()` ou `superRefine`) para o caso em que ele fica desabilitado;
   * em desenvolvimento, o kit avisa no console quando isso acontece.
   */
  disabled?: boolean | ((values: V) => boolean);
  /**
   * Só leitura: não editável e não esmaecido (diferente de desabilitado). O
   * controle segue focável e o valor pode ser selecionado; nos campos com
   * moldura, o fio troca o cheio pelo tracejado e o botão de limpar some. O
   * `readonly` do `FormBuilder` vale para todos os campos.
   */
  readonly?: boolean;
  /**
   * Controle próprio no lugar do controle do `type`. O valor continua passando
   * pelo formulário (validação, estado de alterado, `show`); o `type` segue
   * dizendo que valor é esse. Ver `CustomFieldProps`.
   */
  component?: ComponentType<CustomFieldProps>;
  /**
   * Só com `component`: o próprio componente desenha rótulo, ajuda e erros.
   * Sem ele, o `FormBuilder` desenha os três em volta do componente, com o
   * rótulo ligado ao `id`.
   */
  customErrorHandling?: boolean;
}

/**
 * O que o `component` de um campo recebe. O controle focável leva o `id`: é
 * nele que o rótulo se liga e que o foco chega quando o envio acha um erro.
 */
export interface CustomFieldProps {
  id: string;
  /** Caminho do campo no formulário (`contatos.0.email`). */
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  /** Erros do campo, na ordem do schema; `undefined` sem erro. */
  error?: string[];
  /**
   * Sem `customErrorHandling`: os `id` da ajuda e dos erros que o FormBuilder
   * desenha, para o `aria-describedby` do controle que leva o `id`.
   * `undefined` com `customErrorHandling` (o componente desenha os dele) ou
   * sem ajuda nem erro.
   */
  describedBy: string | undefined;
  /** Já resolvido: o `disabled` do formulário ou o do campo (função dos valores). */
  disabled: boolean;
  /** Já resolvido: o `readonly` do formulário ou o do campo. */
  readonly: boolean;
}

/**
 * Aparência da moldura dos campos de texto (vocabulário do kit). Os campos de
 * marcar (checkbox, switch, radio) e o slider não têm moldura e não a aceitam.
 */
export interface FieldBoxStyle {
  /**
   * Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido
   * e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio
   * inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido
   * sem fio (a borda só no foco e no erro); `underlined`, só o
   * fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com
   * aviso em dev).
   *
   * @default "outlined"
   */
  variant?: FieldVariant;
  /**
   * Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem
   * a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da
   * subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita
   * valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por
   * CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é
   * token (`--density-<densidade>-field-height`): o tema do app a troca no
   * CSS, sem prop (um campo de toque também na tela larga).
   *
   * @example
   * <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} />
   */
  density?: Responsive<KitDensity>;
  /** Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. */
  rounded?: KitRounded;
  /** Ícone antes do controle, dentro da moldura. Decorativo. */
  prependIcon?: ReactNode;
  /** Ícone depois do controle, dentro da moldura. Decorativo. */
  appendIcon?: ReactNode;
  /**
   * Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP",
   * um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes
   * do controle; `appendInner` fica depois do controle (e do "Limpar"), antes
   * do `appendIcon`. Clicar num botão ou campo deles não move o foco para o
   * controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que
   * for interativo.
   */
  slots?: { prependInner?: ReactNode; appendInner?: ReactNode };
  /**
   * Carregando (opções, validação no servidor): um traço percorre a borda da
   * moldura e o controle fica `aria-busy`. O campo segue editável.
   */
  loading?: boolean;
}

/** As props da moldura que aceitam valor por breakpoint. */
export const fieldBoxResponsiveProps = ["density"] as const;

/** As props de todo campo (a moldura em volta do controle) que aceitam valor por breakpoint. */
export const fieldResponsiveProps = ["labelPlacement"] as const;

/*
 * Props comuns dos campos de texto (os que têm moldura). `hint`, `label`,
 * `disabled` e `readonly` valem para todo campo (`FieldBase`); as demais, por
 * campo:
 *
 * | prop               | text | textarea | number | currency | select | autocomplete | date | secret |
 * | ------------------ | ---- | -------- | ------ | -------- | ------ | ------------ | ---- | ------ |
 * | `clearable`        | sim  | sim      | sim    | sim      | sim    | sim          | sim  | —      |
 * | `counter`          | sim  | sim      | —      | —        | —      | —            | —    | —      |
 * | `prefix`/`suffix`  | sim  | —        | sim    | —        | —      | —            | —    | —      |
 * | `mask`             | sim  | —        | —      | —        | —      | —            | —    | —      |
 *
 * O `otp` tem uma moldura por casa e aceita só `variant`, `density` e `rounded`.
 */

interface ClearableConfig {
  /**
   * Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há
   * valor (e o campo não é `readonly`). Limpa pelo formulário (validação e
   * estado de alterado acompanham) e devolve o foco ao controle. O padrão do
   * app vem da chave `Field` do `KitDefaults` (`clearable`); a config do
   * campo vence, inclusive com `false`.
   */
  clearable?: boolean;
}

interface CounterConfig {
  /**
   * Contador de caracteres sob o campo: `true` mostra quantos há; um número
   * mostra "atual/máximo". Só mostra: o limite em si é regra do schema
   * (`max`), e o campo não corta a digitação. Acima do número, o contador
   * fica `text-destructive` e leva `data-over`.
   */
  counter?: boolean | number;
}

interface AffixConfig {
  /**
   * Texto fixo antes do valor, dentro da moldura (`R$`, `https://`). Não faz
   * parte do valor; entra na descrição acessível do controle.
   */
  prefix?: ReactNode;
  /** Texto fixo depois do valor (`kg`, `%`), com as mesmas regras do `prefix`. */
  suffix?: ReactNode;
}

interface RangeConfig {
  min?: number;
  max?: number;
  /** Quanto as setas (botões e teclado) andam; padrão 1. Param em `min` e `max`. */
  step?: number;
}

interface MaskConfig {
  /**
   * Máscara da digitação: um preset (`cpf`, `cnpj`, `phone` com 10 ou 11
   * dígitos, `cep`), um padrão (`#` dígito, `A` letra, `X` qualquer; o resto é
   * fixo, como em `"AAA-####"`) ou uma função que recebe o texto digitado e
   * devolve o padrão. O `cnpj` aceita letras nas 12 primeiras posições (CNPJ
   * alfanumérico), sempre maiúsculas. O campo sempre mostra o valor mascarado.
   */
  mask?: MaskPattern;
  /**
   * `true` guarda o valor com a máscara ("123.456.789-01"); o padrão guarda só
   * o que foi digitado nos tokens ("12345678901").
   */
  preserveMask?: boolean;
}

/** Feriado do campo de data: o nome do dia, que aparece em tooltip e no nome acessível. */
export interface DateHoliday {
  date: Date;
  name: string;
}

/**
 * Valor do campo de data com `range`. Sem `range`, o valor é um `Date` (dia,
 * à meia-noite local). Vazio, nos dois casos, é `undefined`; texto digitado
 * que não serve é um `Date` inválido, que o `z.date()` recusa.
 *
 * Na fronteira com a API, serialize com `format(date, "yyyy-MM-dd")`
 * (date-fns), não com `JSON.stringify`/`toISOString`, que convertem a
 * meia-noite local para UTC e podem mudar o dia. Valor que volta da API, da
 * URL ou de search params é texto: leia-o para `Date` antes de chegar ao
 * campo, que falha com qualquer outro tipo, ou use `valueFormat: "iso"`, em
 * que o valor já é o texto `yyyy-MM-dd`.
 */
export interface DateRangeValue {
  from: Date;
  to: Date;
}

/**
 * Um atalho de período do campo de data com `range` ("Últimos 7 dias", "Este
 * trimestre"): o `id` (único na lista), o rótulo e o período, calculado a
 * partir do dia de hoje que o campo entrega. Para os períodos que o kit já
 * conhece, o `range` pode ser o `dateRangePreset` de `helpers`.
 *
 * @example
 * { id: "quinzena", label: "Últimos 15 dias", range: (today) => ({ from: subDays(today, 14), to: today }) }
 */
export interface DateRangePreset {
  id: string;
  label: string;
  range: (today: Date) => DateRangeValue;
}

/**
 * Valor do campo de data com `valueFormat: "iso"` e `range`: as duas pontas
 * em texto `yyyy-MM-dd`.
 */
export interface IsoDateRangeValue {
  from: string;
  to: string;
}

/**
 * Arquivo que já está no servidor (edição de um registro com anexo): o campo
 * de arquivo o lista com link e botão de remover. Não passa por `upload`,
 * `accept` nem `maxSize`; conta no `maxFiles`.
 */
export interface ExistingFile {
  /** Nome mostrado e usado no nome acessível do link e do botão de remover. */
  name: string;
  /** Endereço do arquivo; o link abre em nova aba. */
  url: string;
  /** Tamanho em bytes, para mostrar no `locale`; opcional. */
  size?: number;
}

/** Um item do valor do campo de arquivo: um `File` escolhido agora ou um `ExistingFile`. */
export type FileFieldItem = File | ExistingFile;

/** O estado da opção no `renderItem` do autocomplete: o mesmo das demais (`FieldOptionState`). */
export type AutocompleteItemState = FieldOptionState;

/**
 * De onde vêm as opções do autocomplete: uma lista fixa, filtrada no próprio
 * campo, ou o servidor, por `loadOptions`. Uma das duas, nunca as duas.
 */
type AutocompleteSource =
  | (OptionsConfig & {
      /** Opções fixas; o texto digitado as filtra pelo rótulo. */
      options: FieldOptions<object>;
      /**
       * Decide se a opção aparece para o texto digitado. Recebe a opção já
       * normalizada, com `description`. Padrão: o rótulo contém o texto, sem
       * caixa nem acento.
       */
      filter?: (option: FieldOption, query: string) => boolean;
      loadOptions?: never;
      loadOption?: never;
      minQueryLength?: never;
    })
  | {
      options?: never;
      optionLabel?: never;
      optionValue?: never;
      /**
       * Busca as opções no servidor: ao abrir a lista (com o texto digitado
       * até ali, vazio na primeira vez) e a cada tecla com ela aberta. Vale a
       * resposta da busca mais recente; o campo fica `loading` enquanto ela
       * não chega, e o erro aparece na lista.
       */
      loadOptions: (query: string) => Promise<FieldOption[]>;
      /**
       * Quantas letras o texto precisa ter para `loadOptions` buscar. Abaixo
       * disso a lista mostra o estado vazio, sem buscar. Padrão 0 (busca ao
       * abrir).
       */
      minQueryLength?: number;
      /** Quem filtra é o servidor: `filter` vale só com `options`. */
      filter?: never;
      /**
       * Rótulo de um valor que nenhuma busca trouxe (valor inicial na edição).
       * Sem ela, o campo mostra o próprio valor. Recebe o valor com o tipo
       * guardado; uma função que só aceita texto (`(id: string) => …`) também
       * serve, para os valores que são sempre texto.
       */
      // Assinatura de método (parâmetro bivariante): aceita `(id: string) => …`.
      loadOption?(value: FieldOptionValue): Promise<FieldOption | null>;
    };

export type FieldConfig<V extends FieldValues = FieldValues> =
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      CounterConfig &
      AffixConfig &
      MaskConfig & {
        type: "text";
        /**
         * O `type` do input, que decide o teclado do celular e a validação do
         * navegador. Padrão `"text"`. Com `mask`, o teclado numérico ou de
         * telefone já vem do preset.
         */
        inputType?: "text" | "email" | "tel" | "url" | "search";
        /**
         * O `autocomplete` nativo do input (`"email"`, `"postal-code"`, `"off"`…).
         * O `slotProps.input.autoComplete` vence este.
         */
        autoComplete?: string;
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      CounterConfig & {
        type: "textarea";
        /** Altura mínima, em linhas. Sem `rows`, a área começa com 96px. */
        rows?: number;
        /** Altura máxima, em linhas; o texto rola depois dela. Sem ela, a área cresce sem limite. */
        maxRows?: number;
        /**
         * Enter envia em vez de quebrar a linha (Shift+Enter quebra): o campo
         * de comentário, de nota, de mensagem. `true` envia o formulário em
         * volta (`requestSubmit`, com a validação dele); uma função recebe o
         * texto e decide. A tecla que confirma uma composição de teclado
         * (IME) não envia. Padrão: `false`.
         */
        submitOnEnter?: boolean | ((value: string) => void);
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      AffixConfig &
      RangeConfig & {
        type: "number";
        /**
         * Botões de passo: `split` (padrão) põe − e + nas pontas; `hidden`
         * esconde os dois (peso, preço, código), e as setas do teclado
         * seguem valendo.
         */
        controls?: "split" | "hidden";
        /** Casas decimais fixas na exibição, no `locale` do `KitProvider`. */
        precision?: number;
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig & {
        type: "currency";
        /**
         * Código ISO 4217 da moeda; padrão: a `currency` do `KitProvider`
         * (`"BRL"` sem ela). O valor aparece no formato
         * do `locale` do `KitProvider` ("R$ 1.234,50" em pt-BR) e vai ao
         * formulário como número puro (`1234.5`); vazio vai como `undefined`.
         */
        currency?: string;
      })
  | (FieldBase<V, OtpFieldPart> &
      Pick<FieldBoxStyle, "variant" | "density" | "rounded"> & {
        type: "otp";
        /**
         * Quantos dígitos o código tem, uma casa para cada. O valor é a string
         * inteira ("123456"); colar o código preenche todas as casas.
         */
        length: number;
        /**
         * O que as casas aceitam: `numeric` (padrão) só dígitos; `alphanumeric`
         * dígitos e letras, que viram maiúsculas.
         */
        pattern?: "numeric" | "alphanumeric";
        /** Esconde os caracteres (casas `type="password"`). Padrão `false`. */
        masked?: boolean;
        /** Verificando o código: traço na borda de cada casa e `aria-busy` no grupo. */
        loading?: boolean;
        /**
         * Chamado com o código inteiro quando ele fica completo. Uma vez por
         * código: apagar uma casa e digitar de novo chama outra vez.
         */
        onComplete?: (code: string) => void;
        /**
         * Envia o formulário que contém o campo (`requestSubmit`) quando o
         * código fica completo. Sem efeito fora de um `form`.
         */
        submitOnComplete?: boolean;
      })
  | (FieldBase<V, SelectFieldPart, SelectFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      OptionsConfig &
      RenderItemConfig &
      DefaultOpenConfig & {
        type: "select";
        /**
         * Várias escolhas: o valor vira a lista dos `value`, na ordem em que
         * foram escolhidos, e a lista segue aberta a cada escolha. O gatilho
         * mostra os primeiros rótulos (`maxLabels`) e "+N" para o resto
         * ("Caneca, Luminária +2"). Padrão `false` (um `value` só).
         */
        multiple?: boolean;
        /**
         * Com `multiple`, quantos rótulos o gatilho mostra antes do "+N"
         * (inteiro, 1 ou mais). O padrão do app vem da chave `SelectField` do
         * `KitDefaults`. Padrão 2.
         */
        maxLabels?: number;
      })
  | (FieldBase<V, CascadeFieldPart> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Escolha de um caminho numa hierarquia (categoria, subcategoria,
         * produto; estado, cidade, bairro): o gatilho abre um painel com uma
         * coluna por nível. O valor é o caminho, a lista dos `value` da raiz
         * à opção escolhida (`undefined` sem escolha).
         */
        type: "cascade";
        /**
         * As opções da raiz (`CascadeOption`): `value`, `label`, `children`,
         * `description`, `icon` e `disabled` (texto vira o motivo). O `value`
         * só precisa ser único entre os irmãos.
         */
        options: readonly CascadeOption[];
        /**
         * Aceita um nível intermediário como valor: escolher a opção que tem
         * filhos já grava o caminho até ela (o painel segue aberto no clique,
         * para descer mais; Enter grava e fecha). Padrão `false`: só a folha
         * grava e fecha.
         */
        changeOnSelect?: boolean;
        /**
         * O que separa os rótulos do caminho no gatilho. Padrão `" / "`
         * ("Bebidas / Cafés / Em grãos").
         */
        separator?: string;
        /**
         * Busca os filhos da opção que os anuncia (`hasChildren`) na primeira
         * vez que a pessoa entra nela. Enquanto a promessa não termina, a
         * opção mostra o indicador; se falhar, mostra o erro e entrar de
         * novo tenta outra vez.
         *
         * @example
         * loadChildren: (option) => api.listCities(String(option.value))
         */
        loadChildren?: (option: CascadeOption) => Promise<readonly CascadeOption[]>;
      })
  | (FieldBase<V, AutocompleteFieldPart, AutocompleteFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig &
      PopupContentConfig &
      AutocompleteSource & {
        type: "autocomplete";
        /**
         * Várias escolhas: o valor vira a lista dos `value`, na ordem em que
         * foram escolhidos, e cada escolha aparece como um Chip com fechar.
         * Padrão `false` (um `value` só).
         */
        multiple?: boolean;
        /**
         * Com `multiple`, quantas escolhas aparecem como Chip; as demais viram
         * um botão "+N" que abre a lista. Sem ele, todas aparecem.
         */
        maxChips?: number;
        /**
         * Desenha a opção da lista (ícone, checkbox, componente próprio). O
         * padrão é um `ListItem` com o rótulo, a descrição e um ✓ na escolhida.
         * O papel de opção e a escolha pelo teclado continuam do campo.
         */
        renderItem?: FieldOptionRender;
        /**
         * Aceita valor novo (tags): com um texto que não é rótulo de nenhuma
         * opção (sem caixa nem acento), a lista mostra por último o item
         * "Criar “texto”", que se escolhe por seta, clique ou Enter (Enter sem
         * destaque também cria). A opção criada guarda o próprio texto como
         * `value` e fica na lista, marcada, nas aberturas seguintes e nas
         * buscas de `loadOptions`.
         */
        allowCreate?: boolean;
      })
  | (FieldBase<V, SearchFieldPart, SearchFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig &
      PopupContentConfig & {
        /**
         * Busca de texto livre com sugestões: o texto digitado é o valor (vazio,
         * `undefined`), e Enter sem sugestão destacada envia o formulário. As
         * sugestões são atalhos: com `href`, levam à página; sem, `onSelect`;
         * sem `onSelect`, preenchem o campo com o texto delas.
         */
        type: "search";
        /** Sugestões, já filtradas pelo app (ver `filter`). Texto puro serve como sugestão. */
        items?: readonly (SearchItem | string)[];
        /**
         * O texto para buscar sugestões, depois da pausa na digitação. Texto
         * vazio (e o Limpar) sai na hora; Enter cancela o pendente.
         */
        onQueryChange?: (query: string) => void;
        /** Pausa, em ms, antes do `onQueryChange`. Padrão: `KitDefaults.SearchField.debounce` (250). */
        debounce?: number;
        /** Chamado ao escolher uma sugestão sem `href`. */
        onSelect?: (item: SearchItem | string) => void;
        /**
         * `false` (padrão): as sugestões como vieram. `true`: o kit filtra pelo
         * texto, sem caixa nem acento. Função: o critério próprio.
         */
        filter?: boolean | ((item: SearchItem | string, query: string) => boolean);
        /**
         * Desenha o conteúdo de cada sugestão. O padrão é o do kit: a mídia, o
         * rótulo com o termo destacado e a descrição. O papel de opção e o
         * teclado continuam do campo.
         */
        renderItem?: (item: SearchItem | string, state: SearchItemState) => ReactNode;
        /** Atributos e eventos de cada sugestão (`data-*`, `onPointerEnter`). */
        itemProps?: (item: SearchItem | string) => SearchItemNativeProps;
        /**
         * Tirar da lista uma sugestão com `removable`: o X no fim da linha ou a
         * tecla Delete na destacada, com o cursor no fim do texto. O painel
         * segue aberto e o foco, no campo; o app tira o item de `items`.
         */
        onItemRemove?: (item: SearchItem | string) => void;
        /**
         * O texto do painel sem sugestões (nada achado, a busca delas que
         * falhou), no lugar do convite ao Enter. Com ele, o painel abre também
         * sem `onSubmit`. O "Buscando…" do `loading` vence.
         */
        emptyText?: ReactNode;
        /**
         * O fundo com o painel aberto. `"content"` escurece e desfoca só o
         * conteúdo do `AppShell` em volta (o `main`); as barras e as gavetas
         * ficam nítidas, e o toque no fundo só fecha o painel. Vale com o campo
         * fora do conteúdo (na `AppBar`); sem casca, não desenha nada. Padrão:
         * `"none"`.
         */
        backdrop?: "content" | "none";
      })
  | (FieldBase<V, CheckboxFieldPart> &
      Partial<OptionsConfig> &
      RenderItemConfig & {
        type: "checkbox";
        /**
         * Em grupo (com `options`), as opções em linha a partir de `md`; no
         * celular seguem em coluna. Sem efeito sem `options`.
         */
        inline?: boolean;
        /**
         * Em grupo (com `options`), a caixa mestre antes das opções: marca ou
         * desmarca todas as que se escolhem, fica mista (`aria-checked="mixed"`)
         * com parte marcada e mostra a contagem das que se escolhem ("3/5"; as
         * desabilitadas não entram). `true` usa o texto do
         * kit (`messages.selectAllOptions`); um nó é o rótulo. Sem efeito sem
         * `options`.
         *
         * @example selectAll: "Todas as permissões"
         */
        selectAll?: ReactNode;
      })
  | (FieldBase<V, SwitchFieldPart> & { type: "switch" })
  | (FieldBase<V, RadioFieldPart> &
      OptionsConfig &
      RenderItemConfig & {
        type: "radio";
        /** As opções em linha a partir de `md`; no celular seguem em coluna. */
        inline?: boolean;
      } &
      // A forma (`list` ou `cards`) e, só nos cartões, o lado do botão. Sai em
      // `data-layout` na raiz.
      RadioFieldLayoutConfig)
  | (FieldBase<V, SliderFieldPart> &
      RangeConfig & {
        type: "slider";
        /**
         * Marcas sob a régua, com rótulo opcional. Em telas estreitas, com mais
         * de 3 rótulos, só o primeiro e o último aparecem.
         */
        marks?: readonly { value: number; label?: ReactNode }[];
        /** Prende o valor às `marks` (teclado e ponteiro). Sem marcas, não faz nada. */
        snap?: boolean;
        /**
         * Dois polegares: o valor é um par `[de, até]`, com "Mínimo" e "Máximo"
         * como nomes acessíveis. O schema do formulário valida o par (`de ≤ até`).
         */
        range?: boolean;
        /**
         * Balão com o valor sobre o polegar. `drag` (padrão) mostra ao arrastar,
         * passar o mouse e focar pelo teclado; `always` fica sempre à vista.
         */
        showValue?: "always" | "drag";
        /** Texto do balão do valor (`30%`, `R$ 30`). Padrão: `formatCount`, do `locale`. */
        formatValue?: (value: number) => string;
        /**
         * O sentido da régua. `horizontal` (padrão) ou `vertical`: a régua fica em
         * pé, com as marcas ao lado, no comprimento de `--slider-length` (padrão
         * 12rem; `className="[--slider-length:16rem]"` troca).
         */
        orientation?: "horizontal" | "vertical";
        /**
         * A escala da régua. `linear` (padrão): distâncias iguais valem
         * diferenças iguais. `log`: distâncias iguais multiplicam o valor pela
         * mesma razão (de 10 a 100 ocupa o mesmo trecho que de 100 a 1000),
         * para faixa larga em que o começo pede mais precisão; exige `min`
         * maior que zero. Ou as duas funções (`SliderScale`), para outra curva.
         * O valor do formulário segue o número real, arredondado ao `step`; as
         * `marks` são dadas em valor e a régua as põe no lugar da escala.
         */
        scale?: SliderScaleConfig;
      })
  | (FieldBase<V, DateFieldPart> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /** Data sem hora: um `Date` (ou `DateRangeValue` com `range`); ver `DateRangeValue`. */
        type: "date";
        /**
         * Primeiro dia aceito. Antes dele, o dia fica desabilitado no
         * calendário, a navegação para e a data digitada mostra erro.
         */
        min?: Date;
        /** Último dia aceito, com as mesmas regras do `min`. */
        max?: Date;
        /**
         * Dias que não se escolhem (fim de semana, dia sem expediente):
         * desabilitados no calendário e com erro se digitados.
         */
        isDateDisabled?: (date: Date) => boolean;
        /**
         * Intervalo: o valor vira `{ from: Date; to: Date }`. O primeiro clique
         * no calendário marca uma ponta e o segundo fecha o intervalo (e o
         * calendário). O campo mostra "dd/mm/aaaa – dd/mm/aaaa" e não aceita
         * digitação: o intervalo se escolhe no calendário. Não atravessa dia de
         * `isDateDisabled`: o segundo clique depois de um bloqueio recomeça dali.
         */
        range?: boolean;
        /**
         * Atalhos de período ao lado do calendário, só com `range`: `true`
         * traz os do kit (Hoje, Últimos 7 dias, Últimos 30 dias, Este mês, Mês
         * passado, Este ano), no idioma do `KitProvider`; uma lista de
         * `DateRangePreset` traz os do app. Escolher um atalho grava o
         * período e fecha o calendário; o atalho cujo período é o valor fica
         * marcado, e o que sai de `min` e `max` ou atravessa um dia de
         * `isDateDisabled` fica desabilitado. Abaixo de `sm` (640px de tela) os
         * atalhos ficam acima do calendário, numa fila que rola de lado.
         */
        presets?: boolean | readonly DateRangePreset[];
        /**
         * Feriados: o dia ganha uma marca e o nome aparece em tooltip e no nome
         * acessível do dia. Não bloqueia (para isso, `isDateDisabled`).
         */
        holidays?: readonly DateHoliday[];
        /**
         * Como o valor viaja: `"date"` (padrão) é um `Date` (ou `DateRangeValue`
         * com `range`); `"iso"` é o texto `"yyyy-MM-dd"` (ou `{ from, to }` em
         * texto com `range`), o que a API e o `z.iso.date()` esperam. O texto
         * lido e gravado vale para o dia local, sem passar por UTC. Texto
         * digitado que não vira data vai ao valor como o próprio texto, e o
         * `z.iso.date()` do schema o recusa.
         */
        valueFormat?: "date" | "iso";
      })
  | (FieldBase<V, DateTimeFieldPart> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Data e hora num valor só: um `Date` (o instante local). A pessoa
         * digita com máscara, no formato do `locale` do `KitProvider`
         * ("dd/mm/aaaa hh:mm" em pt-BR, "mm/dd/yyyy hh:mm AM" em en-US), ou
         * escolhe o dia no calendário e o horário na lista ao lado. Vazio é
         * `undefined`; texto que não é data e hora aceitas vai ao valor como
         * `Date` inválido, que o `z.date()` do schema recusa.
         */
        type: "datetime";
        /**
         * Primeiro instante aceito, com a hora: antes dele, o dia fica
         * desabilitado no calendário, o horário some da lista e o digitado
         * mostra o limite.
         */
        min?: Date;
        /** Último instante aceito, com as mesmas regras do `min`. */
        max?: Date;
        /** Dias que não se escolhem: desabilitados no calendário e com erro se digitados. */
        isDateDisabled?: (date: Date) => boolean;
        /** Feriados: o dia ganha uma marca e o nome no tooltip e no nome acessível. Não bloqueia. */
        holidays?: readonly DateHoliday[];
        /**
         * De quantos em quantos minutos a lista de horários anda. Vale só para
         * a lista: a digitação aceita qualquer minuto.
         *
         * @default 30
         */
        step?: number;
        /**
         * Relógio de 12 horas (com AM/PM) ou de 24. Sem ele, segue o `locale`
         * do `KitProvider`. Muda só o que a pessoa vê e digita.
         */
        hourCycle?: 12 | 24;
        /**
         * Como o valor viaja: `"date"` (padrão) é um `Date`; `"iso"` é o texto
         * local `"yyyy-MM-ddTHH:mm"`, sem fuso (o que o
         * `z.iso.datetime({ local: true })` aceita): a hora escrita é a que a
         * pessoa escolheu, sem passar por UTC. Texto digitado que não vira
         * data e hora vai ao valor como o próprio texto, e o schema o recusa.
         */
        valueFormat?: "date" | "iso";
      })
  | (FieldBase<V, TimeFieldPart, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Hora do dia, sem data: o valor é o texto `"HH:mm"` em 24 horas
         * (`"14:30"`), ou `"HH:mm:ss"` com `seconds`, o que a API e o
         * `z.iso.time()` esperam. A pessoa digita com máscara ou escolhe na
         * lista de horários; o campo mostra no relógio do `locale` do
         * `KitProvider` (24 horas em pt-BR, "02:30 PM" em en-US). Texto
         * digitado que não é um horário aceito vai ao valor como o próprio
         * texto, e o schema o recusa.
         */
        type: "time";
        /** Primeiro horário aceito (`"08:00"`): antes dele, o digitado mostra erro e a lista não o traz. */
        min?: string;
        /** Último horário aceito (`"18:00"`), com as mesmas regras do `min`. */
        max?: string;
        /**
         * De quantos em quantos minutos a lista de horários anda. Vale só para
         * a lista: a digitação aceita qualquer minuto (o que o app restringe é
         * regra do schema). `false` tira a lista e o botão que a abre.
         *
         * @default 30
         */
        step?: number | false;
        /** Com segundos: o valor vira `"HH:mm:ss"` e a máscara ganha a terceira parte. Padrão `false`. */
        seconds?: boolean;
        /**
         * Relógio de 12 horas (com AM/PM) ou de 24. Sem ele, segue o `locale`
         * do `KitProvider`. Muda só o que a pessoa vê e digita: o valor é
         * sempre em 24 horas.
         */
        hourCycle?: 12 | 24;
      })
  | (FieldBase<V, MonthFieldPart, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Um mês do calendário, sem dia: o valor é o texto `"yyyy-MM"`
         * (`"2026-12"`), o formato do ISO 8601 e do `<input type="month">`,
         * que ordena certo como texto. A pessoa digita com máscara, no formato
         * do `locale` do `KitProvider` ("mm/aaaa" em pt-BR), ou escolhe na
         * grade dos 12 meses que o botão do calendário abre. Vazio é
         * `undefined`; texto digitado que não é um mês aceito vai ao valor
         * como o próprio texto, e o schema o recusa.
         */
        type: "month";
        /** Primeiro mês aceito (`"2026-01"`): antes dele, o mês fica desabilitado na grade e o digitado mostra erro. */
        min?: string;
        /** Último mês aceito (`"2026-12"`), com as mesmas regras do `min`. */
        max?: string;
      })
  | (FieldBase<V, YearFieldPart, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Um ano: o valor é o número (`2026`). A pessoa digita os quatro
         * algarismos ou escolhe na grade de anos (12 por página) que o botão
         * do calendário abre. Vazio é `undefined`; texto digitado que não é um
         * ano aceito vai ao valor como o próprio texto, e o schema
         * (`z.number()`) o recusa.
         */
        type: "year";
        /** Primeiro ano aceito: antes dele, o ano fica desabilitado na grade e o digitado mostra erro. */
        min?: number;
        /** Último ano aceito, com as mesmas regras do `min`. */
        max?: number;
      })
  | (FieldBase<V, WeekFieldPart> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Uma semana do ano: o valor é o texto `"yyyy-Www"` (`"2026-W53"`), o
         * formato do ISO 8601 e do `<input type="week">`, que ordena certo
         * como texto. A semana é a do ISO: vai de segunda a domingo, e a
         * semana 1 é a que tem a primeira quinta-feira do ano (31 de dezembro
         * pode cair na semana 1 do ano seguinte). A pessoa escolhe no
         * calendário, que mostra as semanas de segunda a domingo em qualquer
         * `locale`, com o número de cada uma na margem; o campo não se digita.
         * Vazio é `undefined`.
         */
        type: "week";
        /** Primeira semana aceita (`"2026-W01"`): os dias antes dela ficam desabilitados. */
        min?: string;
        /** Última semana aceita (`"2026-W53"`), com as mesmas regras do `min`. */
        max?: string;
        /**
         * O número da semana na margem do calendário.
         *
         * @default true
         */
        showWeekNumber?: boolean;
        /**
         * O texto do campo com a semana escolhida. Sem ele, "Semana 53 de
         * 2026" (no idioma do `KitProvider`). Recebe o ano e o número da
         * semana e os dias em que ela começa e termina.
         */
        formatValue?: (week: WeekFieldValue) => string;
      })
  | (FieldBase<V, TreeSelectFieldPart, TreeSelectFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Escolha numa hierarquia (departamentos, categorias, pastas,
         * permissões): o gatilho abre um painel com a `TreeView` do kit. O
         * valor é o `id` do nó (`undefined` sem escolha) ou, com `multiple`, a
         * lista dos ids.
         */
        type: "tree-select";
        /**
         * Os nós da raiz, no formato da `TreeView` (`TreeViewItem`): `id`,
         * `label`, `children`, `icon`, `meta`, `disabled` (texto vira o
         * motivo). O `id` é único na árvore inteira e é o que vai ao valor.
         */
        items: readonly TreeViewItem[];
        /**
         * Várias escolhas: cada nó ganha uma caixa, marcar o pai marca os
         * filhos, e o pai com só parte marcada fica em traço. O valor é a
         * lista dos ids, na ordem da árvore: as folhas marcadas e os pais
         * com todas as folhas marcadas (só as folhas com `leafOnly`). O
         * painel segue aberto a cada escolha. Padrão `false`.
         */
        multiple?: boolean;
        /**
         * Com `multiple`, quantos rótulos o gatilho mostra antes do "+N"
         * (inteiro, 1 ou mais). O pai com tudo marcado conta como um rótulo
         * só. O padrão do app vem da chave `TreeSelectField` do
         * `KitDefaults`. Padrão 2.
         */
        maxLabels?: number;
        /**
         * Só as folhas são valor. Sem `multiple`, a linha do pai só abre e
         * fecha; com `multiple`, a caixa do pai segue marcando os filhos,
         * mas o valor traz só as folhas. Padrão `false`.
         */
        leafOnly?: boolean;
        /**
         * Campo de busca no topo do painel: filtra a árvore sem caixa nem
         * acento, abre os ancestrais do que casou e destaca o termo. Padrão
         * `false`.
         */
        searchable?: boolean;
        /**
         * Os nós abertos quando o painel abre; `"all"` abre todos. Sem ele,
         * abrem os ancestrais do que está escolhido.
         */
        defaultExpanded?: readonly string[] | "all";
        /** O texto do painel sem nenhum nó. Padrão: "Nada encontrado.", do idioma. */
        emptyText?: ReactNode;
      })
  | (FieldBase<V, ColorFieldPart, InputSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      DefaultOpenConfig & {
        /**
         * Cor: o valor é o texto da cor na notação do `format` (`"#1D4ED8"`),
         * e o vazio, `undefined`. A pessoa digita (hex, `rgb()` ou `hsl()`, em
         * qualquer uma das três) ou escolhe no painel que a amostra abre: a
         * área de saturação e brilho, o trilho de matiz e a paleta. Ao sair, o
         * texto é normalizado para o `format`; texto que não é cor vai ao
         * valor como foi digitado, com o motivo à vista, e o schema o recusa.
         */
        type: "color";
        /**
         * A notação do valor: `hex` (`"#1D4ED8"`, o padrão), `rgb`
         * (`"rgb(29 78 216)"`) ou `hsl` (`"hsl(224 76% 48%)"`). A digitação
         * aceita as três e converte.
         */
        format?: ColorFormat;
        /**
         * Com transparência: o painel ganha o trilho de alfa e o valor a leva
         * quando é menor que 1 (`"#1D4ED880"`, `"rgb(29 78 216 / 0.5)"`). Sem
         * ela, toda cor sai opaca. Padrão `false`.
         */
        alpha?: boolean;
        /**
         * Paleta sugerida, no painel: cada cor é o texto dela (`"#1D4ED8"`,
         * qualquer cor CSS, ou um tom do kit como `"primary"`) ou
         * `{ value, label }`, com o nome que o leitor de tela diz ("Azul da
         * marca"). Escolher uma grava a cor no `format` do campo.
         *
         * @example swatches: ["primary", { value: "#F59E0B", label: "Âmbar" }]
         */
        swatches?: readonly ColorSwatch[];
        /**
         * Só a paleta: o painel não traz a área livre nem os trilhos, e o
         * texto digitado só vale se for uma das cores dela. Pede `swatches`.
         * Padrão `false`.
         */
        swatchesOnly?: boolean;
        /**
         * O conta-gotas, que pega uma cor de qualquer ponto da tela. Só
         * aparece onde o navegador o oferece (`EyeDropper`); `false` o tira.
         * Padrão `true`.
         */
        eyeDropper?: boolean;
      })
  | (FieldBase<V, TagsFieldPart, TagsFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig & {
        /**
         * Lista de textos livres (etiquetas, e-mails de convite, palavras-chave):
         * o valor é `string[]`, e o vazio, `undefined`. Enter, vírgula (os
         * `separators`) ou sair do campo criam a etiqueta do texto digitado;
         * Backspace no campo vazio tira a última; colar um texto com vírgulas
         * ou quebras de linha cria várias de uma vez.
         */
        type: "tags";
        /**
         * Sugestões: abrem numa lista filtrada pelo texto digitado (sem caixa
         * nem acento), sem as que já entraram. Escolher uma a acrescenta.
         */
        suggestions?: readonly string[];
        /**
         * Aceita texto fora das `suggestions`. Com `false`, só as sugestões
         * entram (o texto igual a uma delas a escolhe). Padrão `true`.
         */
        allowCustom?: boolean;
        /**
         * Quantas etiquetas cabem. No limite, o campo não cria mais e avisa;
         * o limite como regra do envio é do schema (`.max()`).
         */
        max?: number;
        /**
         * Sem etiqueta repetida, comparando sem caixa nem acento ("Café" e
         * "cafe" são a mesma). Padrão `true`.
         */
        unique?: boolean;
        /**
         * Os caracteres que fecham a etiqueta ao digitar e que separam o texto
         * colado, além do Enter e da quebra de linha. Padrão `[","]`; para
         * e-mails, `[",", ";", " "]`.
         */
        separators?: readonly string[];
        /**
         * Ajusta o texto antes de virar etiqueta (minúsculas, sem espaços);
         * roda depois do corte dos espaços das pontas e antes do `validate`.
         *
         * @example transform: (tag) => tag.toLowerCase()
         */
        transform?: (tag: string) => string;
        /**
         * Decide se o texto vira etiqueta: `false` recusa com a mensagem do
         * kit; um texto recusa com ele como mensagem. A etiqueta recusada fica
         * no campo, para a pessoa corrigir. Recebe as etiquetas atuais.
         *
         * @example validate: (tag) => /^\S+@\S+\.\S+$/.test(tag) || "Digite um e-mail válido."
         */
        validate?: (tag: string, tags: readonly string[]) => boolean | string;
      })
  | (FieldBase<V, MentionsFieldPart, MentionsFieldSlotProps> &
      FieldBoxStyle &
      ClearableConfig &
      CounterConfig & {
        /**
         * Texto longo com menções: digitar um gatilho (`@`) no começo de uma
         * palavra abre a lista de sugestões junto ao texto, e escolher uma
         * escreve a menção. O valor é um texto só, com cada menção no formato
         * `@[Ana Lima](ana)` (o gatilho, o rótulo e o `value` da opção); o
         * campo mostra `@Ana Lima`. `parseMentions` (de `helpers`) lê o valor:
         * devolve o texto à vista e quem foi mencionado. O vazio é `undefined`.
         */
        type: "mentions";
        /**
         * As sugestões do gatilho `@`: opções do kit (`value`, `label`,
         * `description`, `icon`), textos, ou a função que as busca no
         * servidor. Para outros gatilhos, use `triggers`.
         */
        options?: MentionSource;
        /**
         * As sugestões de cada gatilho, pelo caractere que o abre:
         * `{ "@": pessoas, "#": pedidos }`. Soma ao `options` (que é o `@`) e
         * vence nele. Ao ler o valor com `parseMentions`, passe os mesmos
         * gatilhos.
         */
        triggers?: Readonly<Record<string, MentionSource>>;
        /**
         * Desenha a sugestão da lista (avatar, selo, componente próprio). O
         * padrão é um `ListItem` com o ícone, o rótulo e a descrição. O papel
         * de opção e a escolha pelo teclado continuam do campo.
         */
        renderItem?: FieldOptionRender;
        /** Altura mínima, em linhas. Sem `rows`, a área começa com 96px. */
        rows?: number;
        /** Altura máxima, em linhas; o texto rola depois dela. Sem ela, a área cresce sem limite. */
        maxRows?: number;
        /**
         * Enter envia em vez de quebrar a linha (Shift+Enter quebra), como no
         * `textarea`. Com a lista aberta, o Enter escolhe a sugestão e não
         * envia. Padrão: `false`.
         */
        submitOnEnter?: boolean | ((value: string) => void);
      })
  | (FieldBase<V, never, InputSlotProps> &
      FieldBoxStyle & {
        type: "secret";
        /**
         * Botão de mostrar e ocultar dentro da moldura: troca o texto entre
         * oculto e à vista. Só muda a exibição; o valor é o mesmo.
         */
        revealable?: boolean;
        /**
         * O `autocomplete` do input. Padrão `"new-password"` (cadastro e troca
         * de senha); use `"current-password"` num login, para o gerenciador de
         * senhas preencher. O `slotProps.input.autoComplete` vence este.
         */
        autoComplete?: "new-password" | "current-password" | "off";
      })
  | (FieldBase<V, FileFieldPart> & {
      /**
       * Arquivos: área de soltar que também abre o seletor (clique, Enter ou
       * espaço). O valor é `FileFieldItem[]` (vazio, `[]`): os `File` escolhidos
       * e, na edição, os `ExistingFile` que já estão no servidor; o kit não sobe
       * nada sozinho. Arquivo fora de `accept`, acima de `maxSize` ou além de
       * `maxFiles` fica na lista com o próprio erro e fora do valor; os demais
       * entram.
       */
      type: "file";
      /**
       * A forma do campo: `"dropzone"` (padrão) é a área de soltar; `"input"` é
       * uma moldura de campo com os nomes dos arquivos e o botão "Escolher
       * arquivo", para formulário denso. A lista com remover, progresso e erro
       * segue sob a moldura nos dois.
       */
      layout?: "dropzone" | "input";
      /** Vários arquivos. Sem ele, cada escolha substitui a anterior. */
      multiple?: boolean;
      /** Tipos aceitos, como no `<input type="file">`: `"image/*,.pdf"`. */
      accept?: string;
      /** Tamanho máximo de cada arquivo, em bytes. */
      maxSize?: number;
      /** Quantos arquivos o valor aceita, no total. */
      maxFiles?: number;
      /**
       * Sobe cada arquivo aceito assim que ele entra, com o progresso de 0 a 1
       * em `onProgress`. O arquivo mostra a barra de progresso e, se a promessa
       * rejeitar, o erro e "Tentar de novo". O arquivo segue no valor; enquanto
       * algum envio estiver em andamento ou tiver falhado, o formulário não
       * envia (o campo mostra o motivo), para nunca seguir um arquivo que não
       * subiu. O estado do envio é do formulário: sobrevive ao campo desmontar
       * (etapa do `FormDialog`, `show`).
       */
      upload?: FileUpload;
      /**
       * Carregando: um traço percorre a borda da área de soltar e ela fica
       * `aria-busy`. Segue usável.
       */
      loading?: boolean;
    });

export type FieldType = FieldConfig["type"];

/** Props nativas e eventos da raiz do campo (o `Field` da moldura). */
export type FieldRootProps = Omit<ComponentPropsWithoutRef<"div">, "className" | "children">;

/** O que o `FormBuilder` entrega a cada renderizador de campo. */
export interface FieldRendererProps<C extends FieldConfig = FieldConfig> {
  config: C;
  /** `id` do controle; o rótulo, a ajuda e o erro se ligam a ele. */
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLElement>;
  /** Já resolvido: o `disabled` do formulário ou o do campo (função dos valores). */
  disabled: boolean;
  /** Já resolvido: o `readonly` do formulário ou o do campo. */
  readonly: boolean;
  /**
   * Obrigatório pelo schema (a célula do `FormBuilder` decide). Liga o
   * `aria-required` do controle e a marca do rótulo (`requiredMark`). Nunca o
   * `required` nativo: a validação é do schema.
   */
  required: boolean;
  /** Classes da raiz do `FieldFrame` (o campo convencional usa). */
  className?: string;
  /** Props nativas e eventos da raiz do `FieldFrame` (o campo convencional usa). */
  rootProps?: FieldRootProps;
  /**
   * Erros do campo, na ordem do schema; `undefined` sem erro (nunca lista
   * vazia). O primeiro fica à vista e os demais, no selo "+N".
   */
  error?: string[];
  /** O envio dos arquivos do campo, guardado no formulário (ver `FieldUploads`). */
  uploads: FieldUploads;
}

/** Sobe um arquivo e informa o progresso de 0 a 1 (o `upload` do campo de arquivo). */
export type FileUpload = (file: File, onProgress: (ratio: number) => void) => Promise<void>;

/** Estado do envio de um arquivo. */
export type FileUploadState =
  { status: "uploading"; ratio: number } | { status: "failed" } | { status: "done" };

/**
 * O envio dos arquivos, guardado no controller do formulário e não no
 * componente: o campo que desmonta (etapa do `FormDialog`, `show`) e remonta
 * encontra o estado real, e o envio que termina com o campo desmontado ainda
 * chega aqui. O estado é de cada `File`: o arquivo que muda de caminho (item
 * da seção repetível que sobe) leva o envio junto. Enquanto um arquivo do
 * valor estiver enviando ou tiver falhado, a validação do campo falha e o
 * formulário não envia.
 */
export interface FieldUploads {
  states: ReadonlyMap<File, FileUploadState>;
  /** Sobe o arquivo (de novo, no "Tentar de novo") com o `upload` dado. */
  start: (file: File, upload: FileUpload) => void;
  /**
   * Recebe o valor atual do campo e esquece o envio dos arquivos que não
   * estão mais no valor de nenhum campo.
   */
  keepOnly: (files: readonly File[]) => void;
}

export type FieldRenderer<C extends FieldConfig = FieldConfig> = (
  props: FieldRendererProps<C>,
) => ReactNode;
