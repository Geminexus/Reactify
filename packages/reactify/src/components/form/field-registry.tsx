import type { FieldConfig, FieldRenderer, FieldType } from "./field-types";
import { AutocompleteFieldRenderer } from "./fields/autocomplete-field";
import { CheckboxFieldRenderer } from "./fields/checkbox-field";
import { CurrencyFieldRenderer } from "./fields/currency-field";
import { DateFieldRenderer } from "./fields/date-field";
import { DateTimeFieldRenderer } from "./fields/date-time-field";
import { FileFieldRenderer } from "./fields/file-field";
import { NumberFieldRenderer } from "./fields/number-field";
import { OtpFieldRenderer } from "./fields/otp-field";
import { RadioFieldRenderer } from "./fields/radio-field";
import { SearchFieldRenderer } from "./fields/search-field";
import { SecretFieldRenderer } from "./fields/secret-field";
import { CascadeFieldRenderer } from "./fields/cascade-field";
import { SelectFieldRenderer } from "./fields/select-field";
import { TreeSelectFieldRenderer } from "./fields/tree-select-field";
import { SliderFieldRenderer } from "./fields/slider-field";
import { SwitchFieldRenderer } from "./fields/switch-field";
import { TextFieldRenderer } from "./fields/text-field";
import { ColorFieldRenderer } from "./fields/color-field";
import { TagsFieldRenderer } from "./fields/tags-field";
import { MentionsFieldRenderer } from "./fields/mentions-field";
import { TextareaFieldRenderer } from "./fields/textarea-field";
import { TimeFieldRenderer } from "./fields/time-field";
import { MonthFieldRenderer } from "./fields/month-field";
import { YearFieldRenderer } from "./fields/year-field";
import { WeekFieldRenderer } from "./fields/week-field";

/** Um renderizador por tipo, cada um recebendo a config do seu próprio tipo. */
type FieldRegistry = { [T in FieldType]: FieldRenderer<Extract<FieldConfig, { type: T }>> };

/**
 * Registro fechado dos campos. Tipo novo na união `FieldConfig` sem entrada
 * aqui reprova no `tsc` (o `satisfies` exige todas as chaves).
 */
export const fieldRegistry = {
  text: TextFieldRenderer,
  textarea: TextareaFieldRenderer,
  number: NumberFieldRenderer,
  currency: CurrencyFieldRenderer,
  otp: OtpFieldRenderer,
  tags: TagsFieldRenderer,
  mentions: MentionsFieldRenderer,
  color: ColorFieldRenderer,
  select: SelectFieldRenderer,
  cascade: CascadeFieldRenderer,
  "tree-select": TreeSelectFieldRenderer,
  autocomplete: AutocompleteFieldRenderer,
  search: SearchFieldRenderer,
  checkbox: CheckboxFieldRenderer,
  switch: SwitchFieldRenderer,
  radio: RadioFieldRenderer,
  slider: SliderFieldRenderer,
  date: DateFieldRenderer,
  datetime: DateTimeFieldRenderer,
  time: TimeFieldRenderer,
  month: MonthFieldRenderer,
  year: YearFieldRenderer,
  week: WeekFieldRenderer,
  secret: SecretFieldRenderer,
  file: FileFieldRenderer,
} satisfies FieldRegistry;

/** Renderizador da config, com o tipo estreitado pela chave. */
export function rendererFor(config: FieldConfig): FieldRenderer {
  // A união discriminada garante que `fieldRegistry[config.type]` recebe a
  // config do próprio tipo; o TS não correlaciona isso sozinho.
  return fieldRegistry[config.type] as FieldRenderer;
}
