import { ThemeToggle } from "@geminexus/reactify";

const variants = ["text", "outlined", "tonal", "flat"] as const;

export default function Styles() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-4 p-6">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <ThemeToggle
            variant={variant}
            color={variant === "flat" ? "primary" : "neutral"}
            aria-label={`Trocar o tema (${variant})`}
          />
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
        </div>
      ))}
    </div>
  );
}
