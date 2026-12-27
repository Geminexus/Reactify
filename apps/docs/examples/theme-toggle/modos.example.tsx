import { ThemeToggle, useTheme } from "@geminexus/reactify";

const themeNames = { light: "claro", dark: "escuro", system: "o do aparelho" } as const;

export default function Modes() {
  // `theme` é a escolha; `resolvedTheme`, o tema que está na tela.
  const { theme, resolvedTheme } = useTheme();
  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5">
        <div className="flex items-center gap-3">
          <ThemeToggle variant="outlined" />
          <div className="flex flex-col">
            <code className="font-mono text-meta">mode="toggle"</code>
            <span className="text-meta text-muted-foreground">Claro e escuro</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle mode="cycle" variant="outlined" />
          <div className="flex flex-col">
            <code className="font-mono text-meta">mode="cycle"</code>
            <span className="text-meta text-muted-foreground">Claro, escuro e o do aparelho</span>
          </div>
        </div>
      </div>
      <p className="text-ui text-muted-foreground" role="status">
        Escolha: {themeNames[theme]}. Na tela: {themeNames[resolvedTheme]}.
      </p>
    </div>
  );
}
