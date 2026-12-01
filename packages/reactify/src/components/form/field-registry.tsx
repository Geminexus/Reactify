import type { FieldConfig, FieldRenderer, FieldType } from "./field-types";
import { AutocompleteField } from "./fields/autocomplete-field";
import { CheckboxField } from "./fields/checkbox-field";
import { CurrencyField } from "./fields/currency-field";
import { DateField } from "./fields/date-field";
import { FileField } from "./fields/file-field";
import { NumberField } from "./fields/number-field";
import { OtpField } from "./fields/otp-field";
import { RadioField } from "./fields/radio-field";
import { SecretField } from "./fields/secret-field";
import { SelectField } from "./fields/select-field";
import { SliderField } from "./fields/slider-field";
import { SwitchField } from "./fields/switch-field";
import { TextField } from "./fields/text-field";
import { TextareaField } from "./fields/textarea-field";

/** Um renderizador por tipo, cada um recebendo a config do seu próprio tipo. */
type FieldRegistry = { [T in FieldType]: FieldRenderer<Extract<FieldConfig, { type: T }>> };

/**
 * Registro fechado dos campos. Tipo novo na união `FieldConfig` sem entrada
 * aqui reprova no `tsc` (o `satisfies` exige todas as chaves).
 */
export const fieldRegistry = {
  text: TextField,
  textarea: TextareaField,
  number: NumberField,
  currency: CurrencyField,
  otp: OtpField,
  select: SelectField,
  autocomplete: AutocompleteField,
  checkbox: CheckboxField,
  switch: SwitchField,
  radio: RadioField,
  slider: SliderField,
  date: DateField,
  secret: SecretField,
  file: FileField,
} satisfies FieldRegistry;

/** Renderizador da config, com o tipo estreitado pela chave. */
export function rendererFor(config: FieldConfig): FieldRenderer {
  // A união discriminada garante que `fieldRegistry[config.type]` recebe a
  // config do próprio tipo; o TS não correlaciona isso sozinho.
  return fieldRegistry[config.type] as FieldRenderer;
}
