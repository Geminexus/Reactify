import { useRef, type ReactElement, type Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Button } from "../../actions/button/button";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useHydrated } from "../../../lib/use-hydrated";
import { cn } from "../../../lib/utils";
import { Input } from "../../../primitives/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import { ColorPanel, SwatchSample } from "./color-field-panel";
import { useColorValue } from "./color-field-value";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useFieldInputProps } from "./field-input";

export type ColorFieldConfig = Extract<FieldConfig, { type: "color" }>;

/**
 * Cor, digitada ou escolhida no painel que a amostra abre: a área de
 * saturação e brilho, o trilho de matiz (e o de opacidade, com `alpha`), o
 * conta-gotas onde o navegador o oferece e a paleta (`swatches`). O valor é o
 * texto da cor no `format` (`"#1D4ED8"`); a digitação aceita hex, `rgb()` e
 * `hsl()` e normaliza ao sair. Com `swatchesOnly`, o painel traz só a paleta
 * e o valor é sempre uma das cores dela, como foi escrita (um tom do kit
 * continua sendo o nome do tom).
 *
 * Na área, ← e → movem a saturação e ↑ e ↓ o brilho; nos trilhos, as setas
 * andam e Home e End vão às pontas; com Shift, o passo é dez vezes maior.
 * Alt+↓ no texto abre o painel.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`colorFieldParts`, chave `ColorField`).
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function ColorFieldRenderer({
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
}: FieldRendererProps<ColorFieldConfig>) {
  const { messages } = useKit();
  const hydrated = useHydrated();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const own = useKitDefaults("ColorField", { classNames: config.classNames }).classNames;
  const anchor = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const swatchRef = useRef<HTMLButtonElement>(null);
  const popupSlot = "color-field-popup";
  const color = useColorValue({ config, value, onChange, readonly, disabled, anchor });
  const { paletteOnly, open, setOpen, display, leave, reset } = color;
  const shownError = color.ownError ? [color.ownError] : error;
  const sample = <SwatchSample paint={color.paint} className={own?.swatch} />;

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={shownError}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          // Só leitura ou desabilitado: o painel não abre.
          if (next && (readonly || disabled)) return;
          setOpen(next);
          if (!next) {
            leave();
            onBlur();
          }
        }}
      >
        <div
          ref={anchor}
          // O texto se julga quando o foco sai da moldura inteira, não quando
          // passa do input para a amostra ou para o botão de limpar.
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (event.currentTarget.contains(next)) return;
            if (open || next?.closest(`[data-slot=${popupSlot}]`)) return;
            leave();
          }}
        >
          <FieldBox
            {...fieldBoxStyle(config)}
            readonly={readonly}
            disabled={disabled}
            open={open}
            onClear={
              clearable && !readonly && display !== ""
                ? () => {
                    reset();
                    onChange(undefined);
                  }
                : undefined
            }
            className={classNames?.box}
          >
            {readonly || disabled ? (
              <span className="flex items-center self-center pr-1.5 pl-2.5">{sample}</span>
            ) : (
              <PopoverTrigger
                render={
                  <Button
                    variant="text"
                    color="neutral"
                    size="icon"
                    aria-label={messages.openColorPicker}
                    // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
                    className="mx-0.5 self-center group-data-[variant=underlined]/field-box:justify-start md:size-8"
                  />
                }
              >
                {sample}
              </PopoverTrigger>
            )}
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              {...inputProps}
              value={display}
              onChange={(event) => color.type(event.target.value)}
              onKeyDown={(event) => {
                if (readonly || disabled) return;
                if (event.key === "ArrowDown" && event.altKey) {
                  event.preventDefault();
                  setOpen(true);
                  return;
                }
                // Enter envia o formulário sem sair do campo: o texto se julga antes.
                if (event.key === "Enter") leave();
              }}
              onBlur={onBlur}
              readOnly={readonly}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={config.placeholder ?? (paletteOnly ? undefined : "#000000")}
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(fieldControlClass, "pl-0.5 tabular-nums", classNames?.control)}
            />
          </FieldBox>
        </div>
        <PopoverContent
          anchor={anchor}
          align="start"
          initialFocus={paletteOnly ? swatchRef : areaRef}
          data-slot={popupSlot}
          // O painel é um diálogo: leva o nome do botão que o abre.
          aria-label={messages.openColorPicker}
          className={cn("flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3", own?.popup)}
        >
          {open && (
            <ColorPanel
              color={color}
              eyeDropper={hydrated && config.eyeDropper !== false}
              areaRef={areaRef}
              swatchRef={swatchRef}
              classNames={own}
            />
          )}
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}

/** Props do `ColorField`: a config do tipo `color` mais o contrato de valor (o texto da cor). */
export type ColorFieldProps = ConventionalProps<ColorFieldConfig, string | null>;

/**
 * Cor fora do `FormBuilder`, com o mesmo painel do campo `color` do
 * formulário. Controlado com `value`, não controlado com `defaultValue`; o
 * `onChange` recebe o texto da cor no `format` (`"#1D4ED8"`) e `undefined` ao
 * limpar. Serve direto no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <ColorField label="Cor da marca" defaultValue="#1D4ED8" swatches={["#1D4ED8", "#F59E0B"]} />
 */
export function ColorField(props: ColorFieldProps): ReactElement {
  return (
    <ColorFieldRenderer
      {...useConventionalField<ColorFieldConfig, string | null>("color", props, null)}
    />
  );
}
