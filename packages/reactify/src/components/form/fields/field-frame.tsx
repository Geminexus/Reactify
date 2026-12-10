import type { Responsive } from "../../../lib/breakpoints";
import { Fragment, useEffect, useRef, type MouseEvent, type ReactNode, type Ref } from "react";

import type {
  FieldBoxStyle,
  FieldLabelPlacement,
  FieldOption,
  FieldOptionRender,
  FieldPart,
  FieldRootProps,
  FieldSlotProps,
  FieldVariant,
} from "../field-types";
import { optionSupport } from "../field-options";
import { mergeSlotProps, type ClassNames, type SlotProps } from "../../../lib/customization";
import { Button } from "../../actions/button/button";
import { roundedClass, roundedTopClass } from "../../../foundations/vocabulary";
import { IconSlot } from "../../../lib/icon-slot";
import { LoadingBorder, loadingRadiusClass } from "../../../lib/loading-border";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";
import { Popover } from "../../overlay/popover/popover";
import { cn } from "../../../lib/utils";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useAnnounce } from "../../../lib/announcer";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { fieldHintClass } from "./field-hint";
import { usePillLoadingRadiusClass } from "./field-box-density";
import { Field, FieldLabel, FieldTitle } from "../../../primitives/field";
import { FieldLabelText, useFieldLabelPlacement } from "./field-label";

export { FieldLabelText, useFieldLabelPlacement };

/**
 * Layout das opções à vista (radio e checkbox em grupo): coluna e, com
 * `inline`, linha que quebra a partir de `md`.
 */
export const choiceListClass = (inline?: boolean) =>
  cn("gap-1", inline && "md:flex md:flex-wrap md:gap-x-6");

/**
 * A linha de cada opção à vista: a altura da opção na densidade da subárvore
 * (`--density-option-height`: 44px no celular, 32px a partir de `md` em
 * `default`).
 */
export const choiceRowClass =
  "flex min-h-(--density-option-height) cursor-pointer items-start gap-3 py-2 text-ui text-foreground md:py-1";

/**
 * O texto ao lado do controle de uma opção à vista (radio e checkbox em
 * grupo): o `renderItem` ou o ícone e o rótulo com a linha de apoio (a
 * descrição ou o motivo do `disabled`). Com motivo, só o rótulo esmaece: o
 * motivo segue legível. `supportId` vai na linha de apoio, para o controle
 * citá-la; `classNames` traz as partes `optionLabel` e `optionDescription`.
 */
export function ChoiceOptionText({
  option,
  supportId,
  renderItem,
  selected,
  disabled,
  groupDisabled,
  classNames,
}: {
  option: FieldOption;
  supportId: string;
  renderItem?: FieldOptionRender;
  selected: boolean;
  /** A opção não se escolhe (a dela ou o campo inteiro). */
  disabled: boolean;
  /** O campo inteiro está desabilitado: o grupo já esmaece, a opção não soma. */
  groupDisabled: boolean;
  classNames?: ClassNames<"optionLabel" | "optionDescription">;
}) {
  if (renderItem) {
    return (
      <span className="flex min-w-0 flex-col gap-0.5">
        {renderItem(option, { selected, active: false, disabled })}
      </span>
    );
  }
  const support = optionSupport(option);
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span
        className={cn(
          "flex min-w-0 items-start gap-2",
          reasonDimClass(option, groupDisabled),
          classNames?.optionLabel,
        )}
      >
        {option.icon && <IconSlot className="h-lh text-muted-foreground">{option.icon}</IconSlot>}
        <span className="min-w-0">{option.label}</span>
      </span>
      {support !== undefined && (
        <span
          id={supportId}
          className={cn("text-meta text-muted-foreground", classNames?.optionDescription)}
        >
          {support}
        </span>
      )}
    </span>
  );
}

/**
 * Esmaecimento da linha de uma opção à vista desabilitada sozinha (o grupo
 * desabilitado já esmaece inteiro). Com motivo, a linha não esmaece: o
 * rótulo e o controle esmaecem sozinhos (`reasonDimClass`).
 */
export function choiceRowDimClass(option: FieldOption, groupDisabled: boolean): string | false {
  return option.disabled === true && !groupDisabled && "opacity-50";
}

/**
 * Esmaecimento do rótulo e do controle da opção com motivo, quando o grupo
 * não está desabilitado (aí ele já esmaece inteiro, e somar dobraria).
 */
export function reasonDimClass(option: FieldOption, groupDisabled: boolean): string | false {
  return typeof option.disabled === "string" && !groupDisabled && "opacity-50";
}

export const hintId = (id: string) => `${id}-hint`;
export const errorId = (id: string) => `${id}-error`;
export const labelId = (id: string) => `${id}-label`;
export const counterId = (id: string) => `${id}-counter`;
export const prefixId = (id: string) => `${id}-prefix`;
export const suffixId = (id: string) => `${id}-suffix`;

/** O que existe em volta do controle e entra na descrição acessível dele. */
interface DescribedParts {
  prefix?: ReactNode;
  suffix?: ReactNode;
  hint?: ReactNode;
  counter?: boolean | number;
  error?: readonly string[];
}

/**
 * `aria-describedby` do controle: o prefixo e o sufixo (o "R$" ou o "kg" dão
 * sentido ao número), a ajuda, o contador e, se houver, o erro.
 */
export function describedBy(id: string, { prefix, suffix, hint, counter, error }: DescribedParts) {
  return (
    [
      prefix && prefixId(id),
      suffix && suffixId(id),
      hint && hintId(id),
      counter && counterId(id),
      error && errorId(id),
    ]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

/**
 * Atributos do controle principal dentro da `FieldBox`. A marca faz o foco
 * nele acender o anel da moldura e o clique no ícone ou na borda levar o foco
 * até ele; com `loading`, o controle fica `aria-busy` (o traço na borda é só
 * visual) e segue editável. O `data-slot` é o da parte `control` (o do
 * primitivo, como `input`, não sai da peça); a casa do `otp` e o gatilho do
 * select (o `Select` do primitivo) passam o deles.
 */
export function fieldControlAttrs(loading?: boolean, slot = "field-control") {
  return {
    "data-slot": slot,
    "data-field-control": "",
    "aria-busy": loading || undefined,
  } as const;
}

/**
 * Tira do controle a caixa própria (fio, fundo, sombra, anel, raio e altura)
 * para ele preencher a `FieldBox`, que passa a desenhar a moldura. O padding
 * interno do controle fica: é ele que afasta o texto da borda e do ícone.
 *
 * Texto em 16px abaixo de `md` (menos que isso, o Safari do iOS dá zoom ao
 * focar) e no papel `body` (15px) a partir dele. O `md:text-body` vence o
 * `md:text-sm` do primitivo no merge, por ser a mesma variante.
 */
export const fieldControlClass =
  "h-auto min-w-0 flex-1 self-stretch rounded-none border-0 bg-transparent text-base shadow-none outline-none md:text-body focus-visible:outline-none focus-visible:ring-0 aria-invalid:ring-0 disabled:opacity-100 data-disabled:opacity-100 dark:bg-transparent";

// Foco e erro acendem a moldura inteira. O anel só segue o controle marcado,
// para um botão interno (passo do número, limpar do autocomplete) não
// acender a moldura junto com o anel dele.
const boxBaseClass =
  "group/field-box flex w-full min-w-0 items-stretch rounded-sm border transition-[color,box-shadow] has-[[data-field-control]:focus-visible]:border-ring has-[[data-field-control]:focus-visible]:ring-3 has-[[data-field-control]:focus-visible]:ring-ring/50 has-[[data-field-control]:focus-visible]:focus-outline-flush has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40";

// `outlined` é a moldura de sempre: fio de campo em volta, sombra assentada.
// `filled` tinge o fundo com `muted` e deixa só o fio de baixo, em
// `muted-foreground` (o `input` não chega a 3:1 sobre `muted`), com os cantos
// de baixo retos para o fio não se curvar. Texto, placeholder, fio e anel de
// foco sobre `muted` estão em `contrast.test.ts`, nos dois temas.
// `tonal` tinge o fundo com `muted` como o `filled`, mas com o raio inteiro e
// o fio em volta em `muted-foreground` (os 3:1 de componente sobre o fundo e
// sobre a página, em `contrast.ts`), sem sombra: com `rounded: "full"`, a
// pílula preenchida (a busca).
// `solo` tem o fundo `muted` sem fio nem sombra: a borda e o anel só
// aparecem no foco e no erro (as classes de `boxBaseClass`, que vencem o
// `border-transparent` pela variante `has-`).
// `underlined` é só o fio de baixo em `muted-foreground` (o mesmo par do
// `filled`, 3:1 de componente sobre o fundo), sem fundo, sombra nem raio. No
// foco o fio vira `ring` com 2px aparentes (1px de borda e 1px de sombra
// interna, sem mudar a altura) e o halo de sempre. O texto começa no início
// do fio: a margem esquerda do controle (e do ícone) sai.
const boxVariantClasses: Record<FieldVariant, string> = {
  outlined: "border-input bg-transparent shadow-xs dark:bg-input/30",
  filled: "rounded-b-none border-transparent border-b-muted-foreground bg-muted",
  tonal: "border-muted-foreground bg-muted",
  solo: "border-transparent bg-muted",
  underlined: [
    "rounded-none border-transparent border-b-muted-foreground bg-transparent",
    "has-[[data-field-control]:focus-visible]:border-transparent has-[[data-field-control]:focus-visible]:border-b-ring has-[[data-field-control]:focus-visible]:shadow-[inset_0_-1px_0_0_var(--color-ring)]",
    "has-aria-invalid:border-transparent has-aria-invalid:border-b-destructive dark:has-aria-invalid:border-transparent dark:has-aria-invalid:border-b-destructive/50",
    // Foco e erro juntos: o erro vence, o fio fica de um tom só.
    "has-aria-invalid:has-[[data-field-control]:focus-visible]:border-b-destructive has-aria-invalid:has-[[data-field-control]:focus-visible]:shadow-[inset_0_-1px_0_0_var(--color-destructive)] dark:has-aria-invalid:has-[[data-field-control]:focus-visible]:border-b-destructive/50 dark:has-aria-invalid:has-[[data-field-control]:focus-visible]:shadow-[inset_0_-1px_0_0_color-mix(in_oklab,var(--color-destructive)_50%,transparent)]",
    // O primeiro item visível da moldura (controle, prefixo, ícone, `prependInner`
    // ou botão) começa no início do fio: sem a margem esquerda própria.
    "[&>:first-child]:ml-0 [&>:first-child]:pl-0",
  ].join(" "),
};

// Clique fora de um controle interativo (no ícone, na borda) leva o foco ao
// controle marcado; o clique num botão ou campo interno segue com ele.
function focusControl(event: MouseEvent<HTMLDivElement>) {
  if (event.target instanceof Element && event.target.closest("button, input, textarea, a")) return;
  event.currentTarget.querySelector<HTMLElement>("[data-field-control]")?.focus();
}

/** As props de moldura de uma config de campo. */
export function fieldBoxStyle({
  variant,
  density,
  rounded,
  prependIcon,
  appendIcon,
  slots,
  loading,
}: FieldBoxStyle): FieldBoxStyle {
  return { variant, density, rounded, prependIcon, appendIcon, slots, loading };
}

/**
 * Se o campo mostra o "Limpar": a config `clearable` do campo ou, sem ela, o
 * padrão da chave `Field` do `KitDefaults`.
 */
export function useFieldClearable(clearable: boolean | undefined): boolean {
  return !!useKitDefaults("Field", { clearable }).clearable;
}

/**
 * Moldura do controle de um campo de texto: fio, fundo, raio, altura da
 * densidade, anel de foco e de erro, os ícones antes e depois do controle e,
 * com `loading`, o traço que percorre a borda (no `filled`, o fio de baixo).
 * O controle dentro dela leva `fieldControlAttrs(loading)` e
 * `fieldControlClass`. O rótulo continua no `FieldFrame`, ligado ao controle
 * pelo `id`.
 *
 * Com `readonly`, o fio fica tracejado e sem sombra: o campo não esmaece
 * (segue legível e focável), só deixa de parecer editável. Com `onClear`,
 * mostra o botão "Limpar" antes do `appendIcon`; o campo decide quando passar
 * (há valor e não é só leitura). Depois de limpar, o foco volta ao controle.
 *
 * `variant`, `density` e `rounded` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Field`, para todos os campos com moldura; a `global`
 * alcança a densidade e o raio). A prop ou o padrão vencem o `data-density`
 * do ancestral; a `density` aceita valor por breakpoint, resolvido por CSS no
 * escopo em vigor (tela ou contêiner). O campo passa a parte `box` (`useFieldClassNames`) no
 * `className`.
 */
export function FieldBox(
  allProps: FieldBoxStyle & {
    readonly?: boolean;
    /**
     * Desabilitado: a moldura esmaece (o controle de dentro já não soma o
     * próprio esmaecimento), o cursor vira `not-allowed` e o "Limpar" some.
     */
    disabled?: boolean;
    onClear?: () => void;
    /** O painel de sugestões do campo está aberto: vira o `data-open` da moldura. */
    open?: boolean;
    /** Ref da moldura (a âncora do painel de sugestões). */
    ref?: Ref<HTMLDivElement>;
    className?: string;
    /** O `data-slot` da moldura: `field-box`, ou a parte própria do campo (`otp-field-cell`). */
    slot?: string;
    children: ReactNode;
  },
) {
  const {
    variant = "outlined",
    density,
    rounded,
    prependIcon,
    appendIcon,
    slots,
    loading,
    readonly,
    disabled,
    onClear,
    open,
    ref,
    className,
    slot = "field-box",
    children,
  } = useKitDefaults("Field", allProps, { density: SUBTREE_DENSITY });
  const { messages, icons } = useKit();
  const heightClass = useDensityClass(density, "field", "Field.density");
  const pillRadiusClass = usePillLoadingRadiusClass(density);
  const underlined = variant === "underlined";
  // O traço do carregamento anda no fio de baixo onde só ele existe.
  const lineLoading = variant === "filled" || underlined;
  // Avisa só do `rounded` da instância: o dos padrões (`KitDefaults`) vale para as
  // outras variantes e é ignorado aqui em silêncio.
  if (underlined && allProps.rounded !== undefined) {
    warnOnce(
      'Campo: `rounded` não vale em `variant="underlined"` (o sublinhado não tem raio); a prop foi ignorada.',
    );
  }
  return (
    <div
      ref={ref}
      data-slot={slot}
      data-open={open || undefined}
      data-variant={variant}
      data-readonly={readonly || undefined}
      data-disabled={disabled || undefined}
      onClick={focusControl}
      className={cn(
        boxBaseClass,
        boxVariantClasses[variant],
        heightClass,
        // No `filled`, o raio pedido vale só em cima: o fio de baixo segue reto;
        // no `underlined`, não vale.
        rounded &&
          !underlined &&
          (variant === "filled" ? roundedTopClass(rounded) : roundedClass(rounded)),
        readonly && "border-dashed shadow-none",
        disabled && "cursor-not-allowed opacity-50",
        // No `filled` e no `underlined`, o traço anda só no fio de baixo.
        loading &&
          (lineLoading
            ? "motion-loading-line"
            : [
                "motion-loading-border",
                rounded === "full" ? pillRadiusClass : loadingRadiusClass(rounded ?? "sm"),
              ]),
        className,
      )}
    >
      {prependIcon && (
        <IconSlot className={cn("text-muted-foreground", underlined ? "pr-1" : "pl-2.5")}>
          {prependIcon}
        </IconSlot>
      )}
      {slots?.prependInner && (
        <div
          data-slot="field-prepend-inner"
          className="flex shrink-0 items-center self-center pl-1"
        >
          {slots.prependInner}
        </div>
      )}
      {children}
      {onClear && !disabled && (
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={messages.clearInput}
          // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
          className="mx-0.5 self-center md:size-8"
          onClick={(event) => {
            const box = event.currentTarget.closest(`[data-slot="${slot}"]`);
            onClear();
            box?.querySelector<HTMLElement>("[data-field-control]")?.focus();
          }}
        >
          {icons.clear}
        </Button>
      )}
      {slots?.appendInner && (
        <div data-slot="field-append-inner" className="flex shrink-0 items-center self-center pr-1">
          {slots.appendInner}
        </div>
      )}
      {appendIcon && <IconSlot className="pr-2.5 text-muted-foreground">{appendIcon}</IconSlot>}
      {/* Depois dos filhos: é `absolute`, e assim não é o primeiro filho (o alinhamento do `underlined`). */}
      {loading && <LoadingBorder shape={lineLoading ? "line" : "box"} />}
    </div>
  );
}

/**
 * Texto fixo antes ou depois do valor (`R$`, `kg`), dentro da moldura. Não é
 * decorativo: o `id` entra no `aria-describedby` do controle (ver
 * `describedBy`), para quem usa leitor de tela ouvir a unidade.
 */
export function FieldAffix({
  id,
  side,
  className,
  children,
}: {
  id: string;
  side: "prefix" | "suffix";
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      id={id}
      data-slot={`field-${side}`}
      className={cn(
        "flex shrink-0 items-center text-base whitespace-nowrap text-muted-foreground select-none md:text-body",
        side === "prefix" ? "pl-2.5" : "pr-2.5",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Texto do contador (`counter`) para o valor atual; `undefined` sem contador. */
export function counterText(
  messages: KitMessages,
  counter: boolean | number | undefined,
  text: string,
): string | undefined {
  if (counter === undefined || counter === false) return undefined;
  return messages.characterCount(text.length, counter === true ? undefined : counter);
}

/** O limite do `counter` quando o texto passou dele (só com limite numérico); senão `undefined`. */
export function counterOver(
  counter: boolean | number | undefined,
  text: string,
): number | undefined {
  return typeof counter === "number" && text.length > counter ? counter : undefined;
}

/**
 * Erros do campo: o primeiro à vista e, havendo mais, o selo "+N", que abre
 * um popover com os demais. Todos os textos ficam no elemento `errorId` (os
 * demais só para o leitor de tela), que o controle cita no
 * `aria-describedby`: quem não vê o selo ouve todos os erros.
 */
export function FieldErrorText({
  id,
  error,
  className,
  slotProps,
}: {
  id: string;
  error?: readonly string[];
  className?: string;
  /** `popover`: o popover dos demais erros. */
  slotProps?: SlotProps<FieldSlotProps>;
}) {
  const { messages } = useKit();
  // O `slotProps` da chave `Field` dos padrões, sob o da config (todo campo).
  const frameSlotProps = useKitDefaults("Field", { slotProps }).slotProps;
  if (!error || error.length === 0) return null;
  const [first, ...rest] = error;
  return (
    <div className={cn("flex items-start gap-2", className)} data-slot="field-error">
      <p id={errorId(id)} className="flex min-w-0 items-start gap-1.5 text-ui text-destructive">
        <KitIcon name="fieldError" className="mt-0.5 [&_svg]:size-4!" />
        <span className="break-words">
          {first}
          {/* O espaço fica fora do `sr-only`: dentro, a descrição o descarta. */}
          {rest.map((message, index) => (
            <Fragment key={index}>
              {" "}
              <span className="sr-only">{message}</span>
            </Fragment>
          ))}
        </span>
      </p>
      {rest.length > 0 && (
        <Popover
          {...mergeSlotProps<FieldSlotProps["popover"]>({ align: "end" }, frameSlotProps?.popover)}
          title={messages.moreErrorsTitle}
          trigger={
            <Button
              variant="tonal"
              color="danger"
              size="sm"
              aria-label={messages.moreErrors(rest.length)}
              // Selo de 24px; no celular, a área de toque cresce até 44px. A margem
              // negativa centra o selo na linha de 20px do texto sem crescer a linha:
              // o erro empilhado ocupa a mesma altura que o erro único.
              className="relative -my-0.5 ml-auto h-6 shrink-0 rounded-xl px-2 text-meta tabular-nums after:absolute after:-inset-2.5 sm:after:hidden"
            >
              {`+${rest.length}`}
            </Button>
          }
        >
          <ul className="flex flex-col gap-1.5 text-ui text-destructive">
            {rest.map((message, index) => (
              <li key={index} className="flex items-start gap-1.5">
                <KitIcon name="fieldError" className="mt-0.5 [&_svg]:size-4!" />
                <span className="break-words">{message}</span>
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </div>
  );
}

interface FieldFrameProps {
  id: string;
  label: ReactNode;
  /**
   * Obrigatório: com `requiredMark: "required"` nos padrões, o rótulo ganha o
   * asterisco; com `"optional"`, o campo `false` ganha o "(opcional)". O
   * `aria-required` do controle é do campo.
   */
  required?: boolean;
  /**
   * Desabilitado: o `data-disabled` vai na raiz, e o primitivo do rótulo já o
   * esmaece (a ajuda não esmaece).
   */
  disabled?: boolean;
  hint?: ReactNode;
  /** Texto do contador de caracteres (`messages.characterCount`), ao lado da ajuda. */
  counter?: string;
  /**
   * O limite do contador, quando o texto passou dele (ver `counterOver`):
   * `data-over`, a cor de erro e o aviso pela região viva do kit
   * (`useAnnounce`), que só fala ao cruzar.
   */
  counterOver?: number;
  /** Erros do campo, na ordem do schema (ver `FieldErrorText`). */
  error?: readonly string[];
  /**
   * `control`: `<label for>` aponta para o controle e tem id (`labelId`).
   * `group`: o rótulo é um título com id (`labelId`), que o grupo (radio,
   * slider) usa em `aria-labelledby`. `none`: o controle traz o próprio
   * rótulo (checkbox, switch).
   */
  labelMode?: "control" | "group" | "none";
  /**
   * Onde fica o rótulo (`labelPlacement` da config; sem ele, o padrão da
   * chave `Field`). No `labelMode: "none"`, o campo cuida do próprio rótulo.
   */
  labelPlacement?: Responsive<FieldLabelPlacement>;
  children: ReactNode;
  className?: string;
  /**
   * Classes das partes da moldura já resolvidas (`useFieldClassNames`): aqui
   * entram `label`, `hint`, `counter` e `error`.
   */
  classNames?: ClassNames<FieldPart>;
  /** As subpeças da moldura (`FieldSlotProps`): o `popover` dos demais erros. */
  slotProps?: SlotProps<FieldSlotProps>;
  /** Props nativas e eventos da raiz (o campo convencional repassa as dele). */
  rootProps?: FieldRootProps;
}

/**
 * As `classNames` da moldura de um campo: as dos padrões (chave `Field`)
 * somadas às da config. O campo resolve uma vez e entrega cada parte a quem
 * a desenha (`FieldFrame`, `FieldBox`, `FieldAffix`, o controle).
 */
export function useFieldClassNames(
  classNames: ClassNames<FieldPart> | undefined,
): ClassNames<FieldPart> | undefined {
  return useKitDefaults("Field", { classNames }).classNames;
}

/**
 * Anuncia o estouro do limite do contador pela região viva do kit
 * (`useAnnounce`), só ao cruzar (ou quando o limite estourado muda): o leitor
 * de tela não repete a cada tecla, e voltar abaixo do limite não fala.
 */
function useCounterOverAnnounce(over: number | undefined) {
  const { messages } = useKit();
  const announce = useAnnounce();
  const previous = useRef(over);
  useEffect(() => {
    if (over !== undefined && over !== previous.current) announce(messages.counterOver(over));
    previous.current = over;
  }, [over, messages, announce]);
}

/**
 * Casca de um campo: rótulo, controle, ajuda, contador e erro (ícone +
 * texto). Nos campos de texto, o controle vai dentro de uma `FieldBox`.
 */
export function FieldFrame({
  id,
  label,
  required,
  disabled,
  hint,
  counter,
  counterOver: over,
  error,
  labelMode = "control",
  labelPlacement,
  children,
  className,
  classNames,
  slotProps,
  rootProps,
}: FieldFrameProps) {
  useCounterOverAnnounce(over);
  const placement = useFieldLabelPlacement(labelPlacement);
  // `hidden`: o rótulo segue ligado ao controle, só some da tela.
  const labelClass = cn("text-ui text-foreground", placement.label, classNames?.label);
  let labelNode: ReactNode = null;
  if (labelMode === "control") {
    // O id deixa outra parte do campo usar o rótulo como nome (a lista do autocomplete).
    labelNode = (
      <FieldLabel htmlFor={id} id={labelId(id)} className={labelClass}>
        <FieldLabelText label={label} required={required} />
      </FieldLabel>
    );
  } else if (labelMode === "group") {
    labelNode = (
      <FieldTitle id={labelId(id)} className={labelClass}>
        <FieldLabelText label={label} required={required} />
      </FieldTitle>
    );
  }
  const inline = placement.inline && labelNode !== null;
  const hintText = hint && (
    // A ajuda não esmaece com o campo: ela explica por que ele está
    // desabilitado e precisa seguir legível (contraste AA).
    // `div`, não `<p>`: a dica aceita `ReactNode`; o desenho é o do `FieldDescription`.
    <div
      id={hintId(id)}
      // O prefixo da raiz: a parte é `hint`.
      data-slot="field-hint"
      className={cn(fieldHintClass, "text-ui", classNames?.hint)}
    >
      {hint}
    </div>
  );
  return (
    <Field
      {...rootProps}
      data-invalid={!!error || undefined}
      data-disabled={disabled || undefined}
      data-label-placement={placement.base === "top" ? undefined : placement.base}
      className={cn("gap-2", className)}
    >
      {inline ? (
        // Rótulo e controle na mesma linha, alinhados pela linha de base do
        // texto; a ajuda e o erro seguem embaixo, na largura toda.
        <div data-slot="field-inline" className={cn("flex", placement.row)}>
          {labelNode}
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      ) : (
        <>
          {labelNode}
          {children}
        </>
      )}
      {counter === undefined ? (
        hintText
      ) : (
        // A ajuda à esquerda e o contador encostado à direita, na mesma linha.
        <div className="flex items-start gap-3">
          {hintText}
          <p
            id={counterId(id)}
            data-slot="field-counter"
            data-over={over !== undefined || undefined}
            className={cn(
              "ml-auto shrink-0 text-meta tabular-nums",
              over !== undefined ? "text-destructive" : "text-muted-foreground",
              classNames?.counter,
            )}
          >
            {counter}
          </p>
        </div>
      )}
      <FieldErrorText id={id} error={error} className={classNames?.error} slotProps={slotProps} />
    </Field>
  );
}
