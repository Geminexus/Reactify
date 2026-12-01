import { useState, type Ref } from "react";
import { format, isValid, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { ptBR } from "react-day-picker/locale";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Button } from "../../actions/button/button";
import { formatDate } from "../../../lib/format";
import { cn } from "../../../lib/utils";
import { Calendar } from "../../../primitives/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttr,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";

type DateConfig = Extract<FieldConfig, { type: "date" }>;

/** Formato do valor no formulário: data sem hora, ISO (`2026-12-01`). */
const VALUE_FORMAT = "yyyy-MM-dd";

function toDate(value: unknown): Date | undefined {
  if (typeof value !== "string") return undefined;
  const date = parse(value, VALUE_FORMAT, new Date());
  return isValid(date) ? date : undefined;
}

/**
 * Data sem hora: gatilho com a data por extenso curto (pt-BR), dentro da
 * moldura, que abre o `calendar` num popover. O valor vai ao formulário como `yyyy-MM-dd`.
 */
export function DateField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<DateConfig>) {
  const { messages } = useKit();
  const [open, setOpen] = useState(false);
  const selected = toDate(value);
  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) onBlur();
        }}
      >
        <FieldBox {...fieldBoxStyle(config)} className="overflow-hidden">
          <PopoverTrigger
            render={
              // O Button do kit (`text`: hover e press dele) sem a caixa própria: a
              // moldura desenha fio, raio e anel; a altura vem da densidade.
              <Button
                {...fieldControlAttr}
                id={id}
                ref={inputRef as Ref<HTMLButtonElement>}
                variant="text"
                color="neutral"
                aria-invalid={!!error || undefined}
                aria-describedby={describedBy(id, config.help, error)}
                className={cn(
                  fieldControlClass,
                  "justify-start font-normal tabular-nums focus-visible:outline-0 sm:h-auto",
                  !selected && "text-muted-foreground",
                )}
              />
            }
          >
            <CalendarIcon aria-hidden />
            {selected
              ? formatDate(selected, "date")
              : (config.placeholder ?? messages.datePlaceholder)}
          </PopoverTrigger>
        </FieldBox>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={ptBR}
            selected={selected}
            defaultMonth={selected}
            onSelect={(date) => {
              onChange(date ? format(date, VALUE_FORMAT) : undefined);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}
