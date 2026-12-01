import type { Ref } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { XIcon } from "lucide-react";

import type { FieldConfig, FieldOption, FieldRendererProps } from "../field-types";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "../../../primitives/combobox";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttr,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";

type MultiselectConfig = Extract<FieldConfig, { type: "multiselect" }>;

/**
 * Várias escolhas de uma lista, com busca: o `Combobox` múltiplo do Base UI
 * com chips (Backspace no campo vazio tira a última). O formulário guarda os
 * `value` das opções, na ordem em que foram escolhidas.
 */
export function MultiselectField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<MultiselectConfig>) {
  const { messages } = useKit();
  const anchor = useComboboxAnchor();
  const values = Array.isArray(value) ? value : [];
  const selected = values
    .map((item) => config.options.find((option) => option.value === item))
    .filter((option): option is FieldOption => option !== undefined);

  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <FieldBox {...fieldBoxStyle(config)}>
        <Combobox
          multiple
          autoHighlight
          items={config.options}
          value={selected}
          onValueChange={(next: FieldOption[]) => onChange(next.map((option) => option.value))}
          itemToStringLabel={(option: FieldOption) => option.label}
          isItemEqualToValue={(a: FieldOption, b: FieldOption) => a.value === b.value}
          inputRef={inputRef as Ref<HTMLInputElement>}
        >
          <ComboboxChips
            ref={anchor}
            // Os chips têm fio e anel próprios (`focus-within`, `has-aria-invalid`): somem aqui.
            className={cn(fieldControlClass, "focus-within:ring-0 has-aria-invalid:ring-0")}
          >
            <ComboboxValue>
              {(chosen: FieldOption[]) => (
                <>
                  {chosen.map((option) => (
                    <ComboboxChip key={option.value} showRemove={false} className="h-7 text-ui">
                      {option.label}
                      <ComboboxPrimitive.ChipRemove
                        aria-label={messages.removeOption(option.label)}
                        // 24px à vista; no celular a área de toque cresce a 44px sem mexer no layout.
                        className="relative -mr-1 flex size-6 items-center justify-center rounded-full text-muted-foreground after:absolute after:-inset-2.5 hover:bg-background hover:text-foreground md:after:hidden"
                      >
                        <XIcon className="size-3.5" aria-hidden />
                      </ComboboxPrimitive.ChipRemove>
                    </ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    {...fieldControlAttr}
                    id={id}
                    onBlur={onBlur}
                    placeholder={
                      chosen.length === 0
                        ? (config.placeholder ?? messages.multiselectPlaceholder)
                        : undefined
                    }
                    aria-invalid={!!error || undefined}
                    aria-describedby={describedBy(id, config.help, error)}
                    className="h-8 bg-transparent text-body"
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>{messages.noOptionFound}</ComboboxEmpty>
            <ComboboxList>
              {(option: FieldOption) => (
                <ComboboxItem key={option.value} value={option} className="min-h-11 md:min-h-8">
                  {option.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FieldBox>
    </FieldFrame>
  );
}
