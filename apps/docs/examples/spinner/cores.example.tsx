import { Spinner } from "@geminexus/reactify";

const colors = ["primary", "progress", "success", "neutral"] as const;

export default function Cores() {
  return (
    <div className="flex items-center gap-6">
      {colors.map((color) => (
        <Spinner key={color} size="lg" color={color} label={`Carregando (${color})`} />
      ))}
      {/* Uma cor CSS livre. */}
      <Spinner size="lg" color="#b45309" label="Carregando (cor livre)" />
    </div>
  );
}
