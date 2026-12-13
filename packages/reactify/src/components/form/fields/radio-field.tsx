import { useEffect, useId, useMemo, type ReactElement, type Ref } from "react";

import type {
  FieldConfig,
  FieldOptionAccessors,
  FieldOptionRender,
  FieldOptionValue,
  FieldOptions,
  FieldRendererProps,
  RadioFieldLayoutConfig,
} from "../field-types";
import {
  configOptions,
  findOption,
  optionKey,
  optionNameProps,
  optionSupport,
  warnUnknownValue,
} from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { RadioGroup, RadioGroupItem } from "../../../primitives/radio-group";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  ChoiceOptionText,
  choiceListClass,
  choiceRowClass,
  choiceRowDimClass,
  reasonDimClass,
  describedBy,
  FieldFrame,
  labelId,
  useFieldClassNames,
} from "./field-frame";

export type RadioFieldConfig = Extract<FieldConfig, { type: "radio" }>;

/**
 * A lista de cartões: um sob o outro e, com `inline`, lado a lado a partir de
 * `md` (cada cartão com pelo menos 12rem).
 */
const cardListClass = (inline?: boolean) =>
  cn("gap-2", inline && "md:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] md:gap-3");

/**
 * O cartão de cada opção: superfície com fio, raio do kit e altura de toque
 * folgada; o texto cresce e o botão fica num dos lados. Marcado, a borda e o anel vão
 * ao `primary`; com o foco no botão, o cartão inteiro ganha o anel de foco.
 */
const cardRowClass = cn(
  "flex min-h-16 cursor-pointer items-center gap-4 rounded-lg border border-border",
  "bg-card px-5 py-3 text-ui text-card-foreground transition-colors",
  "hover:border-ring data-checked:border-primary data-checked:ring-1 data-checked:ring-primary",
  "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
  "[&>[data-slot=radio-group-item]]:shrink-0 [&>span:not([data-slot])]:flex-1",
);

/**
 * Escolha única com as opções à vista (até ~5), cada uma com descrição opcional.
 *
 * As `options` aceitam `FieldOption`, textos ou objetos da API (com
 * `optionLabel` e `optionValue`); o formulário guarda o `value` original (o
 * número continua número). Opção `disabled` não se escolhe; com motivo (texto),
 * o motivo aparece legível sob o rótulo. O `renderItem` desenha o texto ao
 * lado do botão (o botão, o `<label>` e o teclado seguem do campo). Valor guardado
 * que não está nas opções avisa em desenvolvimento e o grupo fica sem
 * escolha. O radio não agrupa: `group` vale só no `select`. Com `inline`, as
 * opções ficam em linha a partir de `md` (no celular seguem em coluna). Com
 * `layout="cards"`, cada opção vira um cartão clicável inteiro (título,
 * descrição e o botão no fim ou, com `indicatorPlacement="start"`, no
 * começo); a forma sai em `data-layout` na raiz, o lado do botão em
 * `data-indicator-placement` e a opção escolhida leva `data-checked`.
 *
 * Partes: da chave `Field`, `label`, `hint` e `error`; própria
 * (`radioFieldParts`, chave `RadioField`), `option` (a linha de cada opção,
 * com o botão e o texto) e `control` (o círculo de cada opção; para o anel
 * com ponto: `control: "data-checked:bg-transparent data-checked:border-2
 * [&_[data-slot=radio-group-dot]]:bg-primary"`). A linha tem 44px de altura mínima abaixo de 768px
 * (`md`) e 32px a partir dele: para trocar a de cima, use `md:`.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function RadioFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<RadioFieldConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  const resolved = useKitDefaults("RadioField", {
    classNames: config.classNames,
    layout: config.layout,
    indicatorPlacement: config.indicatorPlacement,
  });
  const own = resolved.classNames;
  const layout = resolved.layout ?? "list";
  const cards = layout === "cards";
  // O lado do botão só vale nos cartões; na lista, o botão vem sempre antes.
  const placement = cards ? (resolved.indicatorPlacement ?? "end") : undefined;
  const { options: list, optionLabel, optionValue, name } = config;
  // Normaliza só quando a lista ou a leitura mudam.
  const options = useMemo(
    () => configOptions({ options: list, optionLabel, optionValue }, "RadioField", name),
    [list, optionLabel, optionValue, name],
  );
  const chosen = findOption(options, value);
  const baseId = useId();
  const unknown = value !== undefined && value !== null && value !== "" && !chosen;

  useEffect(() => {
    if (unknown) warnUnknownValue("RadioField", config.name, value);
  }, [unknown, value, config.name]);

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      labelMode="group"
      classNames={classNames}
      slotProps={config.slotProps}
      // A forma sai na raiz, para o CSS e o teste do app a lerem.
      rootProps={
        {
          ...rootProps,
          "data-layout": layout,
          "data-indicator-placement": placement,
        } as typeof rootProps
      }
    >
      <RadioGroup
        id={id}
        name={config.name}
        disabled={disabled}
        readOnly={readonly}
        aria-required={required || undefined}
        // O Base UI recebe o `value` original e compara por `===`: as opções
        // `42` e `"42"` são duas, e o envio nativo do `<form>` leva o valor.
        value={chosen ? chosen.value : null}
        onValueChange={(next) => onChange(findOption(options, next)?.value)}
        inputRef={inputRef as Ref<HTMLInputElement>}
        aria-labelledby={labelId(id)}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        className={cn(
          cards ? cardListClass(config.inline) : choiceListClass(config.inline),
          disabled && "opacity-50",
        )}
      >
        {options.map((option, index) => {
          const off = disabled || !!option.disabled;
          const supportId = `${baseId}-${index}-support`;
          const selected = chosen === option;
          const item = (
            <RadioGroupItem
              value={option.value}
              disabled={!!option.disabled}
              onBlur={onBlur}
              {...optionNameProps(
                option,
                !config.renderItem && optionSupport(option) !== undefined ? supportId : undefined,
              )}
              // Com motivo, a linha não esmaece: o botão esmaece sozinho.
              className={cn(!cards && "mt-0.5", reasonDimClass(option, disabled), own?.control)}
            />
          );
          const text = (
            <ChoiceOptionText
              option={option}
              supportId={supportId}
              renderItem={config.renderItem}
              selected={selected}
              disabled={off}
              groupDisabled={disabled}
              // No cartão, o rótulo é o título: peso médio.
              classNames={
                cards ? { ...own, optionLabel: cn("font-medium", own?.optionLabel) } : own
              }
            />
          );
          return (
            <label
              key={optionKey(option.value)}
              data-slot="radio-field-option"
              data-checked={selected || undefined}
              className={cn(
                cards ? cardRowClass : choiceRowClass,
                off && "cursor-not-allowed",
                choiceRowDimClass(option, disabled),
                own?.option,
              )}
            >
              {/* No cartão com `end`, o botão vai no fim; a ordem do DOM segue a visual. */}
              {placement === "end" ? (
                <>
                  {text}
                  {item}
                </>
              ) : (
                <>
                  {item}
                  {text}
                </>
              )}
            </label>
          );
        })}
      </RadioGroup>
    </FieldFrame>
  );
}

/**
 * Props do `RadioField`: a config do tipo `radio` mais o contrato de valor (o
 * `value` da opção ou `null`). `T` é o item de `options` quando são objetos
 * da API: `optionLabel` e `optionValue` conferem as chaves dele. `V` é o
 * tipo do valor, inferido do `value`, do `defaultValue` ou do `onChange`.
 */
export type RadioFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> = Omit<
  ConventionalProps<RadioFieldConfig, V | null>,
  "options" | "optionLabel" | "optionValue" | "renderItem" | "layout" | "indicatorPlacement"
> &
  // Em união: o `indicatorPlacement` só existe com `layout="cards"`.
  RadioFieldLayoutConfig &
  FieldOptionAccessors<T> & {
    options: FieldOptions<T>;
    /** Desenha o texto ao lado do botão de cada opção; `option.item` é o objeto da API. */
    renderItem?: FieldOptionRender<T>;
  };

/**
 * Uma opção com todas à vista, fora do `FormBuilder`. O valor é o `value` da opção, com o tipo original (`null` sem escolha); controlado com `value`, não controlado com `defaultValue`.
 *
 * Com `layout="cards"` (também no `KitDefaults`, chave `RadioField`), cada
 * opção é um cartão: o rótulo como título, a `description` como linha de
 * apoio e o botão no fim (`indicatorPlacement="start"` o põe no começo; só
 * existe nos cartões). Teclado e leitor de tela seguem iguais.
 *
 * @example <RadioField label="Canal" options={["Loja virtual", "Balcão"]} />
 * @example
 * <RadioField
 *   label="Entrega"
 *   layout="cards"
 *   options={[
 *     { value: "padrao", label: "Padrão", description: "Até 5 dias úteis" },
 *     { value: "expressa", label: "Expressa", description: "Em 24 horas" },
 *   ]}
 * />
 */
export function RadioField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: RadioFieldProps<T, V>,
): ReactElement {
  return (
    <RadioFieldRenderer
      {...useConventionalField<RadioFieldConfig, FieldOptionValue | null>(
        "radio",
        props as unknown as ConventionalProps<RadioFieldConfig, FieldOptionValue | null>,
        null,
      )}
    />
  );
}
