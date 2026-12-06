import { ButtonToggle, useTheme, type KitTheme } from "@geminexus/reactify";

import { OrderCard } from "./order-card";

const choices: { value: KitTheme; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Sistema" },
];

export default function ThemeSwitch() {
  // #region use-theme
  const { theme, resolvedTheme, setTheme } = useTheme();
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <ButtonToggle
          label="Tema"
          mandatory
          items={choices}
          value={[theme]}
          onValueChange={([next]) => next && setTheme(next as KitTheme)}
        />
        <span className="text-meta text-muted-foreground">
          escolha <code className="font-mono">{theme}</code> · em vigor{" "}
          <code className="font-mono">{resolvedTheme}</code>
        </span>
      </div>
      <OrderCard label="tema do app" />
    </div>
  );
}
