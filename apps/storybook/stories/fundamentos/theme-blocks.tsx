import type { ReactNode } from "react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ThemeScope, useTheme, type KitTheme } from "@geminexus/reactify/lib/theme";

const choices: ReadonlyArray<{ theme: KitTheme; label: string }> = [
  { theme: "light", label: "Claro" },
  { theme: "dark", label: "Escuro" },
  { theme: "system", label: "Sistema" },
];

/** Troca o tema da página pelo `useTheme` (a barra do Storybook volta a mandar ao trocar). */
export function ThemeSwitcher() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div className="not-prose flex flex-wrap items-center gap-3 rounded-lg border p-4">
      {choices.map((choice) => (
        <Button
          key={choice.theme}
          variant={theme === choice.theme ? "flat" : "outlined"}
          color="primary"
          aria-pressed={theme === choice.theme}
          onClick={() => setTheme(choice.theme)}
        >
          {choice.label}
        </Button>
      ))}
      <p className="text-meta text-muted-foreground">
        Escolha: <code>{theme}</code> · em vigor: <code>{resolvedTheme}</code>
      </p>
    </div>
  );
}

// Um cartão de pedido com botões que usam a variante `dark:` (tonal e
// contorno), para o tema da subárvore aparecer no fundo e nos botões.
function OrderCard({ label }: { label: string }) {
  const { resolvedTheme } = useTheme();
  return (
    <div className="flex flex-col gap-3">
      <p className="text-ui">
        Pedido #1042 · {label} <span className="text-muted-foreground">({resolvedTheme})</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="tonal" color="primary">
          Ver fatura
        </Button>
        <Button variant="outlined">Reenviar</Button>
      </div>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="not-prose flex flex-col gap-3 rounded-lg border p-4">{children}</div>;
}

/** Um painel escuro dentro da página, qualquer que seja o tema dela. */
export function ScopeExample() {
  return (
    <Frame>
      <OrderCard label="tema da página" />
      <ThemeScope theme="dark" className="rounded-lg p-4">
        <OrderCard label="painel escuro" />
      </ThemeScope>
      <ThemeScope theme="light" className="rounded-lg border p-4">
        <OrderCard label="painel claro" />
      </ThemeScope>
    </Frame>
  );
}

/** Escuro, claro dentro dele e escuro de novo: os três níveis que o kit cobre. */
export function NestedScopeExample() {
  return (
    <Frame>
      <ThemeScope theme="dark" className="flex flex-col gap-3 rounded-lg p-4" data-level="1">
        <OrderCard label="nível 1, escuro" />
        <ThemeScope theme="light" className="flex flex-col gap-3 rounded-lg p-4" data-level="2">
          <OrderCard label="nível 2, claro" />
          <ThemeScope theme="dark" className="flex flex-col gap-3 rounded-lg p-4" data-level="3">
            <OrderCard label="nível 3, escuro" />
          </ThemeScope>
        </ThemeScope>
      </ThemeScope>
    </Frame>
  );
}

// Tema de exemplo: só a ação muda (azul-petróleo). Os demais tokens chegam
// herdados do tema de baixo. Os dois seletores são compostos com a classe do
// tema, então vencem `.light` e `.dark` do kit em qualquer ordem de CSS.
const oceanTheme = `.light[data-theme="ocean"] {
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

/** Um tema próprio por `[data-theme]`, no mesmo elemento da classe do tema (aqui, o `ThemeScope`). */
export function CustomThemeExample() {
  const { resolvedTheme } = useTheme();
  return (
    <Frame>
      <style>{oceanTheme}</style>
      <div className="flex flex-wrap gap-2">
        <Button variant="flat" color="primary">
          Emitir fatura
        </Button>
        <span className="text-meta text-muted-foreground self-center">tema do kit</span>
      </div>
      <ThemeScope
        theme={resolvedTheme}
        data-theme="ocean"
        className="flex flex-wrap gap-2 rounded-lg p-2"
      >
        <Button variant="flat" color="primary">
          Emitir fatura
        </Button>
        <Button variant="tonal" color="primary">
          Ver cliente
        </Button>
        <span className="text-meta text-muted-foreground self-center">
          <code>data-theme="ocean"</code>
        </span>
      </ThemeScope>
    </Frame>
  );
}
