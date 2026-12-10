import type { FieldInputProps, InputSlotProps } from "../field-types";
import type { SlotProps } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";

/**
 * Os atributos nativos do controle de texto (`slotProps.input`): os da chave
 * `Field` do `KitDefaults` sob os da config. Vão depois dos do kit no
 * controle: o `autoComplete`, o `inputMode` e o `enterKeyHint` do app vencem
 * os padrões do campo; valor, `id`, `aria-*` e eventos não estão no tipo e
 * seguem do kit.
 */
export function useFieldInputProps(
  slotProps: SlotProps<InputSlotProps> | undefined,
): Partial<FieldInputProps> {
  return useKitDefaults("Field", { slotProps }).slotProps?.input ?? {};
}
