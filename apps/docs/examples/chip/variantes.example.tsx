import { Chip, type ChipVariant, type KitTone } from "@geminexus/reactify";

const variants: Exclude<ChipVariant, "plain">[] = ["tonal", "flat", "outlined", "text", "stamp"];
const tones: KitTone[] = ["neutral", "primary", "info", "progress", "success", "warning", "danger"];

export default function ChipVariants() {
  return (
    <div className="flex w-full flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          <code className="w-20 shrink-0 font-mono text-meta text-muted-foreground">{variant}</code>
          {tones.map((color) => (
            <Chip key={color} variant={variant} color={color}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  );
}
