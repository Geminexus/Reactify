import { Button, ThemeScope, useTheme } from "@geminexus/reactify";

// No app, o CSS do tema entra junto com o do app: os seletores compostos
// vencem os do kit em qualquer ordem.
import "./ocean.css";

export default function CustomTheme() {
  const { resolvedTheme } = useTheme();
  return (
    <div className="flex w-full flex-col gap-3">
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
