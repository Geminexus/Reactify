import { CopyButton } from "@geminexus/reactify";

const variants = ["text", "outlined", "tonal", "flat"] as const;

export default function Styles() {
  return (
    <div className="grid w-full max-w-md grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-4">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <CopyButton
            value="FRETE10"
            variant={variant}
            aria-label={`Copiar o cupom FRETE10 (${variant})`}
          />
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
        </div>
      ))}
    </div>
  );
}
