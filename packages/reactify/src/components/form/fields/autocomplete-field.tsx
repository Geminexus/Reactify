import { useRef, type ReactElement } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";

import type {
  FieldConfig,
  FieldOption,
  FieldOptionAccessors,
  FieldOptionRender,
  FieldOptionValue,
  FieldOptions,
  FieldRendererProps,
} from "../field-types";
import { sameOptionValue } from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Combobox } from "../../../primitives/combobox";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { FieldPopup } from "./field-popup";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { useFieldInputProps } from "./field-input";
import { useAutocompleteHandlers, useAutocompleteOptions } from "./autocomplete-field-data";
import { BoxAction, ChosenChips, compactChip, OptionsList } from "./autocomplete-field-parts";

export type AutocompleteFieldConfig = Extract<FieldConfig, { type: "autocomplete" }>;

/**
 * Escolha numa lista com busca, sobre o `Combobox` do Base UI. As opções vêm
 * de `options` (lista fixa, filtrada pelo rótulo) ou de `loadOptions` (busca
 * no servidor, sem filtro local).
 *
 * Com `loadOptions`, a busca roda ao abrir a lista (na hora) e depois de uma
 * pausa curta na digitação com ela aberta: cada busca ganha um número, e só a resposta
 * da mais recente entra na lista (a antiga que chega depois é descartada).
 * Fechar a lista também descarta a busca pendente e tira o `loading`, que
 * fica só enquanto a busca mais recente não volta; nesse tempo a lista fica
 * vazia, com "Buscando…". Erro de `loadOptions` vira o texto de erro na lista.
 *
 * As `options` fixas aceitam `FieldOption`, textos ou objetos da API (com
 * `optionLabel` e `optionValue`). Opção `disabled` aparece e não se escolhe;
 * o autocomplete não agrupa (`group` vale só no `select`). Com `options` e
 * sem `allowCreate`, valor guardado que não está nelas avisa em
 * desenvolvimento (com `loading`, espera as opções chegarem).
 *
 * O formulário guarda só o `value` (ou a lista deles, com `multiple`), com o
 * tipo original (o número continua número). O rótulo sai das opções já vistas; o valor que nenhuma busca trouxe (edição)
 * pede o rótulo a `loadOption` e, sem ela, aparece como o próprio valor.
 *
 * Com `clearable`, o botão Limpar é o do `Combobox`: além de zerar o valor,
 * ele zera o texto digitado e devolve o foco ao input; a seta que abre a
 * lista fica ao lado dele. Com `options`, `filter` troca o critério de busca
 * (recebe a opção com `description`); com `loadOptions`, `minQueryLength`
 * segura a busca até o texto ter o tamanho dado. Com `multiple`, `maxChips`
 * limita os chips à vista e o resto vira o botão "+N", que abre a lista.
 *
 * O `renderItem` desenha cada opção (com `option.item`, o objeto da API).
 * Rótulo em nó pede `textValue` (o texto do campo e o filtro); com ele, o
 * `textValue` é o nome da opção. `slotProps` alcança o `ListItem` da opção
 * padrão (`listItem`), o `Chip` das escolhas (`chip`) e o popover dos erros
 * (`popover`).
 *
 * A lista aberta se ancora na moldura inteira (com o `prependIcon` e o
 * Limpar) e tem a largura dela. `popupHeader` e `popupFooter` ficam fixos
 * acima e abaixo das opções, fora da lista; o Tab vai do input às ações
 * deles, e Esc ou Shift+Tab voltam ao input. Em função, recebem os
 * `FieldPopupControls` (o texto, `close`, `clear`, que apaga só o texto, e
 * `focusInput`).
 *
 * Partes: as da chave `Field` (`control` é o input da busca) e as próprias
 * (`autocompleteFieldParts`, chave `AutocompleteField`): `popup` (a lista
 * aberta), `popupHeader` e `popupFooter`, `option` (cada opção, em volta do
 * `renderItem`), `chip` (cada escolha do `multiple`) e `empty` (o texto da
 * lista vazia, da busca e do erro). A altura mínima da opção vem de `--density-option-height`
 * e segue a densidade do `<html>`; para trocá-la, use `min-h-*` na parte.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function AutocompleteFieldRenderer({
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
}: FieldRendererProps<AutocompleteFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  // As classes e o `slotProps` da chave `AutocompleteField` dos padrões, sob os da config.
  const { classNames: own, slotProps } = useKitDefaults("AutocompleteField", {
    classNames: config.classNames,
    slotProps: config.slotProps,
  });
  const inputProps = useFieldInputProps(slotProps);
  // A moldura inteira (com o ícone e o Limpar) é a âncora do painel.
  const box = useRef<HTMLDivElement>(null);
  const options = useAutocompleteOptions({ config, value });
  const { multiple, values, selected, text, textOfOption } = options;
  const actions = useRef<ComboboxPrimitive.Root.Actions | null>(null);
  const field = useAutocompleteHandlers({
    config,
    options,
    onChange,
    readonly,
    disabled,
    inputRef,
    actions,
  });
  const chip = compactChip(own?.chip, slotProps?.chip);

  const input = (
    <ComboboxPrimitive.Input
      render={<Input />}
      ref={field.setInput}
      {...fieldControlAttrs(field.busy)}
      {...inputProps}
      id={id}
      onBlur={onBlur}
      onKeyDown={field.onKeyDown}
      aria-required={required || undefined}
      placeholder={
        multiple && values.length > 0
          ? undefined
          : (config.placeholder ?? messages.searchPlaceholder)
      }
      aria-invalid={!!error || undefined}
      aria-describedby={describedBy(id, { hint: config.hint, error })}
      className={cn(
        fieldControlClass,
        // Com chips, o input parado e vazio não ocupa a linha (numa linha
        // estreita ele quebrava sozinho e deixava uma faixa vazia sob os
        // chips); com foco ou texto, abre 4rem para digitar; sem chip, o
        // placeholder fica com o respiro de sempre. A base é fixa, no
        // lugar do `flex-1`: com `0%`, o `w-full` do input venceria.
        multiple &&
          (text === "" && values.length > 0
            ? "flex-[1_1_0px] px-0 focus:flex-[1_1_4rem] focus:px-1"
            : "flex-[1_1_4rem] px-1"),
        classNames?.control,
      )}
    />
  );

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
      classNames={classNames}
      slotProps={slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        ref={box}
        {...fieldBoxStyle(config)}
        loading={field.busy}
        readonly={readonly}
        disabled={disabled}
        open={field.popupOpen}
        className={classNames?.box}
      >
        <Combobox<FieldOption, boolean>
          multiple={multiple}
          defaultOpen={field.startOpen}
          actionsRef={actions}
          items={options.items}
          filter={field.filter}
          value={multiple ? selected : (selected[0] ?? null)}
          onValueChange={field.onValueChange}
          inputValue={multiple ? text : undefined}
          onInputValueChange={field.onInputValueChange}
          onItemHighlighted={field.onItemHighlighted}
          itemToStringLabel={textOfOption}
          isItemEqualToValue={(a: FieldOption, b: FieldOption) => sameOptionValue(a.value, b.value)}
          readOnly={readonly}
          disabled={disabled}
          onOpenChange={field.onOpenChange}
        >
          <div className="flex min-w-0 flex-1 items-stretch">
            {multiple ? (
              <ChosenChips
                selected={selected}
                maxChips={field.maxChips}
                readonly={readonly || disabled}
                chip={chip}
                text={textOfOption}
                onRemove={(option) => {
                  field.commit(
                    selected.filter((item) => !sameOptionValue(item.value, option.value)),
                  );
                  field.localInput.current?.focus();
                }}
              >
                {input}
              </ChosenChips>
            ) : (
              input
            )}
            <BoxAction
              clear={clearable && !readonly && !disabled && values.length > 0}
              readonly={readonly || disabled}
            />
          </div>
          <FieldPopup
            slot="autocomplete-field"
            anchor={box}
            inputRef={field.localInput}
            header={config.popupHeader}
            footer={config.popupFooter}
            controls={field.popupControls}
            empty={field.emptyText}
            classNames={own}
          >
            <OptionsList
              labelledBy={labelId(id)}
              renderItem={config.renderItem}
              // A opção segue a subárvore: a lista põe o respiro da opção (`--density-option-padding-y`).
              listItem={slotProps?.listItem ?? {}}
              className={own?.option}
            />
          </FieldPopup>
        </Combobox>
      </FieldBox>
    </FieldFrame>
  );
}

// Vazio estável do modo `multiple`: o mesmo array a cada render.
const noItems: FieldOptionValue[] = [];

type AutocompleteBaseProps<V, T> = Omit<
  ConventionalProps<AutocompleteFieldConfig, V>,
  "options" | "optionLabel" | "optionValue" | "multiple" | "renderItem"
> &
  FieldOptionAccessors<T> & {
    options?: FieldOptions<T>;
    /** Desenha cada opção da lista; `option.item` é o objeto da API. Ver `FieldOptionRender`. */
    renderItem?: FieldOptionRender<T>;
  };

/**
 * Props do `AutocompleteField`: o valor é o `value` da opção (texto ou
 * número, com o tipo original) ou `null`, ou a lista deles com
 * `multiple: true`. União discriminada por `multiple`, para o `onChange` ter
 * o tipo certo sem cast. `T` é o item de `options` quando são objetos da API:
 * `optionLabel` e `optionValue` conferem as chaves dele. `V` é o tipo do
 * valor, inferido do `value`, do `defaultValue` ou do `onChange`.
 */
export type AutocompleteFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> =
  | (AutocompleteBaseProps<V | null, T> & { multiple?: false })
  | (AutocompleteBaseProps<V[], T> & { multiple: true });

/**
 * Opção buscável de uma lista longa fora do `FormBuilder`. Com `multiple`, o
 * valor é a lista dos `value` (`[]` sem escolha); sem ele, um `value` ou
 * `null`. Controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <AutocompleteField label="Cliente" options={[{ value: "c1", label: "Padaria Estrela" }]} />
 */
export function AutocompleteField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: AutocompleteFieldProps<T, V>,
): ReactElement {
  type Value = FieldOptionValue | FieldOptionValue[] | null;
  // As duas formas do valor dividem o mesmo renderizador; o cast só junta a
  // união, e o `multiple` decide o vazio. A segurança de tipos vem da união
  // pública (`AutocompleteFieldProps`), não deste cast interno.
  return (
    <AutocompleteFieldRenderer
      {...useConventionalField<AutocompleteFieldConfig, Value>(
        "autocomplete",
        props as unknown as ConventionalProps<AutocompleteFieldConfig, Value>,
        props.multiple ? noItems : null,
      )}
    />
  );
}
