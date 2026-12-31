import { Spinner } from "@geminexus/reactify";

const sizes = ["sm", "md", "lg", "xl"] as const;

export default function Tamanhos() {
  return (
    <div className="flex items-end gap-6">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Spinner size={size} label={`Carregando (${size})`} />
          <span className="font-mono text-meta text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
