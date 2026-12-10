import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

const cores: ChipGroupItem[] = [
  { value: "grafite", label: "Grafite", color: "#374151" },
  { value: "areia", label: "Areia", color: "#d6c7a1" },
  { value: "oceano", label: "Oceano", color: "#1d4ed8" },
  { value: "musgo", label: "Musgo", color: "#3f6212" },
  { value: "marca", label: "Cor da marca", color: "primary" },
];

const hex: Record<string, string> = {
  grafite: "#374151",
  areia: "#d6c7a1",
  oceano: "#1d4ed8",
  musgo: "#3f6212",
  marca: "var(--primary)",
};

export default function AmostraDeCor() {
  return (
    <div className="flex flex-col gap-6">
      {/* O `color` do item desenha o ponto na cor exata, também no marcado. */}
      <ChipGroup label="Cor da caneca" items={cores} mandatory defaultValue={["oceano"]} />
      {/* `slots.chip` troca o chip inteiro: a amostra redonda leva as `props`
          do botão e segue marcando, com as setas e o nome da cor. O marcado é
          o anel duplo colado; o foco, o contorno mais afastado. */}
      <ChipGroup
        label="Cor da tampa"
        items={cores}
        mandatory
        defaultValue={["grafite"]}
        slots={{
          chip: ({ item, props }) => (
            <button
              {...props}
              type="button"
              className="size-9 rounded-full ring-1 ring-foreground/30 ring-inset aria-pressed:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-ring"
              style={{ background: hex[item.value] }}
            />
          ),
        }}
      />
    </div>
  );
}
