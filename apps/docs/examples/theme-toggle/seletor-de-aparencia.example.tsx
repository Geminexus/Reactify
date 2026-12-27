import { ButtonToggle, Card, useTheme, type KitTheme } from "@geminexus/reactify";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import type { ReactNode } from "react";

const options: { value: KitTheme; label: string; icon: ReactNode }[] = [
  { value: "light", label: "Claro", icon: <SunIcon aria-hidden /> },
  { value: "dark", label: "Escuro", icon: <MoonIcon aria-hidden /> },
  { value: "system", label: "Do aparelho", icon: <MonitorIcon aria-hidden /> },
];

export default function AppearanceSetting() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="p-6">
      <Card
        title="Aparência"
        subtitle="Vale neste navegador. Em “Do aparelho”, o app acompanha o sistema."
        className="w-full max-w-md"
      >
        {/* #region seletor */}
        <ButtonToggle
          label="Tema do app"
          items={options}
          value={[theme]}
          mandatory
          // O `setTheme` aceita a mesma transição do `ThemeToggle`.
          onValueChange={([value]) => {
            const next = options.find((option) => option.value === value);
            if (next) setTheme(next.value, { transition: "fade" });
          }}
        />
        {/* #endregion */}
      </Card>
    </div>
  );
}
