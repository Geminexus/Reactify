import { useThemeTokens } from "./use-theme-tokens";

const DURATIONS = ["press", "fast", "base", "slow", "loop"] as const;
const EASINGS = ["enter", "exit", "shake", "loop"] as const;

/** Durações e curvas de movimento, lidas do CSS (zeradas com movimento reduzido). */
export function MotionTokens() {
  const names = [...DURATIONS.map((d) => `duration-${d}`), ...EASINGS.map((e) => `ease-${e}`)];
  const tokens = useThemeTokens(names);
  return (
    // A tabela segue o estilo das tabelas de docs (`apps/docs/.storybook/docs.css`).
    <table>
      <thead>
        <tr>
          <th>Token</th>
          <th>Valor</th>
        </tr>
      </thead>
      <tbody>
        {names.map((name) => (
          <tr key={name}>
            <td>
              <code>--{name}</code>
            </td>
            <td className="font-mono tabular-nums">{tokens[name]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
