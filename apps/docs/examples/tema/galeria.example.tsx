import {
  ButtonToggle,
  CopyButton,
  ThemeScope,
  themePreset,
  themePresets,
  useKitConfig,
  type ThemePresetName,
} from "@geminexus/reactify";

import { Vitrine } from "./vitrine";

// Os rótulos são do app: o kit entrega o nome e os valores de cada tema.
const labels: Record<ThemePresetName, string> = {
  default: "Padrão",
  graphite: "Grafite",
  forest: "Floresta",
  lagoon: "Laguna",
  iris: "Íris",
  honey: "Mel",
  rose: "Rosa",
};

const items = themePresets.map(({ name, config }) => ({
  value: name,
  label: labels[name],
  // A amostra é a marca do tema: cor que vem do dado, não um token.
  icon: (
    <span
      aria-hidden
      className="size-3 shrink-0 rounded-full"
      style={{ backgroundColor: config.brand }}
    />
  ),
}));

export default function GaleriaDeTemas() {
  const { config, updateConfig } = useKitConfig();
  // O tema em vigor sai da config: sem troca, vale o `default`.
  const current =
    themePresets.find((preset) => preset.config.brand === config.brand)?.name ?? "default";
  // #region code
  const code = `createKit({ ...themePreset("${current}") })`;
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <ButtonToggle
        label="Tema pronto"
        variant="tonal"
        mandatory
        items={items}
        value={[current]}
        onValueChange={([next]) => {
          // #region apply
          if (next) updateConfig(themePreset(next as ThemePresetName));
          // #endregion
        }}
      />
      <div className="flex min-w-0 items-center gap-2 rounded-md border border-border bg-muted px-3 py-2">
        <code className="min-w-0 flex-1 font-mono text-meta break-words text-foreground">
          {code}
        </code>
        <CopyButton value={code} aria-label="Copiar o código do tema" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(20rem,100%),1fr))] gap-4">
        <ThemeScope theme="light" className="rounded-lg border border-border p-4">
          <Vitrine titulo={`${labels[current]}, claro`} />
        </ThemeScope>
        <ThemeScope theme="dark" className="rounded-lg border border-border p-4">
          <Vitrine titulo={`${labels[current]}, escuro`} />
        </ThemeScope>
      </div>
    </div>
  );
}
