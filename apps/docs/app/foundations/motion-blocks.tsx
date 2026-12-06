import { useSiteLocale } from "../i18n";
import { useThemeTokens } from "./use-theme-tokens";

// O bloco vivo da página de Movimento (`content/<idioma>/estilos/motion.mdx`):
// as durações e as curvas lidas do CSS em vigor (zeradas no movimento reduzido).

const DURATIONS = ["press", "fast", "base", "slow", "loop"] as const;
const EASINGS = ["enter", "exit", "shake", "loop"] as const;
const NAMES = [...DURATIONS.map((d) => `duration-${d}`), ...EASINGS.map((e) => `ease-${e}`)];

/** Os tokens de movimento e o valor de cada um, lido do `:root`. */
export function MotionTokens() {
  const text = useSiteLocale().messages.foundations.motion;
  const tokens = useThemeTokens(NAMES);
  return (
    <div className="not-prose my-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-ui">
        <thead>
          <tr className="border-b border-border text-left text-meta text-muted-foreground">
            <th scope="col" className="px-3 py-2 font-semibold">
              {text.token}
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              {text.value}
            </th>
          </tr>
        </thead>
        <tbody>
          {NAMES.map((name) => (
            <tr key={name} className="border-b border-border last:border-b-0">
              <td className="px-3 py-2">
                <code className="font-mono text-meta">--{name}</code>
              </td>
              <td className="px-3 py-2 font-mono text-meta tabular-nums">{tokens[name] || "…"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
