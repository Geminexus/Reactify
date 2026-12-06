import { Button, ThemeScope, useTheme } from "@geminexus/reactify";

// No app, este CSS vai num arquivo carregado depois do CSS do kit (ou em
// qualquer ordem: os seletores compostos vencem `.light` e `.dark` do kit).
// #region css
const oceanTheme = `
.light[data-theme="ocean"] {
  --primary: oklch(0.45 0.09 220);
  --primary-foreground: oklch(0.985 0 0);
  --primary-outline: oklch(0.45 0.09 220);
  --ring: oklch(0.55 0.09 220);
}
.dark[data-theme="ocean"] {
  --primary: oklch(0.45 0.09 220);
  --primary-foreground: oklch(0.985 0 0);
  --primary-outline: oklch(0.78 0.09 220);
  --ring: oklch(0.7 0.09 220);
}`;
// #endregion

export default function CustomTheme() {
  const { resolvedTheme } = useTheme();
  return (
    <div className="flex w-full flex-col gap-3">
      <style>{oceanTheme}</style>
      <div className="flex flex-wrap items-center gap-2 p-2">
        <Button variant="flat" color="primary">
          Emitir fatura
        </Button>
        <Button variant="tonal" color="primary">
          Ver cliente
        </Button>
        <span className="text-meta text-muted-foreground">tema do kit</span>
      </div>
      {/* O atributo vai no mesmo elemento da classe do tema: aqui, o `ThemeScope`. */}
      <ThemeScope
        theme={resolvedTheme}
        data-theme="ocean"
        className="flex flex-wrap items-center gap-2 rounded-lg p-2"
      >
        <Button variant="flat" color="primary">
          Emitir fatura
        </Button>
        <Button variant="tonal" color="primary">
          Ver cliente
        </Button>
        <span className="text-meta text-muted-foreground">
          <code className="font-mono">data-theme="ocean"</code>
        </span>
      </ThemeScope>
    </div>
  );
}
