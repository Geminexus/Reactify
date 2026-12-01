import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Slider } from "../../../primitives/slider";
import { formatCount } from "../../../lib/format";
import { describedBy, FieldFrame } from "./field-frame";

type SliderConfig = Extract<FieldConfig, { type: "slider" }>;

/**
 * Valor numa faixa contínua, com o número à vista (tabular). Sem valor, o
 * controle parte do mínimo, mas o formulário só recebe número quando a pessoa
 * mexe.
 */
export function SliderField({
  config,
  id,
  value,
  onChange,
  onBlur,
  error,
}: FieldRendererProps<SliderConfig>) {
  const min = config.min ?? 0;
  const max = config.max ?? 100;
  const current = typeof value === "number" ? value : undefined;
  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error} labelMode="group">
      <div className="flex min-h-11 items-center gap-4 md:min-h-8">
        <Slider
          value={[current ?? min]}
          min={min}
          max={max}
          step={config.step ?? 1}
          onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
          onValueCommitted={onBlur}
          aria-label={config.label}
          aria-describedby={describedBy(id, config.help, error)}
          className="flex-1"
        />
        <output aria-live="off" className="min-w-10 text-right text-ui font-medium tabular-nums">
          {current === undefined ? "—" : formatCount(current)}
        </output>
      </div>
    </FieldFrame>
  );
}
